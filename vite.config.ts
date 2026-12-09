import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function offlinePrecache(): Plugin {
  return {
    name: 'pennywise-offline-precache',
    apply: 'build',
    async writeBundle(options, bundle) {
      const assets = Object.keys(bundle)
        .filter((file) => file.endsWith('.js') || file.endsWith('.css'))
        .map((file) => `/${file}`)
      const cacheVersion = createHash('sha256')
        .update(assets.join('\n'))
        .digest('hex')
        .slice(0, 10)
      const precacheUrls = [
        '/',
        '/manifest.webmanifest',
        '/favicon.svg',
        '/icons/pennywise-192.png',
        '/icons/pennywise-512.png',
        ...assets,
      ]
      const workerPath = resolve(options.dir ?? 'dist', 'sw.js')
      const worker = await readFile(workerPath, 'utf8')
      if (!worker.includes('const CACHE_NAME = "pennywise-shell-v1";')
        || !worker.includes('const PRECACHE_URLS = [];')) {
        throw new Error('The offline service worker is missing a build replacement marker.')
      }
      const output = worker
        .replace('const CACHE_NAME = "pennywise-shell-v1";', `const CACHE_NAME = "pennywise-shell-${cacheVersion}";`)
        .replace('const PRECACHE_URLS = [];', `const PRECACHE_URLS = ${JSON.stringify(precacheUrls)};`)

      await writeFile(workerPath, output)
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    offlinePrecache(),
  ],
})