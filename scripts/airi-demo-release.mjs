import { createHash } from 'node:crypto'
import { access, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const client = await readFile(new URL('./airi-demo-update.js', import.meta.url))
const digest = (data, algorithm = 'sha256') => createHash(algorithm).update(data).digest('hex')
const clientPath = '/__demo/update.js'
// This authenticated, live demo uses network navigation. Replace older Workbox
// workers on this origin without clearing the visitor's AIRI data.
const worker = `self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
`

export function createAiriDemoRelease(directory) {
  if (!directory) return null

  async function current() {
    try {
      const [index, manifest] = await Promise.all([
        readFile(join(directory, 'index.html')),
        readFile(join(directory, 'sw.js')),
      ])
      const html = index.toString('utf8')
      const revision = manifest.toString('utf8').match(/url:"(?:\.\/|index\.html)",revision:"([a-f0-9]{32})"/)?.[1]
      // Workbox generates this revision after Vite writes the build. It prevents
      // announcing a new index while the output directory is being rebuilt.
      if (revision !== digest(index, 'md5') || !html.includes('<title>AIRI</title>')) return null
      const assets = [...html.matchAll(/(?:src|href)="\/(assets\/[\w./-]+\.(?:js|css))"/g)]
      if (!assets.some(([, asset]) => /\/index-[\w-]+\.js$/.test(asset))) return null
      await Promise.all(assets.map(([, asset]) => access(join(directory, asset))))
      const version = createHash('sha256').update(index).update(manifest).update(client).digest('hex')
      return { html, version }
    } catch {
      return null
    }
  }

  function render({ html, version }) {
    const script = `<script src="${clientPath}?v=${version}" data-airi-version="${version}"></script>`
    return html.replace(/<head(?:\s[^>]*)?>/i, head => head + script)
  }

  return { current, render, client, clientPath, worker }
}
