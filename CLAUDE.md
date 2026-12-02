# CLAUDE.md

## Custom Agents

This project has specialized agents for startup operations. Invoke with `/[agent-name]`:

| Command | Agent | Purpose |
|---------|-------|---------|
| `/brand` | Brand Architect | Vision, mission, values, voice, brand identity |
| `/category` | Category Design | Market framing, competitive worldview, thought leadership |
| `/saas` | SaaS Agreements | Draft MSAs, order forms, license terms |
| `/fundraising` | Fundraising & Capital | Runway models, investor targeting, dataroom |
| `/gtm` | GTM & Revenue | ICP, pricing, sales scripts, funnel design |
| `/pitch` | Deck & Story | Investor decks, one-pagers, pitch narratives |
| `/risk` | Risk & Structure | Incorporation, equity, cap table, tax planning |
| `/mentor` | Mentor | Cofounder, investor, partner negotiations |
| `/customer` | Product & Discovery | Pain mapping, roadmap, interview analysis |
| `/tech` | Technical Architecture | MVP planning, build vs buy, system design |
| `/metrics` | Metrics & Feedback | KPIs, weekly summaries, experiment tracking |
| `/finance` | Startup Finance | Unit economics, P&L, scenario modeling |
| `/frontend` | Frontend Dev | Next.js, React, TypeScript, Tailwind |
| `/growth` | Growth | SEO, analytics, conversion optimization |
| `/messaging` | Website Messaging | Headlines, CTAs, conversion copy |
| `/security` | Web Security | Forms, headers, scripts, PCI readiness |
| `/prospect` | University Prospecting | Research labs, stakeholders, LinkedIn intel, pain signals |
| `/social` | Social Media Strategist | Content planning, post drafting, tone consistency, X/LinkedIn |
| `/brand-orchestrator` | Brand Orchestrator | Orchestrate market-facing deliverables through Brand → Category → execution |

## Agent Collaboration

Agents are designed to work together with a clear upstream/downstream hierarchy:

### Brand & Identity Layer (upstream — informs everything external)
- **Brand** owns vision, mission, voice, and identity — all external-facing agents consult Brand first
- **Category** owns market framing and competitive worldview — feeds Pitch, GTM, Growth, Messaging

### Execution Layer (downstream — executes within brand guardrails)
- **Messaging** translates brand voice into page-level conversion copy
- **Pitch** adapts brand narrative for investor audiences
- **GTM** applies brand positioning to sales motions and ICP targeting
- **Growth** applies brand voice to content strategy and SEO
- **Social** translates brand voice and category angles into founder-led social content

### Operational Collaboration
- **Prospect** finds qualified leads, feeds to **GTM** for outreach sequences
- **GTM** feeds ICP to **Customer**, **Messaging**, and **Prospect**
- **Customer** pain points inform **Pitch**, **Product**, and **Prospect** targeting
- **Tech** validates promises made by **GTM** and **Pitch**
- **Finance** pulls from **GTM** (revenue) and **Tech** (costs)
- **Fundraising** uses **Pitch** materials and **Finance** models
- **Risk** reviews equity/legal implications across all agents
- **Security** escalates infrastructure to **Tech**, legal to **Risk**
- **Metrics** tracks **Prospect** → **GTM** → customer conversion rates
- **Social** receives angles from **Category**, voice from **Brand**, ICP from **GTM**
- **Social** engagement insights feed to **Metrics** and **Prospect**

## Guardrails

All agents follow these principles:
- No fabricated metrics or false claims
- Label assumptions clearly
- Escalate high-stakes decisions (equity, legal, compliance)
- Optimize for long-term trust over short-term wins

## Messaging

**Current positioning: VaultScaler is an independent game studio founded by Ian Green.**
Transmission is its first game and leads the homepage. It is a single-player,
third-person horror shooter in development for PC, for adults 18+. Ian creates and
directs the game, writes the accompanying serialized novel and composes its music.

Ian's November 28, 2026 public website brief and his current explicit direction take
precedence for website messaging over earlier strategy documents or agent notes.
Do not restore the retired consultancy, software-company or edge-CV positioning.

