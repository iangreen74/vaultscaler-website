#!/usr/bin/env python3
"""Publish the static site only after proving a recoverable production snapshot.

Invoked by deploy.yml, never as a second deployment path. Uses the existing scoped
AWS role and Python's standard library. Backups are deliberately never pruned by
this script. The report and manifests are retained as GitHub Actions artifacts.
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import gzip
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import signal
import subprocess
import sys
import tarfile
import time
from urllib.parse import quote
from urllib.request import Request, urlopen
import uuid
import zlib


BUCKET = "vaultscaler-com-static-site"
DISTRIBUTION = "E1Y23HE42FDF87"
PUBLIC_URL = "https://vaultscaler.com"
BACKUP_PREFIX = "_deploy-backups/"
PROTECTED_PREFIXES = ("takes/downloads/", "takes/updates/", BACKUP_PREFIX)
EXCLUDES = tuple(arg for prefix in PROTECTED_PREFIXES for arg in ("--exclude", prefix + "*"))
ERROR_PAGES = {"404.html", "404/index.html", "_not-found/index.html"}


class DeploymentError(RuntimeError):
    pass


def sha256(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def validate_key(key):
    parts = PurePosixPath(key).parts
    if not parts or key.startswith("/") or ".." in parts or "\\" in key:
        raise DeploymentError(f"Unsafe site object key: {key!r}")
    if any(key.startswith(prefix) or key == prefix.rstrip("/") for prefix in PROTECTED_PREFIXES):
        raise DeploymentError(f"Site artifact contains a protected object: {key}")


def manifest(root):
    result = {}
    for path in sorted(root.rglob("*")):
        if path.is_symlink():
            raise DeploymentError(f"Symlinks are not allowed in a site snapshot: {path}")
        if path.is_file():
            key = path.relative_to(root).as_posix()
            validate_key(key)
            result[key] = sha256(path)
    if "index.html" not in result:
        raise DeploymentError(f"Refusing to deploy without a recoverable homepage: {root}")
    return result


def aws(*args):
    result = subprocess.run(
        ["aws", *map(str, args), "--no-cli-pager"],
        text=True, capture_output=True, timeout=720, check=False,
    )
    if result.returncode:
        raise DeploymentError(f"AWS {' '.join(map(str, args[:2]))} failed: {result.stderr.strip()}")
    return result.stdout


def fetch(url):
    # Verify canonical URLs after invalidation, without a cache-busting query.
    request = Request(url, headers={"Accept-Encoding": "identity", "Cache-Control": "no-cache"})
    with urlopen(request, timeout=20) as response:
        if response.status != 200:
            raise DeploymentError(f"HTTP {response.status}")
        body = response.read()
        encoding = response.headers.get("Content-Encoding", "identity").lower()
        if encoding == "gzip":
            body = gzip.decompress(body)
        elif encoding == "deflate":
            body = zlib.decompress(body)
        elif encoding not in ("", "identity"):
            raise DeploymentError(f"Unsupported Content-Encoding: {encoding}")
        return body


def public_path(key):
    if key == "index.html":
        return "/"
    if key.endswith("/index.html"):
        return "/" + key[:-len("index.html")]
    return "/" + key


class SiteDeployment:
    def __init__(self, artifact, state, release, aws_call=aws, fetch_url=fetch,
                 sleep=time.sleep, verify_attempts=3):
        self.artifact = Path(artifact).resolve()
        self.state = Path(state).resolve()
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,150}", release):
            raise DeploymentError("Release ID must contain only letters, numbers, hyphens and underscores")
        if self.state.is_relative_to(self.artifact) or self.artifact.is_relative_to(self.state):
            raise DeploymentError("Deployment state must be outside the built artifact")
        # The random suffix makes backups append-only even if a run is retried.
        self.backup = f"s3://{BUCKET}/{BACKUP_PREFIX}{release}-{uuid.uuid4().hex}/"
        self.aws = aws_call
        self.fetch = fetch_url
        self.sleep = sleep
        self.verify_attempts = verify_attempts
        self.report = {
            "release": release, "bucket": BUCKET, "distribution": DISTRIBUTION,
            "started_at": datetime.now(timezone.utc).isoformat(),
            "backup": self.backup + "site.tar.gz", "status": "preflight",
            "live_verification": {},
        }

    def write_json(self, name, value):
        (self.state / name).write_text(json.dumps(value, indent=2, sort_keys=True) + "\n")

    def download_site(self, target):
        target.mkdir()
        self.aws("s3", "sync", f"s3://{BUCKET}/", target, *EXCLUDES, "--only-show-errors")
        return manifest(target)

    def prepare_backup(self):
        before = self.state / "before"
        previous = self.download_site(before)
        self.write_json("before-manifest.json", previous)
        archive = self.state / "site.tar.gz"
        with tarfile.open(archive, "w:gz") as tar:
            for key in previous:
                tar.add(before / key, arcname=key, recursive=False)
        digest = sha256(archive)
        self.aws("s3", "cp", archive, self.backup + "site.tar.gz", "--content-type",
                 "application/gzip", "--cache-control", "no-store", "--only-show-errors")
        self.aws("s3", "cp", self.state / "before-manifest.json", self.backup + "manifest.json",
                 "--content-type", "application/json", "--cache-control", "no-store", "--only-show-errors")
        downloaded = self.state / "downloaded-backup.tar.gz"
        self.aws("s3", "cp", self.backup + "site.tar.gz", downloaded, "--only-show-errors")
        if sha256(downloaded) != digest:
            raise DeploymentError("Persistent backup failed its SHA-256 roundtrip check")

        # Restore from the downloaded backup, not the original local copy. Never
        # extract links or arbitrary paths from an archive into the runner.
        restore = self.state / "restore"
        restore.mkdir()
        with tarfile.open(downloaded, "r:gz") as tar:
            for member in tar.getmembers():
                validate_key(member.name)
                if not member.isfile():
                    raise DeploymentError(f"Unexpected backup archive member: {member.name}")
                destination = restore / member.name
                destination.parent.mkdir(parents=True, exist_ok=True)
                with tar.extractfile(member) as source, destination.open("wb") as target:
                    shutil.copyfileobj(source, target)
        if manifest(restore) != previous:
            raise DeploymentError("Restored backup content does not match the production snapshot")
        self.report.update(backup_sha256=digest, backup_roundtrip_verified=True,
                           previous_object_count=len(previous))

        # Prove delete permission on one disposable object inside this unique
        # backup directory. Never delete a snapshot or touch Takes release files.
        probe_key = self.backup + "permission-probe.txt"
        probe = self.state / "permission-probe.txt"
        probe.write_text("VaultScaler deployment permission probe\n")
        self.aws("s3", "cp", probe, probe_key, "--only-show-errors")
        self.aws("s3", "rm", probe_key, "--only-show-errors")
        key = probe_key.removeprefix(f"s3://{BUCKET}/")
        listing = json.loads(self.aws("s3api", "list-objects-v2", "--bucket", BUCKET,
                                      "--prefix", key, "--output", "json"))
        if any(item["Key"] == key for item in listing.get("Contents", [])):
            raise DeploymentError("Delete permission probe still exists after deletion")
        self.report["delete_permission_verified"] = True
        return previous, restore

    def invalidate(self, preflight=False):
        # A harmless unique path proves CreateInvalidation/GetInvalidation before
        # any production content changes. Publish and rollback invalidate all paths.
        path = "/" + self.backup.split(f"s3://{BUCKET}/", 1)[1] + "permission-check" if preflight else "/*"
        result = json.loads(self.aws("cloudfront", "create-invalidation", "--distribution-id",
                                     DISTRIBUTION, "--paths", path, "--output", "json"))
        invalidation = result["Invalidation"]["Id"]
        self.aws("cloudfront", "wait", "invalidation-completed", "--distribution-id",
                 DISTRIBUTION, "--id", invalidation)
        self.report.setdefault("invalidations", []).append({"id": invalidation, "path": path})

    def publish_tree(self, source):
        # Force uploads: sync alone may skip a same-sized rollback file whose
        # timestamp is older than the failed deployment's object.
        static = source / "_next" / "static"
        if static.exists():
            self.aws("s3", "cp", static, f"s3://{BUCKET}/_next/static/", "--recursive",
                     "--cache-control", "public, max-age=31536000, immutable", "--only-show-errors")
        self.aws("s3", "cp", source, f"s3://{BUCKET}/", "--recursive", "--exclude", "_next/static/*",
                 *EXCLUDES, "--cache-control", "no-cache, must-revalidate", "--only-show-errors")
        # Delete only after every desired object has been uploaded. The same
        # protected prefixes apply during publish and rollback, including backups.
        self.aws("s3", "sync", source, f"s3://{BUCKET}/", "--delete", "--size-only",
                 *EXCLUDES, "--only-show-errors")

    def verify_origin(self, expected, stage):
        actual = self.download_site(self.state / f"origin-{stage}")
        if actual != expected:
            different = sorted(key for key in actual.keys() | expected.keys()
                               if actual.get(key) != expected.get(key))
            raise DeploymentError(f"{stage} S3 byte verification failed for: {', '.join(different[:20])}")
        self.report.setdefault("origin_verification", {})[stage] = len(actual)

    def verify_live(self, expected, other, stage):
        # Check every ordinary HTML page via its public route, plus all changed
        # assets/data files and key discovery metadata. Error documents are
        # byte-checked at S3; their public URLs intentionally return error statuses.
        selected = {key: digest for key, digest in expected.items() if key not in ERROR_PAGES and (
            key.endswith(".html") or digest != other.get(key) or
            key in {"robots.txt", "sitemap.xml", "llms.txt"}
        )}
        pending = dict(selected)
        errors = {}

        def check(item):
            key, expected_digest = item
            url = PUBLIC_URL + quote(public_path(key), safe="/")
            try:
                actual_digest = hashlib.sha256(self.fetch(url)).hexdigest()
                if actual_digest != expected_digest:
                    raise DeploymentError(f"SHA-256 expected {expected_digest}, received {actual_digest}")
                return key, None
            except Exception as error:
                return key, f"{url}: {error}"

        for attempt in range(self.verify_attempts):
            with ThreadPoolExecutor(max_workers=8) as pool:
                for key, error in pool.map(check, pending.items()):
                    if error:
                        errors[key] = error
                    else:
                        errors.pop(key, None)
            pending = {key: selected[key] for key in errors}
            if not pending:
                self.report["live_verification"][stage] = {
                    public_path(key): digest for key, digest in sorted(selected.items())
                }
                print(f"{stage}: verified actual public bytes for {len(selected)} routes/assets", flush=True)
                return
            if attempt + 1 < self.verify_attempts:
                self.sleep(5)
        raise DeploymentError(f"{stage} live byte verification failed: " + "; ".join(errors.values()))

    def run(self):
        if self.state.exists() and any(self.state.iterdir()):
            raise DeploymentError("Deployment state directory must be empty")
        self.state.mkdir(parents=True, exist_ok=True)
        publishing = False
        try:
            built = manifest(self.artifact)
            self.write_json("build-manifest.json", built)
            previous, restore = self.prepare_backup()
            self.invalidate(preflight=True)
            self.verify_live(previous, built, "baseline")
            self.report.update(
                changed_objects=sorted(key for key in built if built[key] != previous.get(key)),
                removed_objects=sorted(previous.keys() - built.keys()),
                status="publishing",
            )
            self.write_json("report.json", self.report)
            publishing = True  # An interrupted copy may already have changed objects.
            self.publish_tree(self.artifact)
            self.verify_origin(built, "published")
            self.invalidate()
            self.verify_live(built, previous, "published")
            self.report["status"] = "published"
        except (Exception, KeyboardInterrupt) as error:
            self.report["error"] = str(error)
            if not publishing:
                self.report["status"] = "blocked_before_publish"
                raise DeploymentError(f"Preflight failed; production content was not changed: {error}") from error
            print(f"Deployment failed; restoring {self.backup}site.tar.gz: {error}", file=sys.stderr, flush=True)
            try:
                self.publish_tree(restore)
                self.verify_origin(previous, "rollback")
                self.invalidate()
                self.verify_live(previous, built, "rollback")
                self.report["status"] = "rolled_back"
            except (Exception, KeyboardInterrupt) as rollback_error:
                self.report.update(status="rollback_failed", rollback_error=str(rollback_error))
                raise DeploymentError(
                    f"Deployment failed ({error}); ROLLBACK VERIFICATION FAILED ({rollback_error}). "
                    f"Recovery snapshot retained at {self.backup}site.tar.gz"
                ) from rollback_error
            raise DeploymentError(f"Deployment failed; previous site restored and byte-verified: {error}") from error
        finally:
            self.report["finished_at"] = datetime.now(timezone.utc).isoformat()
            self.write_json("report.json", self.report)
            print(f"Deployment status: {self.report['status']}", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--artifact", default="out")
    parser.add_argument("--state", default=".deploy-state")
    parser.add_argument("--release", required=True)
    args = parser.parse_args()

    def interrupted(signum, frame):
        raise InterruptedError(f"Deployment interrupted by signal {signum}")

    signal.signal(signal.SIGTERM, interrupted)
    try:
        SiteDeployment(args.artifact, args.state, args.release).run()
    except DeploymentError as error:
        print(str(error), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
