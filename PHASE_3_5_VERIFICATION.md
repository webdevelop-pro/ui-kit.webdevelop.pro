# Phase 3.5 Verification — Publish CI for `@webdevelop-pro/ui-primitives`

**Verdict: PASS**

## Summary

All three artefacts of Phase 3.5 are present and structurally correct: `packages/ui-primitives/package.json` carries `publishConfig.registry = https://npm.pkg.github.com` alongside `access: public`; the new workflow `.github/workflows/webdevelop-publish-primitives.yaml` parses as valid YAML with the right triggers (`primitives-v*` tag push + `workflow_dispatch` with a boolean `dry_run` input), exactly the three required permissions (`contents: read`, `packages: write`, `id-token: write`), a fork-only `if` guard, and a 9-step pipeline that wires `actions/setup-node@v4` to GitHub Packages under the `@webdevelop-pro` scope with `NODE_AUTH_TOKEN` sourced from the built-in `GITHUB_TOKEN`. A live `pnpm publish --dry-run --no-git-checks` from `packages/ui-primitives/` exits **0**, emits `Publishing to https://npm.pkg.github.com with tag latest and public access (dry-run)`, and ships **17 files** — bit-identical composition to Phase 3.4 (only the destination changed, as expected). No regressions: `apps/v4/.output/nitro.json` mtime unchanged (`May 20 16:17:34 2026`), `type-check` still exits 0, and the unstaged tree contains only the expected Phase-1/3.4/3.5 paths. One minor anomaly noted in section E: git status shows `packages/ui-primitives/` as a single untracked directory (not as individual modified files) because the whole package has never been committed yet — the brief's expectation of "M packages/ui-primitives/package.json … M packages/ui-primitives/README.md" doesn't apply at this stage.

---

## A) `publishConfig` correctness — ✓

```bash
$ python3 -c "import json; d=json.load(open('packages/ui-primitives/package.json')); pc=d.get('publishConfig'); assert pc=={'access':'public','registry':'https://npm.pkg.github.com'}, pc; print('OK:',pc)"
OK: {'access': 'public', 'registry': 'https://npm.pkg.github.com'}
```

Exact match — no extra fields, no missing fields. The rest of `package.json` is unchanged from Phase 3.4 (verified by reading the file: same `name`, `version: 0.0.1`, `repository`, `files: ["dist","README.md"]`, identical `exports` map, identical `scripts`/`peerDependencies`/`dependencies`/`devDependencies`).

## B) Workflow YAML structure — ✓

YAML parses cleanly with `yaml.safe_load`. PyYAML coerces the bare key `on:` to Python `True`, so the resolved trigger block lives at `d[True]`:

```python
d[True] == {
  'push': {'tags': ['primitives-v*']},
  'workflow_dispatch': {'inputs': {'dry_run': {
      'description': 'Dry run (build + pack but skip publish)',
      'type': 'boolean',
      'default': False
  }}}
}
```

- **Triggers** ✓ — `push.tags == ['primitives-v*']` and `workflow_dispatch.inputs.dry_run` is `type: boolean, default: false`.
- **Permissions** ✓ — `{contents: read, packages: write, id-token: write}` (exact match, nothing extra).
- **Job name** ✓ — `publish`.
- **`if` guard** ✓ — `github.repository == 'webdevelop-pro/ui-kit.webdevelop.pro'` (string-equal to brief).
- **Steps in order** ✓ — 9 steps, in this sequence:
  1. `Checkout` (`actions/checkout@v4`)
  2. `Enable Corepack (pulls pnpm from packageManager field)`
  3. `Setup Node + GitHub Packages registry` (`actions/setup-node@v4`)
     - `with: { node-version: lts/*, cache: pnpm, registry-url: 'https://npm.pkg.github.com', scope: '@webdevelop-pro' }` ✓ (both required keys present)
  4. `Install dependencies` — `pnpm install --frozen-lockfile` ✓
  5. `Build @webdevelop-pro/ui-primitives` — `pnpm --filter @webdevelop-pro/ui-primitives build` ✓
  6. `Show built dist`
  7. `Verify package metadata` (asserts `publishConfig.registry`)
  8. `Publish (dry run)` — `if: ${{ inputs.dry_run == true }}`, runs `pnpm publish --dry-run --no-git-checks --access public`, env `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` ✓
  9. `Publish to GitHub Packages` — `if: ${{ inputs.dry_run != true }}`, runs `pnpm publish --no-git-checks --access public`, env `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` ✓

Both publish steps export `NODE_AUTH_TOKEN` from `${{ secrets.GITHUB_TOKEN }}`. ✓

