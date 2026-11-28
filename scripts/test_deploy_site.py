"""Failure-path tests for the real deployment orchestrator, without AWS credentials."""

from contextlib import redirect_stderr, redirect_stdout
import gzip
import hashlib
import io
import json
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch
from urllib.parse import unquote, urlparse

from deploy_site import BACKUP_PREFIX, BUCKET, DeploymentError, PROTECTED_PREFIXES, SiteDeployment, fetch


class FakeAWS:
    """Small object store model. sync deliberately skips equal-size uploads."""

    def __init__(self, objects, fault=None):
        self.objects = dict(objects)
        self.fault = fault
        self.calls = []
        self.live_writes = []
        self.invalidation_count = 0
        self.fired = set()

    def fail_once(self, name):
        if self.fault == name and name not in self.fired:
            self.fired.add(name)
            return True
        return False

    @staticmethod
    def key(uri):
        return str(uri).removeprefix(f"s3://{BUCKET}/")

    @staticmethod
    def excluded(key, args):
        import fnmatch
        patterns = [args[i + 1] for i, arg in enumerate(args) if arg == "--exclude"]
        return any(fnmatch.fnmatchcase(key, pattern) for pattern in patterns)

    def write(self, key, value):
        if not key.startswith(BACKUP_PREFIX):
            if self.fail_once("partial_publish"):
                self.objects[key] = value
                self.live_writes.append(key)
                raise DeploymentError("mocked interruption after a partial production upload")
            self.live_writes.append(key)
        self.objects[key] = value

    def __call__(self, *raw_args):
        args = list(map(str, raw_args))
        self.calls.append(args)
        if args[:2] == ["cloudfront", "create-invalidation"]:
            if self.fail_once("preflight_invalidation"):
                raise DeploymentError("mocked invalidation permission denied")
            self.invalidation_count += 1
            return json.dumps({"Invalidation": {"Id": str(self.invalidation_count)}})
        if args[:3] == ["cloudfront", "wait", "invalidation-completed"]:
            if self.invalidation_count == 2 and self.fail_once("publish_invalidation"):
                raise DeploymentError("mocked invalidation waiter failed")
            return ""
        if args[:2] == ["s3api", "list-objects-v2"]:
            prefix = args[args.index("--prefix") + 1]
            return json.dumps({"Contents": [{"Key": key} for key in self.objects if key.startswith(prefix)]})
        if args[:2] == ["s3", "rm"]:
            if self.fail_once("delete_permission"):
                raise DeploymentError("mocked delete permission denied")
            del self.objects[self.key(args[2])]
            return ""
        if args[0] != "s3" or args[1] not in {"cp", "sync"}:
            raise AssertionError(f"Unexpected AWS call: {args}")

        operation, source, destination = args[1:4]
        if source.startswith("s3://"):
            prefix = self.key(source)
            target = Path(destination)
            if operation == "cp":
                body = self.objects[prefix]
                if self.fail_once("corrupt_backup"):
                    body += b"corrupt"
                target.write_bytes(body)
            else:
                target.mkdir(parents=True, exist_ok=True)
                for key, body in self.objects.items():
                    if not key.startswith(prefix):
                        continue
                    relative = key[len(prefix):]
                    if self.excluded(relative, args):
                        continue
                    output = target / relative
                    output.parent.mkdir(parents=True, exist_ok=True)
                    output.write_bytes(body)
            return ""

        prefix = self.key(destination)
        source_path = Path(source)
        if source_path.is_file():
            if prefix.startswith(BACKUP_PREFIX) and self.fail_once("backup_write"):
                raise DeploymentError("mocked snapshot upload denied")
            self.write(prefix, source_path.read_bytes())
            return ""
        files = {
            path.relative_to(source_path).as_posix(): path.read_bytes()
            for path in source_path.rglob("*") if path.is_file()
        }
        for relative, body in files.items():
            if self.excluded(relative, args):
                continue
            key = prefix + relative
            if operation == "sync" and key in self.objects and len(self.objects[key]) == len(body):
                continue
            if self.fault == "rollback_write" and self.invalidation_count >= 2:
                raise DeploymentError("mocked rollback upload failure")
            self.write(key, body)
        if "--delete" in args:
            for key in list(self.objects):
                if not key.startswith(prefix):
                    continue
                relative = key[len(prefix):]
                if relative not in files and not self.excluded(relative, args):
                    self.live_writes.append(key)
                    del self.objects[key]
        return ""


class DeploymentTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.artifact = self.root / "out"
        self.artifact.mkdir()
        # Equal-sized HTML changes exercise the rollback bug in plain s3 sync.
        self.previous = {
            "index.html": b"<html>old home</html>",
            "takes/index.html": b"<html>old takes</html>",
            "privacy/index.html": b"<html>privacy</html>",
            "_next/static/old.js": b"old javascript",
            "shared.txt": b"old shared bytes",
            "robots.txt": b"User-agent: *",
            "404.html": b"not found",
        }
        self.protected = {
            "takes/downloads/Takes.dmg": b"signed release; never modify",
            "takes/updates/appcast.xml": b"update feed; never modify",
            BACKUP_PREFIX + "older-run/site.tar.gz": b"older backup; never modify",
        }
        self.built = {
            "index.html": b"<html>new home</html>",
            "takes/index.html": b"<html>new takes</html>",
            "privacy/index.html": b"<html>privacy</html>",
            "transmission/index.html": b"<html>new transmission</html>",
            "_next/static/new.js": b"new javascript",
            "shared.txt": b"new shared bytes",
            "robots.txt": b"User-agent: *",
            "404.html": b"not found",
        }
        for key, body in self.built.items():
            path = self.artifact / key
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(body)

    def deployment(self, fault=None):
        backend = FakeAWS(self.previous | self.protected, fault)
        fetched = []

        def fetch_url(url):
            fetched.append(url)
            if fault == "baseline_unavailable" and backend.invalidation_count == 1:
                raise DeploymentError("HTTP 503")
            if fault in {"live_mismatch", "rollback_write"} and backend.invalidation_count == 2:
                return b"stale but successful HTTP 200 body"
            if fault == "rollback_verify" and backend.invalidation_count >= 2:
                return b"wrong body during both verification phases"
            path = unquote(urlparse(url).path).lstrip("/")
            key = path + "index.html" if path.endswith("/") or not path else path
            if key not in backend.objects:
                raise DeploymentError("HTTP 404")
            return backend.objects[key]

        deployment = SiteDeployment(self.artifact, self.root / "state", "test-release",
                                    aws_call=backend, fetch_url=fetch_url,
                                    sleep=lambda seconds: None, verify_attempts=1)
        return deployment, backend, fetched

    def run_quietly(self, deployment):
        with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
            deployment.run()

    def site_objects(self, backend):
        return {key: body for key, body in backend.objects.items()
                if not any(key.startswith(prefix) for prefix in PROTECTED_PREFIXES)}

    def assert_protected(self, backend):
        for key, body in self.protected.items():
            self.assertEqual(backend.objects[key], body)
        self.assertFalse(any(any(key.startswith(prefix) for prefix in PROTECTED_PREFIXES)
                             for key in backend.live_writes))

    def test_success_checks_public_routes_assets_and_retains_nonrecursive_snapshot(self):
        deployment, backend, fetched = self.deployment()
        self.run_quietly(deployment)
        self.assertEqual(deployment.report["status"], "published")
        self.assertEqual(self.site_objects(backend), self.built)
        self.assert_protected(backend)
        self.assertIn("https://vaultscaler.com/", fetched)
        self.assertIn("https://vaultscaler.com/takes/", fetched)
        self.assertIn("https://vaultscaler.com/privacy/", fetched)
        self.assertIn("https://vaultscaler.com/transmission/", fetched)
        self.assertIn("https://vaultscaler.com/_next/static/new.js", fetched)
        self.assertNotIn("https://vaultscaler.com/404.html", fetched)
        self.assertTrue(all("?" not in url for url in fetched))
        backup_key = backend.key(deployment.report["backup"])
        with tarfile.open(fileobj=io.BytesIO(backend.objects[backup_key]), mode="r:gz") as archive:
            self.assertEqual(set(archive.getnames()), set(self.previous))
            for member in archive.getmembers():
                self.assertEqual(archive.extractfile(member).read(), self.previous[member.name])
        self.assertEqual(set(deployment.report["live_verification"]), {"baseline", "published"})
        self.assertEqual(backend.invalidation_count, 2)

    def test_preflight_failures_never_change_production(self):
        for fault in ("backup_write", "corrupt_backup", "delete_permission",
                      "preflight_invalidation", "baseline_unavailable"):
            with self.subTest(fault=fault):
                deployment, backend, _ = self.deployment(fault)
                deployment.state = self.root / fault
                with self.assertRaisesRegex(DeploymentError, "production content was not changed"):
                    self.run_quietly(deployment)
                self.assertEqual(deployment.report["status"], "blocked_before_publish")
                self.assertEqual(backend.live_writes, [])
                self.assertEqual(self.site_objects(backend), self.previous)
                self.assert_protected(backend)

    def test_publish_failures_restore_bytes_remove_introduced_objects_and_verify(self):
        for fault in ("partial_publish", "publish_invalidation", "live_mismatch"):
            with self.subTest(fault=fault):
                deployment, backend, _ = self.deployment(fault)
                deployment.state = self.root / fault
                with self.assertRaisesRegex(DeploymentError, "previous site restored and byte-verified"):
                    self.run_quietly(deployment)
                self.assertEqual(deployment.report["status"], "rolled_back")
                self.assertEqual(self.site_objects(backend), self.previous)
                self.assert_protected(backend)
                self.assertIn("rollback", deployment.report["live_verification"])
                self.assertEqual(deployment.report["origin_verification"]["rollback"], len(self.previous))
                self.assertNotIn("transmission/index.html", backend.objects)
                self.assertNotIn("_next/static/new.js", backend.objects)
                # A mere status-200 response is insufficient to pass deployment.
                self.assertNotIn("published", deployment.report["live_verification"])

    def test_rollback_errors_are_explicit_and_keep_the_recovery_archive(self):
        for fault in ("rollback_write", "rollback_verify"):
            with self.subTest(fault=fault):
                deployment, backend, _ = self.deployment(fault)
                deployment.state = self.root / fault
                with self.assertRaisesRegex(DeploymentError, "ROLLBACK VERIFICATION FAILED"):
                    self.run_quietly(deployment)
                self.assertEqual(deployment.report["status"], "rollback_failed")
                self.assertIn(backend.key(deployment.report["backup"]), backend.objects)
                self.assertIn("rollback_error", deployment.report)
                self.assert_protected(backend)

    def test_protected_files_cannot_enter_the_build(self):
        for prefix in PROTECTED_PREFIXES:
            with self.subTest(prefix=prefix):
                unexpected = self.artifact / prefix / "unexpected"
                unexpected.parent.mkdir(parents=True, exist_ok=True)
                unexpected.write_bytes(b"must not publish")
                deployment, backend, _ = self.deployment()
                deployment.state = self.root / prefix.strip("/").replace("/", "-")
                with self.assertRaisesRegex(DeploymentError, "protected object"):
                    self.run_quietly(deployment)
                self.assertEqual(backend.calls, [])
                unexpected.unlink()

    def test_missing_baseline_homepage_blocks_publish(self):
        deployment, backend, _ = self.deployment()
        del backend.objects["index.html"]
        with self.assertRaisesRegex(DeploymentError, "recoverable homepage"):
            self.run_quietly(deployment)
        self.assertEqual(backend.live_writes, [])

    def test_artifact_symlinks_are_rejected(self):
        (self.artifact / "link.txt").symlink_to(self.artifact / "index.html")
        deployment, backend, _ = self.deployment()
        with self.assertRaisesRegex(DeploymentError, "Symlinks"):
            self.run_quietly(deployment)
        self.assertEqual(backend.calls, [])

    def test_state_must_not_overlap_export(self):
        with self.assertRaisesRegex(DeploymentError, "outside the built artifact"):
            SiteDeployment(self.artifact, self.artifact / "state", "test")

    def test_recorded_public_hash_is_the_actual_built_content(self):
        deployment, _, _ = self.deployment()
        self.run_quietly(deployment)
        report = json.loads((deployment.state / "report.json").read_text())
        self.assertEqual(report["live_verification"]["published"]["/"],
                         hashlib.sha256(self.built["index.html"]).hexdigest())

    def test_gzip_response_is_compared_as_decompressed_bytes(self):
        body = b"<html>actual content</html>"
        response = io.BytesIO(gzip.compress(body))
        response.status = 200
        response.headers = {"Content-Encoding": "gzip"}
        with patch("deploy_site.urlopen", return_value=response):
            self.assertEqual(fetch("https://vaultscaler.com/"), body)


if __name__ == "__main__":
    unittest.main()
