# @webdevelop-pro/ui-primitives

Webdevelop.pro UI primitives — a published distribution of [shadcn-vue](https://shadcn-vue.com/) components customised for the webdevelop stack. Built from the canonical source in [`apps/v4/registry/new-york-v4/ui/`](../../apps/v4/registry/new-york-v4/ui/) of this fork.

> **Status:** Phase 3 pilot. Currently ships only `Button`. The remaining 27 primitives land in Phase 3.6 once the build/publish pipeline is verified.

## Install

This package is published to **GitHub Packages** under the `@webdevelop-pro` scope (not public npm). Consumers must add an `.npmrc` that points the scope at GitHub Packages and authenticates.

In the consuming repo's root `.npmrc`:

```ini
@webdevelop-pro:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

…and supply `GITHUB_TOKEN` (a PAT with `read:packages` scope, or the built-in `GITHUB_TOKEN` in CI) via env.

Then:

```bash
pnpm add @webdevelop-pro/ui-primitives
```

Peer dependency: `vue ^3.5`. Runtime deps (`reka-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`) are declared as regular dependencies — pnpm installs them automatically.

## Tailwind requirement

These components are styled with Tailwind v4 + shadcn design tokens. The consuming app must have Tailwind configured with the shadcn token theme. The Tailwind content scanner must include this package, e.g. in your app's `tailwind.config.*`:

```js
content: [
  // ...your sources
  './node_modules/@webdevelop-pro/ui-primitives/dist/**/*.{js,mjs}',
]
```

Or, with Tailwind v4 `@source` directives in CSS:

```css
@source "../../node_modules/@webdevelop-pro/ui-primitives/dist";
```

## Usage

```vue
<script setup lang="ts">
import { Button } from '@webdevelop-pro/ui-primitives/button';
// or barrel:
// import { Button } from '@webdevelop-pro/ui-primitives';
</script>

<template>
  <Button variant="default" size="lg">Click me</Button>
  <Button variant="outline">Outline</Button>
  <Button variant="ghost" as="a" href="/somewhere">Link-styled</Button>
</template>
```

Exports also include `buttonVariants` (the CVA factory) and `ButtonVariants` (the variant prop type) for composition.

```ts
import { buttonVariants, type ButtonVariants } from '@webdevelop-pro/ui-primitives/button';
```

The `cn` helper (clsx + tailwind-merge) is exported for class merging:

```ts
import { cn } from '@webdevelop-pro/ui-primitives/lib/utils';
```

## Subpath exports

| Specifier | What |
|---|---|
| `@webdevelop-pro/ui-primitives` | barrel (re-exports everything; not tree-shake-optimal) |
| `@webdevelop-pro/ui-primitives/button` | `Button`, `buttonVariants`, `ButtonVariants` |
| `@webdevelop-pro/ui-primitives/lib/utils` | `cn` |

Prefer the subpath form for best tree-shaking.

## Versioning & publishing

- Versioning: pinned starting at `0.0.1`; bump per change. Until `1.0.0`, treat every minor bump as potentially breaking.
- Publishing target: **GitHub Packages** (`https://npm.pkg.github.com`) under scope `@webdevelop-pro`.
- Publishing pipeline: [`.github/workflows/webdevelop-publish-primitives.yaml`](../../.github/workflows/webdevelop-publish-primitives.yaml). Triggered by:
  - **Tag push** matching `primitives-v*` (e.g. `git tag primitives-v0.0.1 && git push origin primitives-v0.0.1`). Note the dedicated `primitives-v*` namespace — upstream shadcn-vue uses `v*` for its CLI; ours doesn't collide.
  - **Manual** via Actions UI (`workflow_dispatch`) with optional `dry_run` input.
- Source-of-truth for component source: `apps/v4/registry/new-york-v4/ui/<component>/` in this repo. The `packages/ui-primitives/src/` tree is currently maintained as a **hand-copy** with `@/lib/utils` rewritten to a relative `../lib/utils`. Phase 3.6 will introduce a sync script (`pnpm sync:registry`) to automate this.

## Development

```bash
# From the fork root:
pnpm --filter @webdevelop-pro/ui-primitives type-check  # vue-tsc, no emit
pnpm --filter @webdevelop-pro/ui-primitives build       # produces dist/
pnpm --filter @webdevelop-pro/ui-primitives clean       # remove dist
```

The build is a two-step:
1. `vue-tsc --emitDeclarationOnly` → `dist/**/*.d.ts`
2. `vite build` (library mode, ESM only) → `dist/**/*.js` + sourcemaps

Externalised at build time so consumers' bundlers manage them: `vue`, `reka-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`.
