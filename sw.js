// The build supplies a list of filenames and their integrity values.
const files = [
  [
    "index.html",
    "sha256-N9C11dg8Gu5gIJjtzGh9ZgZPExyR+5qYx0zyrvK3caQ="
  ],
  [
    "spiel.js",
    "sha256-t7Z0x4miqOyyFhN7jJvmDwUR6r/3MYfTEz6va1Xmkus="
  ],
  [
    "manifest.webmanifest",
    "sha256-MVZhxwL/+elUTGe5Abt5JGANJEytNmhrX5RXGpzVa18="
  ],
  [
    "icon-192.png",
    "sha256-hRziyNzx3pdIdN1VnMOUjeDdxBjpliMCTN3ff5q1zu8="
  ],
  [
    "icon-512.png",
    "sha256-mhZ/yHgJiofsoMOko46ZsT9EnwXlg2nFCDT0/KakgRg="
  ],
  [
    "maskable-512.png",
    "sha256-CN58kW3WF9YwFLdBk1OZ6YNNrXL04yZaCMDFyHVDqJQ="
  ]
]
const root = new URL(self.registration.scope)
const cacheName = 'fantasiegarage:' + root.pathname
const assets = new Map(files.map(([name, hash]) => [new URL(name, root).href, hash]))
const start = new URL('index.html', root).href

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // A single atomic batch retains the last playable copy if a deployment is incomplete.
    const cache = await caches.open(cacheName)
    await cache.addAll(Array.from(assets, ([url, integrity]) =>
      new Request(url, {cache: 'reload', credentials: 'omit', integrity})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== root.origin) return
  // The QR link, shortcut, installed app and website all launch the same game.
  url.search = ''
  url.hash = ''
  const key = url.href === root.href ? start : url.href
  if (!assets.has(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const saved = await cache.match(key)
    return saved || fetch(request)
  })())
})
