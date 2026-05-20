# webdevelop.pro fork of shadcn-vue

This repo is a **fork of [unovue/shadcn-vue](https://github.com/unovue/shadcn-vue)**, intended to become the canonical *primitives* source for the webdevelop.pro stack (dashboard, invest static site, mobile). Upstream's `README.md` is preserved unchanged so future syncs apply cleanly. Everything fork-specific is described here.

## Layout & customisation rules

Upstream is laid out as a pnpm workspace:

| Path | Origin | Edit policy |
|---|---|---|
| `apps/v4/` | upstream — the Nuxt-based docs/registry app | **Don't edit** except the two files below |
| `apps/v4/components/ComponentSource.vue`, `apps/v4/components/content/ComponentPreview.vue` | upstream, **lightly modified** to route to `apps/v4/custom/` when a custom version exists | Edit with care; expect upstream conflicts on sync |
| `apps/v4/nuxt.config.ts` | upstream, +18 lines for custom registration | Edit with care |
| `apps/v4/custom/` | **ours — the overlay** (demos, theme tokens, demo loader/manifest) | All webdevelop-specific demo work goes here |
| `packages/cli`, `packages/module` | upstream CLI + Nuxt module | Don't edit |
| `make.sh` | ours — Cloudflare Pages deploy helpers | Edit freely |
| `ui-kit/` (submodule) | ours — webdevelop's component library, used by `apps/v4/custom/` demos | See "Inner `ui-kit/` submodule" below |
| `README.WEBDEVELOP.md`, `.npmrc` | ours | Edit freely |

**Rule of thumb:** new fork-specific work belongs in `apps/v4/custom/`, top-level files we own, or our own `ui-kit/` submodule — *not* in upstream files. Every line we add in an upstream file becomes a future merge conflict.

## Package manager: **pnpm only**

This workspace uses pnpm's `catalog:` protocol (centralised dep versions in `pnpm-workspace.yaml`). npm and yarn don't understand `catalog:` and will fail.

```bash
# One-time setup (Corepack ships with Node):
corepack enable
corepack prepare pnpm@10.25.0 --activate

# Then:
pnpm install
pnpm dev            # apps/v4 dev server
pnpm build          # apps/v4 production build
pnpm registry:build # rebuild the component registry
```

Guards in place:
- `.npmrc` sets `engine-strict=true` and `package-manager-strict=true`.
- A `preinstall` script throws an explicit error if `npm` or `yarn` is detected.

## Branches

| Branch | Purpose | Source of truth |
|---|---|---|
| `dev` | Mirror of `upstream/dev`. **Do not commit here directly.** | `unovue/shadcn-vue@dev` |
| `feat/webdevelop` | Long-lived integration branch carrying our overlay + fork-specific files | This fork |

Production / consumers track `feat/webdevelop` (until Phase 3 decides the publishing channel).

## Syncing with upstream

`upstream` remote is configured. To pull in upstream changes:

```bash
git fetch upstream
git log --oneline HEAD..upstream/dev | head -50    # what's incoming
git diff --stat upstream/dev...HEAD                # files we've diverged on

# For long-lived feat/webdevelop, MERGE is the default (preserves history, no force-push):
git switch feat/webdevelop
git merge upstream/dev
# resolve conflicts (most likely in ComponentSource.vue / ComponentPreview.vue / nuxt.config.ts), commit.

# Then refresh deps:
pnpm install
pnpm --filter v4 build
```

Prefer merge over rebase here because `feat/webdevelop` is the shared integration branch — rebasing would require a force-push and rewrite collaborators' work.

## CI

Workflows in `.github/workflows/` are inherited from upstream. To stop them firing under this fork's GitHub repo, **fork-only jobs are guarded with `if: github.repository == 'unovue/shadcn-vue'`**:

| Workflow | Triggers | Runs on fork? |
|---|---|---|
| `release.yaml` | tag `v*` push | No (guarded — both `release` and `npm` jobs) |
| `publish.yaml` | push to `dev`, manual | No (guarded — would otherwise try Cloudflare Pages with secrets we don't have) |
| `pkg.pr.new.yaml`, `pkg.pr.new-module.yaml` | PRs touching `packages/**` | No (upstream already guarded these) |
| `test.yaml` | push/PR to `dev` touching `packages/**` | Yes (and that's fine — runs upstream tests) |

When we add fork-specific publishing CI (Phase 3), it will live in new files (e.g. `.github/workflows/webdevelop-*.yaml`), not by editing upstream's.

## Inner `ui-kit/` submodule

This fork carries a git submodule at `ui-kit/` pointing at `webdevelop-pro/ui-kit`. Its only job is to be referenced by demos in `apps/v4/custom/demos/`, so the registry can showcase webdevelop's customised components alongside the stock shadcn ones.

**Known issue:** the submodule is currently pinned to a feature branch of webdevelop's ui-kit (`1067-pwa-prevent-browser-style-zoom-...`), not the integration branch. This was almost certainly accidental drift. Fix:

```bash
cd ui-kit
git fetch origin
git checkout <correct-branch>      # e.g. dev or master, whichever the team uses
cd ..
git add ui-kit
git commit -m "chore: re-pin inner ui-kit submodule to <branch>"
```

The inner submodule is **not** part of the primitives publishing path — primitives flow *outward* from this fork (apps/v4 registry → consumers), not the other way around. The submodule is here for demo authoring only.

## Roadmap (where this is going)

The bigger picture is in `dashboard.webdevelop.biz/docs/SIMPLIFICATION_FINAL_REPORT.md` and `ARCHITECTURE_FINAL_REPORT.md`. Summary:

- **Phase 1 (done):** fork-local hygiene — this README, `.npmrc`, preinstall guard, CI fork-guards.
- **Phase 2 (no-op, verified):** `feat/webdevelop` was already in sync with `upstream/dev`.
- **Phase 3 (in progress):** primitives published as `@webdevelop-pro/ui-primitives` on **GitHub Packages** (scope chosen per owner decision).
  - **3.1–3.4 (done):** scaffold `packages/ui-primitives/`, pilot `Button`, verified build + publish dry-run. See `PHASE_3_VERIFICATION.md`.
  - **3.5 (current):** publish workflow `.github/workflows/webdevelop-publish-primitives.yaml` wired for tag-driven publish. To ship v0.0.1 (Button-only proof-of-channel): `git tag primitives-v0.0.1 && git push origin primitives-v0.0.1` (or run the workflow manually with `dry_run: false`).
  - **3.6 (next):** bring the remaining 27 primitives into `packages/ui-primitives/src/` via a sync script (`scripts/sync-from-registry.ts`) that consumes `apps/v4/registry/new-york-v4/ui/*` and rewrites `@/lib/utils` to a relative path; auto-generates the `src/index.ts` barrel and the `package.json` exports map.
- **Phase 4:** migrate `dashboard.webdevelop.biz/ui-kit/src/components/Base/V*` consumers off the hand-copies and onto `@webdevelop-pro/ui-primitives`. One primitive at a time, with a Playwright pixel-diff vs a pre-migration baseline.

Don't start Phase 4 until baselines are captured.

## Consuming the published package (consumer-side setup)

Once `@webdevelop-pro/ui-primitives` is published (Phase 3.5), apps consume it like any npm package, with a one-time `.npmrc` setup because GitHub Packages requires auth even for public packages:

```ini
# .npmrc in dashboard.webdevelop.biz, invest.webdevelop.biz, etc.
@webdevelop-pro:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

CI environments set `GITHUB_TOKEN` automatically; local dev needs a PAT with `read:packages`. Then `pnpm add @webdevelop-pro/ui-primitives` works as expected.