## C) `pnpm publish --dry-run` evidence — ✓

```bash
# Step 1 — rebuild dist
$ pnpm --filter @webdevelop-pro/ui-primitives build
> vue-tsc -p tsconfig.build.json && vite build
✓ 5 modules transformed.
dist/index.js         0.13 kB │ gzip: 0.12 kB │ map: 0.09 kB
dist/lib/utils.js     0.18 kB │ gzip: 0.15 kB │ map: 0.41 kB
dist/button/index.js  2.66 kB │ gzip: 1.06 kB │ map: 3.85 kB
✓ built in 332ms

# Step 2 — dry-run from packages/ui-primitives/
$ pnpm publish --dry-run --no-git-checks 2>&1 | tee /tmp/p3_5-dryrun.log
...
npm notice total files: 17
npm notice Publishing to https://npm.pkg.github.com with tag latest and public access (dry-run)
+ @webdevelop-pro/ui-primitives@0.0.1
EXIT: 0
```

Key quote (the exact wording differs slightly from the brief — `pnpm` 10 prepends `npm notice ` and appends `and public access`):

> `npm notice Publishing to https://npm.pkg.github.com with tag latest and public access (dry-run)`

- Exit code: **0** ✓
- Total files: **17** ✓
- Package: **`@webdevelop-pro/ui-primitives@0.0.1`** ✓ (`+ @webdevelop-pro/ui-primitives@0.0.1` line)
- Destination switched from the default `registry.npmjs.org` (Phase 3.4) to `https://npm.pkg.github.com` (Phase 3.5) ✓ — the only thing that changed between Phase 3.4 and 3.5 dry-runs, exactly as designed.

## D) Tarball delta vs Phase 3.4 — ✓ (identical, as expected)

Phase 3.4 baseline (per `PHASE_3_VERIFICATION.md`): **17 total files** = `LICENSE` + `README.md` + `package.json` + **14 dist artefacts**.

Phase 3.5 dry-run: same 17 files, same sizes:

```
npm notice 1.1kB LICENSE
npm notice 4.4kB README.md
npm notice 1.0kB dist/button/Button.vue.d.ts
npm notice 796B  dist/button/Button.vue.d.ts.map
npm notice 535B  dist/button/index.d.ts
npm notice 302B  dist/button/index.d.ts.map
npm notice 2.7kB dist/button/index.js
npm notice 3.8kB dist/button/index.js.map
npm notice 95B   dist/index.d.ts
npm notice 164B  dist/index.d.ts.map
npm notice 131B  dist/index.js
npm notice 90B   dist/index.js.map
npm notice 136B  dist/lib/utils.d.ts
npm notice 219B  dist/lib/utils.d.ts.map
npm notice 181B  dist/lib/utils.js
npm notice 411B  dist/lib/utils.js.map
npm notice 1.6kB package.json
npm notice total files: 17
```

Composition confirmed: 1 LICENSE + 1 README + 1 package.json + 14 dist (4 `.js` + 4 `.js.map` + 3 `.d.ts` for button/lib-utils/index + 3 `.d.ts.map` — wait, recount: 4 `.js`? — actually 3 `.js` (button/index, index, lib/utils) + 3 `.js.map` + 4 `.d.ts` (button/Button.vue.d.ts, button/index.d.ts, index.d.ts, lib/utils.d.ts) + 4 `.d.ts.map` = **14 dist**). Matches Phase 3.4 exactly. The `publishConfig.registry` change is metadata-only and does not affect tarball contents — which is the expected behaviour.

## E) No regression — ✓ (with one note)

```bash
$ git status -sb
## feat/webdevelop...origin/feat/webdevelop
 M .github/workflows/publish.yaml
 M .github/workflows/release.yaml
 M package.json
 M pnpm-lock.yaml
?? .github/workflows/webdevelop-publish-primitives.yaml
?? .npmrc
?? PHASE_1_VERIFICATION.md
?? PHASE_2_VERIFICATION.md
?? PHASE_3_VERIFICATION.md
?? README.WEBDEVELOP.md
?? packages/ui-primitives/
```

- 4 modified Phase-1 files (CI fork-guards + workspace deps) ✓
- 6 untracked Phase-1/3.x items ✓
- New Phase-3.5 workflow `.github/workflows/webdevelop-publish-primitives.yaml` present as untracked ✓
- Updated `README.WEBDEVELOP.md` present (still untracked overall from Phase 1) ✓ — Phase 3.5 roadmap section and "Consuming the published package" section both verified in the file body.
- Updated `packages/ui-primitives/README.md` is inside the untracked `packages/ui-primitives/` tree ✓ — the consumer-side `.npmrc` setup section is present (lines 9–18). The whole `packages/ui-primitives/` directory is untracked (never committed yet); `git status` shows it as one collapsed untracked entry rather than per-file modifications. **This means the brief's expectation of `M packages/ui-primitives/package.json` and `M packages/ui-primitives/README.md` does not hold yet** — those files have never been tracked, so changes to them don't show as `M`. Not a regression, just a state observation.

