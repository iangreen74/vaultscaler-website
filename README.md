# VaultScaler — studio website

The website for **VaultScaler**, an independent game studio founded by Ian Green.
**Transmission** is its first game: a single-player, third-person horror shooter in
development for PC, for adults 18+. This repository is a Next.js 16 static export,
hosted on AWS S3 + CloudFront and shipped by push-to-deploy CI/CD.

## Website positioning and scope

Ian's November 28, 2026 public website brief and his current explicit instructions
are the authority for website messaging. They supersede the earlier software,
consultancy and edge-computer-vision positioning in historical strategy documents
and agent notes. Do not restore that positioning from an older source.

- **VaultScaler** — an independent game studio. The homepage introduces the studio
  and leads with Transmission.
- **Transmission** — a single-player, third-person horror shooter in development
  for PC. Ian creates and directs the game, writes its accompanying serialized novel
  and composes the original music. The approved public link is
  `https://transmissionlv.com`. Do not add unannounced availability, platform or
  release claims, store links or a novel link.
- **Takes** — its existing product, release notes, support and privacy routes remain
  available, with an unobtrusive support link in the footer. Preserve the release and
  download safeguards in `lib/site.ts`; do not infer that the product has shut down.
- **Former consultancy pages** — retained as noindex notices directing visitors to
  the studio's current work.

**Transmission is a separate workstream.** Do not modify its repository, website,
hosting, DNS, certificates or other resources from this task. Link to the approved
site only. VaultScaler TLS and deployment repairs belong to Ian's separate local
Codex session; this content update does not change deployment or infrastructure.

## Public presentation

Keep the site quiet, dark and exact. Use plain copy, readable type, restrained blue
and warm accents, and static grain or abstract geometry. Use game imagery only when
Ian supplies it. The current homepage contains no game images or animated effects.
Describe visual textures without claiming a particular asset-production method.
Do not add studio-location claims, production-tool details, story spoilers, private
build information or unapproved links. "Adults 18+" describes the intended audience;
it is not an ESRB, PEGI or other formal rating.

## Quick start

```bash
npm install          # Install dependencies
npm run dev          # Dev server at http://localhost:3000
npm run build        # Static production build → out/
npx serve out/       # Serve the production build locally
```

## Tech stack

- **Next.js 16** (App Router) with static export (`output: 'export'`)
- **React 18** + TypeScript
- **Tailwind CSS** (brand tokens in `tailwind.config.ts`)
- **JSON-LD** structured data for SEO
- **AWS S3 + CloudFront** hosting

## Pages

| Route | Description | Indexed |
|-------|-------------|---------|
| `/` | VaultScaler studio and Transmission | Yes |
| `/takes/` | Takes product page | Yes |
| `/takes/release-notes/` | Takes release notes | Yes |
| `/takes/support/` | Takes support | Yes |
| `/takes/privacy/` | Takes privacy | Yes |
| `/contact` | Contact | Yes |
| `/privacy` | Privacy notice | Yes |
| `/docs` | Retired consultancy notice | No |
| `/approach/`, `/how-it-works/`, `/services/`, `/why-local/` | Retired consultancy notices | No |

## Deployment — push-to-deploy CI/CD

Deploys are automated by GitHub Actions (`.github/workflows/deploy.yml`). There is **no
manual `aws s3 sync`** — the pipeline is the only path to production.

- **Every pull request** runs the `build` job: deployment failure-path tests and the
  static export. These checks must pass before merging.
- **Merging to `main`** runs the deploy job: it assumes a scoped AWS role via **OIDC**
  (`vars.AWS_DEPLOY_ROLE_ARN`, region `us-east-1`) and invokes `scripts/deploy_site.py`.
  Production deploys remain serialized against `vaultscaler-com-static-site` and
  CloudFront distribution `E1Y23HE42FDF87`.
- Before publishing, the script saves a persistent snapshot under `_deploy-backups/`,
  downloads and restores it locally to verify its bytes, checks required AWS operations,
  and verifies the existing public site against the snapshot. A failed preflight leaves
  production content untouched.
- After publishing, it verifies S3 bytes, waits for invalidation, and compares actual
  public HTML routes and changed assets with the build. A failure restores the snapshot
  and verifies the restored origin and public content. Reports and manifests are retained
  as Actions artifacts; the persistent snapshot remains in S3.
- Takes downloads, update feeds, and deployment backups are excluded from site syncs
  and deletions. Rollback tests exercise partial uploads, same-sized content changes,
  stale HTTP 200 responses, preflight failures, and recovery failure reporting.

**Merge-to-`main` is the go-live gate.** Opening or building a PR never deploys; only a real
push to `main` does.

As of 2026-09-11, Claude Code owns this loop end to end (branch → PR → merge → deploy)
without asking, for both this site and iangreen.io — but only once the deploy pipeline
itself enforces the gate a human review used to: build succeeds, post-deploy content
verification passes (diff the live site against the built artifact, not just a 200), and a
rollback path exists and has been tested. **This pipeline does not have those two checks
yet** — it invalidates CloudFront and stops; there is no post-deploy diff and no rollback
step. Add them before treating merges here as autonomous; until then, this repo still
effectively wants Ian's go before merging to `main`. See `~/Desktop/ian-green/business/product/iangreen-io/CLAUDE.md`
for the full policy and the exception list (money, DNS/domain, destroying/recreating AWS
infra, deleting repos/branches, force-pushing, new public business claims — all still
Ian's regardless of pipeline state).

Run the deployment tests locally with Python 3.11 or later:

```bash
python3 -m unittest discover -s scripts -p 'test_deploy_site.py' -v
```

The script is a workflow implementation, not a second manual deployment route. Local
tests use isolated fake AWS and HTTP services; a real deployment must also pass the
remote snapshot and live-content checks.

## Configuration

- `lib/site.ts` — central site config (name, URL, contact email, SEO keywords).
- `next.config.js` — static export, trailing slashes, unoptimized images (for S3).
- `tailwind.config.ts` — brand color tokens and content paths.

## Key files

```
app/
├── layout.tsx          # Root layout: nav, footer, Organization JSON-LD
├── page.tsx            # Studio homepage and Transmission (/)
├── takes/             # Takes product, support, privacy, release notes
├── contact/page.tsx    # Contact
├── privacy/page.tsx    # Privacy notice
├── docs/page.tsx       # Retired consultancy notice (noindex)
├── robots.ts           # Crawler rules
└── sitemap.ts          # Dynamic sitemap
components/
├── Navigation.tsx      # Main nav
├── SiteFooter.tsx      # Footer
├── Retired.tsx         # Retired consultancy notices
├── TakesChrome.tsx     # Preserved Takes page components
├── JsonLd.tsx          # Structured-data helper
└── AnalyticsProvider.tsx
lib/
├── site.ts             # Central site config
└── analytics.ts        # Analytics helpers
```

## SEO

- Per-page metadata (title, description, Open Graph, Twitter Cards); the studio uses
  a text-only social preview until approved game imagery is supplied
- JSON-LD structured data on every page
- `robots.ts` + `sitemap.ts` for crawlers; retired consultancy pages are `noindex`
- Canonical URLs on all pages
