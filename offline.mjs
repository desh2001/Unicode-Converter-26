
import { readdirSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
const files = ['/', '/index.html', ...readdirSync('dist/assets').map(name => '/assets/'+name)]
writeFileSync('dist/sw.js', `
const version = 'akshara-${randomUUID()}'
const files = ${JSON.stringify(files)}
self.addEventListener('install', event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(files))
))
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('akshara-') && k !== version).map(k => caches.delete(k))))
))
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== location.origin || !files.includes(url.pathname)) return
  event.respondWith(caches.open(version).then(cache => cache.match(url.pathname)).then(hit => hit || fetch(event.request)))
})
`)