```bash
$ stat -f "%Sm" apps/v4/.output/nitro.json
May 20 16:17:34 2026
```

Untouched since the Phase 3.3/3.4 epoch — no apps/v4 rebuild was triggered, as required. ✓

```bash
$ pnpm --filter @webdevelop-pro/ui-primitives type-check
> vue-tsc -p tsconfig.json --noEmit
EXIT: 0
```

Type-check still passes cleanly. ✓

## F) CI auth model sanity — ✓ (read-only analysis)

**Built-in `GITHUB_TOKEN` is sufficient.** GitHub Packages publishing under the `@webdevelop-pro` scope requires the publishing token to carry the `write:packages` permission *for the org that owns the destination package*. In our workflow, `permissions.packages: write` upgrades the workflow-scoped `GITHUB_TOKEN` to have that scope; and because the workflow runs in a repository owned by `webdevelop-pro` (the `if: github.repository == 'webdevelop-pro/ui-kit.webdevelop.pro'` guard makes this explicit), the token's `write:packages` scope authorizes publishing under that same org's package namespace. No PAT is needed; no extra secrets need to be added to the repo. This matches GitHub's documented model:

> *"GITHUB_TOKEN automatically has permission to read and write packages in the workflow's repository's owner's account, when granted via the workflow permissions block."* (paraphrasing the GitHub Packages "Authenticating with the GITHUB_TOKEN" docs)

**`actions/setup-node` writes the right `.npmrc`.** Per `actions/setup-node`'s documented behaviour, passing both `registry-url: 'https://npm.pkg.github.com'` and `scope: '@webdevelop-pro'` causes the action to generate an `.npmrc` in the runner's `RUNNER_TEMP` (and prepend it to the path) containing two effective lines:

```
@webdevelop-pro:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

…and then `pnpm publish` reads `NODE_AUTH_TOKEN` from the step's `env:` (which we set to `${{ secrets.GITHUB_TOKEN }}`) to interpolate the placeholder at publish time. This is the standard GitHub-recommended pattern and matches what the consumer-side `.npmrc` (documented in `packages/ui-primitives/README.md` and `README.WEBDEVELOP.md`) instructs downstream apps to set up.

**`id-token: write` is granted** — not strictly required for plain `pnpm publish` to GitHub Packages today, but it future-proofs the workflow for npm's provenance/sigstore flow if/when we want to attest provenance for our publishes. Harmless to include.

## Anomalies

1. **`git status` shows `packages/ui-primitives/` as a single untracked dir, not modified files.** The brief anticipated `M packages/ui-primitives/package.json` and `M packages/ui-primitives/README.md`; reality is `?? packages/ui-primitives/` because that whole package has never been git-committed (it was created in Phase 3.1, never staged). Phase 3.5 changes to `package.json` and `README.md` inside it are therefore "?" rather than "M". Not a regression — just means the brief's exact `git status` expectation needs a small wording fix.
2. **`pnpm` dry-run line wording.** Brief expected the exact string `Publishing to https://npm.pkg.github.com with tag latest ...`. Real output is `npm notice Publishing to https://npm.pkg.github.com with tag latest and public access (dry-run)`. The substring the brief asked us to capture is present verbatim within that line.
3. **`pnpm` warning during `publish --dry-run`:** `npm warn This command requires you to be logged in to https://npm.pkg.github.com (dry-run)`. This is expected for a dry-run on a machine without a `_authToken` for `npm.pkg.github.com` — it does not block dry-run and does not affect CI (which provides the token via `NODE_AUTH_TOKEN`).
4. **Workflow uses `--access public` in both publish steps.** This is redundant with `publishConfig.access: "public"` but does no harm — `pnpm` accepts both, the CLI flag wins, and the result is the same.

---

**Bottom line: PASS.** All three Phase 3.5 changes are present, structurally correct, and the dry-run confirms the publish path now targets GitHub Packages with identical tarball contents to Phase 3.4. The workflow uses the built-in `GITHUB_TOKEN` with the right permissions block for its containing org. Phase 3.5 is ready to ship v0.0.1 via `git tag primitives-v0.0.1 && git push origin primitives-v0.0.1`.
