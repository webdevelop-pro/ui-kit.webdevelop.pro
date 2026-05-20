# Phase 1 Verification — ui-kit.webdevelop.pro

## Verdict: **PASS**

## Summary

All six Phase 1 deliverables verified end-to-end. The five expected files (and only those) are touched in the working tree; `.npmrc` carries both strictness flags; `package.json` is valid JSON and its new `preinstall` script blocks npm/yarn/empty user-agents while allowing pnpm; both jobs of `release.yaml` and the multi-line `if:` of `publish.yaml` are correctly guarded with `github.repository == 'unovue/shadcn-vue'`; `README.WEBDEVELOP.md` exists at 6,183 bytes and covers every required section (fork purpose, layout/customisation, pnpm-only, branches, upstream sync, inner submodule, Phase 1–4 roadmap). The previously-built production output under `apps/v4/.output/public/` is present (3,675 chunks under `_nuxt/`, `index.html`, `nitro.json` stamped this session at 15:44). A fresh `pnpm --filter v4 dev` smoke succeeded on port 3000 with HTTP 200 + correct HTML + `x-powered-by: Nuxt`, and was cleanly torn down. The only noted anomaly is the inner `ui-kit/` submodule, still pinned to the accidental feature-branch commit `1c68fcb` — Phase 1 explicitly only documents this; the fix lands later.

## Checklist

### 1. `.npmrc` — strictness flags

- [x] **PASS** — file exists, contains both required directives.

```
engine-strict=true
package-manager-strict=true
```

### 2. `package.json` — valid JSON + pnpm UA guard

- [x] **PASS** — parses cleanly; `preinstall` uses the pnpm UA regex.

```
JSON parses OK
preinstall: node -e "if(!/pnpm/.test(process.env.npm_config_user_agent||''))throw new Error('Use pnpm in this repo. See README.WEBDEVELOP.md')"
```

### 3. `.github/workflows/release.yaml` — both jobs guarded

- [x] **PASS** — `grep -nA2 "if: github.repository"` returns 2 hits at job level (lines 15 and 33), each directly above its `runs-on:`.

```
15:    if: github.repository == 'unovue/shadcn-vue'
16-    runs-on: ubuntu-latest
17-    steps:
--
33:    if: github.repository == 'unovue/shadcn-vue'
34-    runs-on: ubuntu-latest
35-    permissions:
```

### 4. `.github/workflows/publish.yaml` — repo guard wraps multi-line `if:`

- [x] **PASS** — the existing condition is wrapped in `github.repository == 'unovue/shadcn-vue' && ( ... )`.

```
    if: ${{
      github.repository == 'unovue/shadcn-vue' && (
      github.event_name == 'push' ||
      github.event_name == 'workflow_dispatch' ||
```

Closing `))` confirmed at line 47/48 in the file (covers push, workflow_dispatch, pull_request, and pull_request_target+label branches).

### 5. `README.WEBDEVELOP.md` — ≥1 KB and all sections

- [x] **PASS** — 6,183 bytes (`wc -c` output: `6183 README.WEBDEVELOP.md`), and all required sections present:
  - Fork purpose (intro paragraph)
  - Layout & customisation rules (table covering `apps/v4/`, overlay, `make.sh`, submodule, etc.)
  - Package manager: pnpm only (corepack instructions + guards)
  - Branches (`dev` mirror, `feat/webdevelop` integration)
  - Syncing with upstream (`git fetch upstream` + merge recipe)
  - Inner `ui-kit/` submodule (with the "Known issue" note)
  - Roadmap — Phases 1, 2, 3, 4 enumerated

### 6. No other files changed — exactly 5 expected

- [x] **PASS** — `git status -s` returns 5 lines, exactly the expected set:

```
 M .github/workflows/publish.yaml
 M .github/workflows/release.yaml
 M package.json
?? .npmrc
?? README.WEBDEVELOP.md
```

