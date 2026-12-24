# VaultScaler website

The website for **VaultScaler**, Ian Green's one-person consultancy. The homepage offers a
fixed-price check that answers one question: is your AI agent safe to switch on? This
repository is a Next.js 16 static export, hosted on AWS S3 + CloudFront and shipped by
push-to-deploy CI/CD.

- **Homepage** — the offers, prices, steps and common questions, with a small gate demonstration.
- **Transmission** — Ian's video game has its own site, `https://transmissionlv.com`, maintained
  elsewhere. Here it is one line in the footer.
- **Takes** — its product, release notes, support and privacy routes stay available. Keep the
  release and download safeguards in `lib/site.ts`.
- **Pages from earlier offers** — kept as noindex notices that point to the homepage.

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
| `/` | The consultancy: offers, prices, questions | Yes |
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

**Merge-to-`main` is the go-live gate, and it belongs to Ian.** Opening or building a PR
never deploys; only a real push to `main` does.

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
├── page.tsx            # Homepage (/)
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

- Per-page metadata (title, description, Open Graph, Twitter Cards); the social
  preview is text only
- JSON-LD structured data on every page
- `robots.ts` + `sitemap.ts` for crawlers; retired consultancy pages are `noindex`
- Canonical URLs on all pages
