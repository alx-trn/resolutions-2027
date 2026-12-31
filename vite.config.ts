import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// base relative : l'app fonctionne aussi dans un sous-dossier GitHub Pages.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'apercu' ? [viteSingleFile()] : [])],
}))
