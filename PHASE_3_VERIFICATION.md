# Phase 3 Verification — `@webdevelop-pro/ui-primitives@0.0.1`

**Verdict: PASS**

## Summary

The `packages/ui-primitives/` package builds cleanly, its `dist/` is complete and matches the `exports` map exactly (every `types`/`import` target resolves, with sourcemaps for every JS file). The compiled ESM is runtime-sane (`Button` exports as a Vue component object, `buttonVariants` produces the expected Tailwind class string, `cn` composes correctly), and Vue / reka-ui / class-variance-authority / clsx / tailwind-merge are properly externalised as top-of-file `import` statements rather than inlined. The on-disk tarball at `/tmp/webdevelop-pro-ui-primitives-0.0.1.tgz` and a fresh `pnpm publish --dry-run` agree: 17 total files (LICENSE, README, package.json, plus 14 dist artefacts), with no source, configs, `node_modules`, or `*.tsbuildinfo` leaking in. `apps/v4`'s nitro build artefact dates from `May 20 16:17:34 2026` and the unstaged tree contains only the expected Phase-1/Phase-3 paths, so no regression. One minor anomaly: the task brief expected "15 files" in `dist/`, but only **14** files exist on disk (and 14 ship in the tarball) — the structure is internally consistent and complete, so this appears to be a miscount in the brief rather than a missing artefact.

---

## A) Exports map ↔ dist alignment — ✓

`package.json` `exports`:

| Subpath | `types` | `import` | types exists | import exists | sourcemap |
|---|---|---|---|---|---|
| `.` | `./dist/index.d.ts` | `./dist/index.js` | ✓ | ✓ | `index.js.map`, `index.d.ts.map` ✓ |
| `./button` | `./dist/button/index.d.ts` | `./dist/button/index.js` | ✓ | ✓ | `index.js.map`, `index.d.ts.map` ✓ |
| `./lib/utils` | `./dist/lib/utils.d.ts` | `./dist/lib/utils.js` | ✓ | ✓ | `utils.js.map`, `utils.d.ts.map` ✓ |

Full dist listing (14 files — note brief said 15):

```
packages/ui-primitives/dist/button/Button.vue.d.ts
packages/ui-primitives/dist/button/Button.vue.d.ts.map
packages/ui-primitives/dist/button/index.d.ts
packages/ui-primitives/dist/button/index.d.ts.map
packages/ui-primitives/dist/button/index.js
packages/ui-primitives/dist/button/index.js.map
packages/ui-primitives/dist/index.d.ts
packages/ui-primitives/dist/index.d.ts.map
packages/ui-primitives/dist/index.js
packages/ui-primitives/dist/index.js.map
packages/ui-primitives/dist/lib/utils.d.ts
packages/ui-primitives/dist/lib/utils.d.ts.map
packages/ui-primitives/dist/lib/utils.js
packages/ui-primitives/dist/lib/utils.js.map
```

Every `.js` has a sibling `.js.map`; every `.d.ts` has a sibling `.d.ts.map`. There is also `dist/button/Button.vue.d.ts` (+ map) — the per-SFC declaration referenced by `dist/button/index.d.ts`.

## B) ESM runtime sanity — ✓

```
$ node --input-type=module -e "import {Button,buttonVariants} from './packages/ui-primitives/dist/button/index.js'; ..."
Button: object
buttonVariants: function
cls: inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-
```

```
$ node --input-type=module -e "import {cn} from './packages/ui-primitives/dist/lib/utils.js'; ..."
cn: function => a b c
```

All three expected values match exactly.

## C) Externals — ✓

```
$ grep -E "from ['\"]vue['\"]|from ['\"]reka-ui['\"]|from ['\"]class-variance-authority['\"]|from ['\"]clsx['\"]|from ['\"]tailwind-merge['\"]" packages/ui-primitives/dist/button/index.js
import { cva } from 'class-variance-authority';
import { defineComponent, createBlock, openBlock, unref, normalizeClass, withCtx, renderSlot } from 'vue';
import { Primitive } from 'reka-ui';
```

`vue`, `reka-ui`, and `class-variance-authority` are top-level `import` statements (externalised). `clsx` and `tailwind-merge` correctly do not appear in `dist/button/index.js` (they are only used by `dist/lib/utils.js`, which Button imports nothing from). Inspecting the dist file (64 LOC total) confirms only the project's own `defineComponent({ __name: "Button", ... })` source is present — no inlined implementations of vue/reka/cva.

## D) Declarations — ✓

