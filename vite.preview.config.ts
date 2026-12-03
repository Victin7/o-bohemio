// Só para gerar uma prévia em arquivo único (npx vite build -c vite.preview.config.ts)
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({ plugins: [viteSingleFile()], build: { outDir: 'dist-preview', assetsInlineLimit: 100000000 } })
