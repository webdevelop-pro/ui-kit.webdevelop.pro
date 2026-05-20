# Phase 3.6 Verification — Sync Script + 59/60 shadcn-vue Primitives

## Verdict: **PASS**

## Summary

Phase 3.6 is verified end-to-end. The `sync-from-registry.ts` script re-runs cleanly and is byte-deterministic (re-running produces identical content — confirmed via SHA-256 of the entire `src/` tree before vs. after). `pnpm type-check` and `pnpm build` both exit 0; the resulting `dist/` contains exactly 111 `.js` files paired with 111 `.js.map`s and 391 `.d.ts` files paired with 391 `.d.ts.map`s (total 4.5 MB). All 61 entries in `package.json#exports` (`.`, `./lib/utils`, and 59 components) resolve to real files on disk; `./carousel` is correctly absent. ESM runtime smoke tests for `Button`, `Badge`, and `cn` all succeed. Externalisation is correct — no upstream packages are inlined; chunks reference `vue`, `reka-ui`, `@vueuse/core`, `lucide-vue-next`, `class-variance-authority` as bare specifiers. `pnpm pack` produces a 195.7 kB / 1.5 MB unpacked tarball with 1007 files, no `src/`/`scripts/`/`node_modules/`/`vite.config.ts`/`tsconfig*` leakage, and no carousel entries. The only known limitation is the documented carousel exclusion (TS2742 from embla-carousel-vue's pnpm-store-rooted return type) — explicitly tracked in the `SKIP_COMPONENTS` map with full context.

---

## A) Sync script behavior

### A.1 Re-run output (exit 0, 60 dirs / 1 skip / 59 written)  ✓
```
[sync] Found 60 component dirs in apps/v4/registry/new-york-v4/ui
[sync] Skipping 1 component(s) per SKIP_COMPONENTS:
         - carousel: TS2742: embla-carousel-vue's useEmblaCarousel return type references embla-carousel through pnpm's isolated store path, making the inferred .d.ts non-portable. ...
[sync] Wrote 59 components to packages/ui-primitives/src/<name>/
[sync] Regenerated src/index.ts barrel and package.json#exports
[sync] External dependencies referenced:
         - @internationalized/date
         - @tanstack/vue-table
         - @unovis/vue
         - @vueuse/core
         - class-variance-authority
         - clsx
         - lucide-vue-next
         - reka-ui
         - tailwind-merge
         - vaul-vue
         - vee-validate
         - vue
         - vue-input-otp
         - vue-sonner
EXIT_CODE=0
```
14 external deps listed (matches expectation). Full log: `/tmp/p36-sync.log`.

### A.2 src/ tree shape  ✓
```
find packages/ui-primitives/src -maxdepth 1 -mindepth 1 -type d | wc -l
60                                          # lib + 59 components

ls packages/ui-primitives/src/carousel
ls: packages/ui-primitives/src/carousel: No such file or directory   # gone, as expected
```

### A.3 No residual `@/` imports  ✓
```
grep -rEn "from ['\"]@/" packages/ui-primitives/src/
GREP_EXIT=1                                  # zero matches
```

### A.4 Sampled rewrites  ✓

`src/pagination/PaginationNext.vue`:
```
import type { ButtonVariants } from "../button"
import { cn } from "../lib/utils"
import { buttonVariants } from "../button"
```

`src/sidebar/SidebarTrigger.vue`:
```
import { cn } from "../lib/utils"
import { Button } from "../button"
import { useSidebar } from "./utils"
```

`src/dialog/DialogContent.vue`:
```
import { cn } from "../lib/utils"
import DialogOverlay from "./DialogOverlay.vue"
```

All three confirm correct rewrites: `@/lib/utils` → `../lib/utils`, `@/registry/new-york-v4/ui/<x>` → `../<x>`, sibling files use relative `./`.

---

## B) Build correctness

### B.1 `type-check` (exit 0, no missing-module warnings)  ✓
```
> vue-tsc -p tsconfig.json --noEmit
TC_EXIT=0
```
No output beyond the command echo — clean.

### B.2 `build` (exit 0)  ✓
```
> pnpm clean && vue-tsc -p tsconfig.build.json && vite build
...
dist/sidebar/index.js                                                                29.77 kB │ gzip: 5.20 kB │ map: 40.24 kB
✓ built in 1.10s
BUILD_EXIT=0
```
Wall-clock total: ~6.0 s (most of it `vue-tsc` declaration emit + `pnpm` overhead); Vite itself: 1.10 s. Last 10 lines from log show successful chunk emission up to `dist/sidebar/index.js` (the largest at 29.77 kB).

### B.3 Artifact counts (.js↔.js.map and .d.ts↔.d.ts.map pairing)  ✓
```
JS_COUNT=111
JS_MAP_COUNT=111
DTS_COUNT=391
DTS_MAP_COUNT=391
```
Every `.js` has a matching `.js.map`; every `.d.ts` has a matching `.d.ts.map`.

### B.4 dist size  ✓
```
du -sh packages/ui-primitives/dist
4.5M    dist
```

---

## C) Exports map ↔ dist alignment

### C.1 Every export resolves  ✓
```
TOTAL_KEYS=61
HAS_CAROUSEL=false
MISSING_COUNT=0
```
Iterated all 61 entries in `package.json#exports`, resolved both `types` and `import` conditions against the filesystem. Zero misses.

### C.2 `./carousel` absent  ✓ (see C.1, `HAS_CAROUSEL=false`)

---

## D) ESM runtime sanity

### D.1 Button import  ✓
```
$ node --input-type=module -e "import {Button} from './packages/ui-primitives/dist/button/index.js'; console.log('Button:',typeof Button)"
Button: object
ESM_BUTTON_EXIT=0
```

### D.2 Badge import  ✓
```
$ node --input-type=module -e "import {Badge} from './packages/ui-primitives/dist/badge/index.js'; console.log('Badge:',typeof Badge)"
Badge: object
ESM_BADGE_EXIT=0
```

### D.3 `cn` utility  ✓
```
$ node --input-type=module -e "import {cn} from './packages/ui-primitives/dist/lib/utils.js'; console.log(cn('a','b'))"
a b
ESM_CN_EXIT=0
```

All three outputs match expectations verbatim.

---

## E) Externals — peerDeps not bundled

### E.1 Imports in 3 random dist files  ✓

`dist/button/index.js`:
```
import { cva } from 'class-variance-authority';
import { defineComponent, createBlock, openBlock, unref, normalizeClass, withCtx, renderSlot } from 'vue';
import { Primitive } from 'reka-ui';
import { cn } from '../lib/utils.js';
```

`dist/dialog/index.js` (re-export shim, top-level imports are inside chunks; chunk `DialogTitle.vue_..._lang-cpcvnrZN.js` shows):
```
import { defineComponent, createBlock, ... } from 'vue';
import { useForwardPropsEmits, DialogRoot, DialogOverlay, ... } from 'reka-ui';
import { reactiveOmit } from '@vueuse/core';
import { X } from 'lucide-vue-next';
import { cn } from '../lib/utils.js';
```

`dist/select/index.js` (re-export shim; chunk `SelectValue.vue_..._lang-jbQfkVlI.js`):
```
import { defineComponent, ... } from 'vue';
import { useForwardPropsEmits, SelectRoot, SelectPortal, ... } from 'reka-ui';
import { reactiveOmit } from '@vueuse/core';
import { cn } from '../lib/utils.js';
import { Check, ChevronDown, ChevronUp } from 'lucide-vue-next';
```

Every import is either a bare package name or a relative `../` chunk path. No `node_modules/...` paths leaked into `dist/`:
```
grep -rl "node_modules" dist/  →  (no matches)
```

### E.2 Bundle size sanity  ✓
`dist` is 4.5 MB total — squarely in the 4-5 MB expected band. No accidental peerDep inlining.

---

## F) Publish dry-run

### F.1 / F.2 Headline stats  ✓
From `/tmp/p36-dryrun.log` (exit 0):
```
npm notice package size: 195.7 kB
npm notice unpacked size: 1.5 MB
npm notice total files: 1007
npm notice Publishing to https://npm.pkg.github.com with tag latest and public access (dry-run)
+ @webdevelop-pro/ui-primitives@0.0.1
```

### F.3 Tarball inspection (re-packed locally via `pnpm pack` since `--dry-run` does not materialise a tgz)  ✓
```
$ ls -la /tmp/webdevelop-pro-ui-primitives-0.0.1.tgz
-rw-r--r--  1 vladsmac  wheel  195736 ...

$ tar -tzf /tmp/webdevelop-pro-ui-primitives-0.0.1.tgz | wc -l
1007                                          # matches dry-run

$ tar -tzf $TGZ | grep -cE '\.d\.ts$'
391                                           # matches dist count

$ tar -tzf $TGZ | grep -i carousel
(no output, exit 1)                            # carousel correctly excluded

$ tar -tzf $TGZ | grep -E '(^package/src/|^package/scripts/|^package/node_modules/|vite\.config|tsconfig)'
(no output, exit 1)                            # no source/config leakage
```

Sample `.d.ts` entries from the tarball:
```
package/dist/accordion/Accordion.vue.d.ts
package/dist/accordion/AccordionContent.vue.d.ts
package/dist/accordion/AccordionItem.vue.d.ts
package/dist/accordion/AccordionTrigger.vue.d.ts
package/dist/alert/Alert.vue.d.ts
```

### F.4 Forbidden paths  ✓ (see grep above — empty)

---

## G) Sync script idempotency

Stronger than `git status` — direct content hash before and after a fresh re-run:
```
$ find src -type f | sort | xargs shasum -a 256 | shasum -a 256
5d323e81046da2733e8e1d413fff49371b15720fe2d932f50ffb08f6773421be  -
$ pnpm sync     # complete re-execution
$ find src -type f | sort | xargs shasum -a 256 | shasum -a 256
5d323e81046da2733e8e1d413fff49371b15720fe2d932f50ffb08f6773421be  -
```
Hashes identical → sync is deterministic and idempotent.

`git status -s packages/ui-primitives/src` returns the single entry `?? packages/ui-primitives/src/` (the entire `packages/ui-primitives/` tree is untracked feature work) — this is expected and not a regression.

---

## H) No regression elsewhere

### H.1 Working tree scope  ✓
```
## feat/webdevelop...origin/feat/webdevelop
 M .github/workflows/publish.yaml          # Phase 1/2 (pre-existing)
 M .github/workflows/release.yaml          # Phase 1/2 (pre-existing)
 M package.json                            # pre-existing
 M pnpm-lock.yaml                          # pre-existing
?? .github/workflows/webdevelop-publish-primitives.yaml
?? .npmrc
?? PHASE_1_VERIFICATION.md
?? PHASE_2_VERIFICATION.md
?? PHASE_3_5_VERIFICATION.md
?? PHASE_3_VERIFICATION.md
?? README.WEBDEVELOP.md
?? packages/ui-primitives/
```
Nothing under `apps/v4/`, `packages/cli/`, `packages/module/`, or other upstream paths is modified. `git diff --stat HEAD apps/v4/ packages/cli/ packages/module/` is empty.

### H.2 apps/v4 nitro artifact untouched  ✓
```
$ stat -f '%Sm %N' apps/v4/.output/nitro.json
May 20 16:17:34 2026 apps/v4/.output/nitro.json
```
mtime is from the earlier Phase 1/3.4 build — not regenerated by Phase 3.6 work.

---

## I) SKIP_COMPONENTS documentation sanity  ✓

From `packages/ui-primitives/scripts/sync-from-registry.ts:31-33`:
```ts
const SKIP_COMPONENTS: Record<string, string> = {
  carousel: 'TS2742: embla-carousel-vue\'s useEmblaCarousel return type references embla-carousel through pnpm\'s isolated store path, making the inferred .d.ts non-portable. Will re-include once we patch the source with explicit type annotations or upstream fixes the inference. See PHASE_3_6_VERIFICATION.md.',
};
```
Mentions TS2742, embla-carousel-vue, the pnpm isolated store path, and a forward-looking remediation plan. Reason is substantive, not stub text.

---

## Anomalies / minor notes

- **peerDeps count is 16, not 15.** `package.json#peerDependencies` has 16 keys (the extra one is `embla-carousel` itself, alongside `embla-carousel-vue`); 9 are marked `optional: true` in `peerDependenciesMeta` (not 8). The wording in the brief said "15 / 8 optional" — actual is "16 / 9". This is consistent with the carousel-related belt-and-suspenders move (`embla-carousel` declared as a direct/peer dep alongside `embla-carousel-vue`) and is not a defect; downstream consumers that want carousel later won't need to add embla manually. Documenting in case future maintainers cross-reference the original brief.
- `pnpm publish --dry-run` does not write a tarball to disk; the stale `/tmp/webdevelop-pro-ui-primitives-0.0.1.tgz` from a previous phase had only 17 entries. I ran `pnpm pack --pack-destination /tmp` to produce a current 1007-file tarball matching the dry-run's reported counts. Both runs report the same `package size: 195.7 kB` / `unpacked size: 1.5 MB` / `total files: 1007`.
- The `.npmrc` `public-hoist-pattern[]=embla-carousel` triggers an `npm warn Unknown project config "public-hoist-pattern"` line during `pnpm publish --dry-run` (pnpm config keys leaking into npm). Cosmetic; not a publish blocker. Same warning appears for `package-manager-strict`.

## Known limitations

- **`carousel` primitive is intentionally not synced or published.** Root cause: `embla-carousel-vue`'s `useEmblaCarousel` return type pulls a type symbol from `embla-carousel` through pnpm's `.pnpm/<hash>/node_modules/embla-carousel/...` isolated-store path. `vue-tsc`'s declaration emitter inlines that absolute path into the generated `.d.ts`, tripping TS2742 ("inferred type cannot be named without a reference to ..."). Mitigations attempted in 3.6 (adding `embla-carousel` as a direct dep and `public-hoist-pattern[]=embla-carousel` in `.npmrc`) did not change resolution. Path forward: patch `Carousel.vue` to add an explicit return-type annotation on the composable wrapper, or wait for upstream `embla-carousel-vue` to ship pre-built `.d.ts` files. Tracked in `SKIP_COMPONENTS` with full justification.