`dist/button/index.d.ts`:

```ts
import type { VariantProps } from 'class-variance-authority';
export { default as Button } from './Button.vue';
export declare const buttonVariants: (props?: ({
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | null | undefined;
    size?: "default" | "sm" | "lg" | "icon" | "icon-sm" | "icon-lg" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
export type ButtonVariants = VariantProps<typeof buttonVariants>;
```

Declares `Button`, `buttonVariants`, and `ButtonVariants` — all three present.

`dist/index.d.ts`:

```ts
export * from './button';
export { cn } from './lib/utils';
```

Re-exports the entire `./button` barrel and exports `cn` from `./lib/utils` — matches the spec.

## E) Tarball — ✓

`tar -tzf /tmp/webdevelop-pro-ui-primitives-0.0.1.tgz | sort`:

```
package/LICENSE
package/README.md
package/dist/button/Button.vue.d.ts
package/dist/button/Button.vue.d.ts.map
package/dist/button/index.d.ts
package/dist/button/index.d.ts.map
package/dist/button/index.js
package/dist/button/index.js.map
package/dist/index.d.ts
package/dist/index.d.ts.map
package/dist/index.js
package/dist/index.js.map
package/dist/lib/utils.d.ts
package/dist/lib/utils.d.ts.map
package/dist/lib/utils.js
package/dist/lib/utils.js.map
package/package.json
```

- `package/dist/**` — all 14 dist files present. ✓
- `package/README.md` — present. ✓
- `src/`, `node_modules/`, `vite.config.ts`, `tsconfig*.json`, `*.tsbuildinfo` — **none found** in tarball. ✓ (`tar -tzf … | grep -E "src/|node_modules|vite\.config|tsconfig|tsbuildinfo"` returned no matches.)

`pnpm publish --dry-run --no-git-checks` (initial run without `--no-git-checks` exited 0 but errored `ERR_PNPM_GIT_UNCLEAN` because the worktree contains untracked Phase-1/2/3 files — expected mid-refactor; rerun with `--no-git-checks`):

```
npm notice 📦  @webdevelop-pro/ui-primitives@0.0.1
npm notice Tarball Contents
npm notice 1.1kB LICENSE
npm notice 3.5kB README.md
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
npm notice 1.5kB package.json
npm notice Tarball Details
npm notice name: @webdevelop-pro/ui-primitives
npm notice version: 0.0.1
npm notice filename: webdevelop-pro-ui-primitives-0.0.1.tgz
npm notice package size:   6.2 kB
npm notice unpacked size: 16.7 kB
npm notice total files: 17
+ @webdevelop-pro/ui-primitives@0.0.1
EXIT=0
```

Exit code **0**. Package size 6.2 kB, unpacked 16.7 kB, 17 files (matches the static `tar -tzf` listing above).

## F) No regression — ✓

`git status -sb`:

```
## feat/webdevelop...origin/feat/webdevelop
 M .github/workflows/publish.yaml
 M .github/workflows/release.yaml
 M package.json
 M pnpm-lock.yaml
?? .npmrc
?? PHASE_1_VERIFICATION.md
?? PHASE_2_VERIFICATION.md
?? README.WEBDEVELOP.md
?? packages/ui-primitives/
```

Matches the expected set exactly:
- Phase 1: `.npmrc`, `PHASE_1_VERIFICATION.md`, `PHASE_2_VERIFICATION.md`, `README.WEBDEVELOP.md`, 2 modified workflows, modified `package.json`.
- Phase 3: `packages/ui-primitives/` (new), `pnpm-lock.yaml` (modified for catalog deps).
- Nothing else flagged.

`stat -f '%Sm' apps/v4/.output/nitro.json`:

```
May 20 16:17:34 2026
```

Matches the expected mtime exactly — confirms the previous `apps/v4` build artefact is fresh and `git diff --name-only` (only the four `M`-status files above, none of which are `apps/v4` source) shows nothing that would invalidate it.

---

## Anomalies

1. **File count off-by-one in brief.** Task brief says "15 files" in `dist/`; on-disk reality is **14** (and dry-run confirms 14 dist files ship). All exports resolve, all sourcemaps are paired, declarations are complete — the package is structurally sound, so the brief number appears stale. Worth correcting in any handoff doc.
2. **`pnpm publish --dry-run` requires `--no-git-checks`** while the working tree is dirty from in-progress Phase 1/2/3 commits. Expected mid-refactor; no fix needed, but CI publish runs after these phases are committed will not need the flag.
