import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

/** Rend l'app installable et utilisable sans réseau : ajoute le manifeste, puis écrit sw.js avec la liste des fichiers. */
function horsLigne(): Plugin {
  let out = ''
  return {
    name: 'hors-ligne', apply: 'build',
    configResolved(c) { out = resolve(c.root, c.build.outDir) },
    transformIndexHtml: () => [
      { tag: 'link', attrs: { rel: 'manifest', href: './manifest.webmanifest' }, injectTo: 'head' },
      { tag: 'link', attrs: { rel: 'apple-touch-icon', href: './apple-touch-icon.png' }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'Résolutions' }, injectTo: 'head' },
    ],
    closeBundle() {
      const files = readdirSync(out, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(out.length + 1).replaceAll('\\', '/')).filter(f => f !== 'sw.js').sort()
      const model = readFileSync('scripts/sw.js', 'utf8'), hash = createHash('sha256').update(model)
      for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
      const list = files.map(f => (f === 'index.html' ? './' : './' + f))
      writeFileSync(join(out, 'sw.js'), model.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(list)))
    },
  }
}

// base relative : l'app fonctionne aussi dans un sous-dossier GitHub Pages.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'apercu' ? [viteSingleFile()] : [horsLigne()])],
}))