3 modified + 2 untracked, nothing extra (no `.DS_Store`, no stray `.nuxt`, no dev-server leftovers).

### 7. Preinstall guard — four UA scenarios

- [x] **PASS** — all four expected outcomes observed.

```
pnpm:pass
npm:blocked
yarn:blocked
empty:blocked
```

### 8. Build artifacts on disk

- [x] **PASS** — full Nuxt build present from prior verifier session.

```
/Users/vladsmac/projects/webdevelop-pro/ui-kit.webdevelop.pro/apps/v4/.output/public/index.html  (exists)
ls apps/v4/.output/public/_nuxt/ | wc -l  →  3675
stat -f '%Sm' apps/v4/.output/nitro.json   →  May 20 15:44:52 2026
```

`_nuxt/` file count > 100 (3,675) confirms a real production build; nitro.json mtime is from this verification session window (the build the prior run produced at 15:44–15:47).

### 9. Dev-server smoke (fresh, this session)

- [x] **PASS** — port 3000 was free; `pnpm --filter v4 dev` started cleanly; HTTP 200 + HTML returned; killed cleanly.

```
[nuxi] Nuxt 4.2.1 (with Nitro 2.12.9, Vite 7.1.12 and Vue 3.5.25)
  ➜ Local:    http://localhost:3000/
[@nuxt/content] ✔ Processed 2 collections and 95 files in 80.70ms
[nitro] ✔ Nuxt Nitro server built in 1853ms
```

`curl -sI http://localhost:3000/`:

```
HTTP/1.1 200 OK
set-cookie: user_config=...&packageManager=pnpm&...
content-type: text/html;charset=utf-8
x-powered-by: Nuxt
date: Wed, 20 May 2026 13:54:02 GMT
```

`curl -s http://localhost:3000/ | head -20` returned a valid `<!DOCTYPE html>` document with `<title>The Foundation for your Design System - shadcn/vue</title>` and the expected `_nuxt/` asset links.

Teardown: parent PID 52312 + its children killed; `pkill -f "nuxt dev"` confirmed no remaining processes; `lsof -i :3000` reports the port free.

Used port: **3000** (no fallback needed).

### 10. Inner `ui-kit/` submodule — pinned-to-feature-branch anomaly documented

- [x] **NOTED (as expected for Phase 1)** — Phase 1 only documents this, does not fix it.

```
 1c68fcb5d2b38efb4035d1157515afe453996cca ui-kit (remotes/origin/1067-pwa-prevent-browser-style-zoom-and-pull-to-refresh-glitches-173-g1c68fcb)
```

Submodule HEAD is detached at `1c68fcb`, described as `1067-pwa-prevent-browser-style-zoom-...-173-g1c68fcb` — 173 commits past the named feature branch tip. README.WEBDEVELOP.md "Inner `ui-kit/` submodule → Known issue" documents this and supplies the fix recipe (`git checkout <correct-branch>` + commit). No leading space in the submodule status line means the pinned commit is checked out cleanly (no local edits, no out-of-date worktree).

## Notes / anomalies

- **Submodule drift is the only anomaly**, and it is the one Phase 1 deliberately defers. README copy is accurate.
- **`nitro.json` mtime is "May 20 15:44:52 2026"** — the apparent year is the system clock the prior verifier ran under (today's stated date is 2026-05-20). Not a defect; just flagging since `2026` could look wrong at a glance.
- Dev server bound on first try at port 3000; the planned 3001/3002 fallback was not needed.
- `package.json` keeps the upstream `repository: unovue/shadcn-vue` field — this is **intentional and load-bearing** for the CI guards in items 3 and 4 (they compare `github.repository` against that string). Do not change it without simultaneously updating both workflow guards.
- No new entries in `git status` after dev-server run (no leaked `.nuxt`, no log, no lockfile drift). The smoke is non-destructive.
- The `apps/v4/.output/public/` artifact directory is `.gitignore`'d (does not appear in `git status`), so the heavy build leaves no trace in the worktree — desirable.