Voice: short, plain, measured. Design: quiet near-black and greys, readable type,
static grain, one blue and one restrained warm accent. Use only game images supplied
by Ian. Do not imply handmade asset production, a cast, a crew or a large team.
Do not publish production-tool details, an unconfirmed studio location, story
spoilers, private development information or unapproved links. "Adults 18+" is an
audience statement, not a formal content rating. Keep novel/store links, release
availability and platform claims within explicit public approval.

### Preserved Takes pages

Takes is no longer the studio's homepage feature or a main navigation item. Preserve
its product, support, privacy and release-notes routes and footer support link.
The following restrictions apply to **Takes**, not Transmission: never claim pricing,
testimonials, customer numbers, hands-free use, flawless transcription, zero data
loss, or Windows/Linux availability. No download link until a signed, notarized
release has been verified (`lib/site.ts`, `TAKES.downloadAvailable`). Takes screenshots
use synthetic writing only. Preserve its ivory paper and Newsreader presentation.

### Separate workstreams

Transmission's website is maintained elsewhere. Do not modify its repository,
website, hosting, DNS, certificates or any other resources. The approved public link
is `https://transmissionlv.com`. VaultScaler's current TLS/deployment repair belongs
to Ian's separate local Codex session; content work must not make competing changes
to deployment scripts, workflows or infrastructure.

## Build & Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server at http://localhost:3000
npm run build        # Build for production (outputs to out/)
npm run lint         # Run ESLint
npx serve out/       # Serve production build locally
```

## Deployment

Push-to-deploy CI/CD via GitHub Actions (`.github/workflows/deploy.yml`) — **no manual
`aws s3 sync`**. Every PR runs the `build` job (required check); **merging to `main`**
assumes a scoped AWS role via OIDC (`vars.AWS_DEPLOY_ROLE_ARN`, `us-east-1`), syncs to S3
(`vaultscaler-com-static-site --delete`), and invalidates CloudFront (`E1Y23HE42FDF87`).
Merge-to-`main` is the go-live gate; a PR build never deploys.

**Standing gate change (2026-09-11):** Claude Code owns branch → PR → merge → deploy on
this repo without asking, same as iangreen.io — but only once merging here is gated by
machine verification at least as strict as a human reviewer: build succeeds, post-deploy
content diff against the live site passes, and rollback is tested and works. **This
workflow doesn't have the diff or rollback steps yet** (it invalidates CloudFront and
stops) — add them first. Until then this repo is still effectively "Ian approves before
merge." Full policy + exceptions (money, DNS, destroying/recreating AWS infra, deleting
repos/branches, force-push, new public business claims): `~/Desktop/ian-green/business/product/iangreen-io/CLAUDE.md`.

The workflow invokes `scripts/deploy_site.py`: it proves a persistent snapshot roundtrip
and the existing live baseline before publishing, verifies origin and public bytes after
invalidation, and restores and verifies the snapshot on failure. Takes downloads, Takes
update feeds, and `_deploy-backups/` remain excluded from site deletion. The build job runs
`scripts/test_deploy_site.py` to exercise failure and rollback paths; real AWS permission,
snapshot, and public-content checks still run during deployment. Do not weaken these gates.

## Architecture

**Next.js 16 static site** using App Router with `output: 'export'` for S3/CloudFront hosting.

### Key Configuration Files
- `lib/site.ts` - Approved studio/game facts, contact details, metadata and Takes safeguards
- `next.config.js` - Static export, trailing slashes, unoptimized images
- `tailwind.config.ts` - Shared dark/paper tokens and content paths

### Page Structure
Each page in `app/*/page.tsx` contains:
- Metadata export for SEO (title, description, Open Graph, Twitter Cards)
- Page-specific JSON-LD structured data

Root layout (`app/layout.tsx`) provides:
- Site-wide Organization JSON-LD schema
- Navigation component
- Footer with contact info

### SEO Infrastructure
- `app/robots.ts` - Crawler directives
- `app/sitemap.ts` - Dynamic XML sitemap generation
- `components/JsonLd.tsx` - Structured data helper component
- Retired consultancy pages are set to noindex

### Styling

The studio uses near-black grounds, off-white type, static grain and abstract
architectural geometry. `app/globals.css` contains the studio layout and its blue
and warm accents. Shared dark and Takes paper tokens remain in `tailwind.config.ts`.

- Mobile-first responsive layouts with readable text and visible keyboard focus
- No flashing, decorative motion or generated game imagery
- Preserve Takes' existing paper theme and its scoped typography/accessibility styles
