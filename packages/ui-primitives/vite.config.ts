import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { globSync } from 'tinyglobby'
import { defineConfig } from 'vite'

const srcRoot = fileURLToPath(new URL('./src', import.meta.url))

// Self-discover entry points: barrel + lib/utils + every src/<component>/index.ts
const entries: Record<string, string> = Object.fromEntries(
  globSync(['index.ts', 'lib/utils.ts', '*/index.ts'], { cwd: srcRoot })
    .map(p => [p.replace(/\.ts$/, ''), `${srcRoot}/${p}`]),
)

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': srcRoot },
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: true,
    sourcemap: true,
    emptyOutDir: false,
    lib: {
      entry: entries,
      formats: ['es'],
    },
    rollupOptions: {
      // Externalise anything that isn't a relative or local-absolute path —
      // covers vue, reka-ui, class-variance-authority, clsx, tailwind-merge,
      // and any per-component external (e.g. @vueuse/core, @tanstack/vue-table).
      external: id =>
        !id.startsWith('.')
        && !id.startsWith('/')
        && !id.startsWith(srcRoot),
      output: {
        preserveModules: false,
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})
