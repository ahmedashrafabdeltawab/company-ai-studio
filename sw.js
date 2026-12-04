// Company AI Studio - public demo.
// There is no server behind this page: this service worker answers the app's /api calls with responses
// recorded from a real local run on synthetic demo data (local LLM via Ollama). Nothing you type leaves your browser.
const VERSION = 'cas-demo-v1'
let DATA = null

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

function load() {
  if (!DATA) DATA = fetch(new URL('demo-data.json?v=' + VERSION, self.registration.scope)).then((r) => r.json())
  return DATA
}

const enc = new TextEncoder()
const words = (s) => new Set(String(s || '').toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [])
function overlap(a, b) { let n = 0; for (const w of a) if (b.has(w)) n++; return n }

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}
function b64(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u }

function replay(rec) {
  if (/ndjson/.test(rec.ct)) {
    const lines = rec.b.split('\n').filter((l) => l.trim())
    const stream = new ReadableStream({
      async start(ctrl) {
        for (const l of lines) {
          ctrl.enqueue(enc.encode(l + '\n'))
          await new Promise((r) => setTimeout(r, /"token"/.test(l) ? 18 : 60))
        }
        ctrl.close()
      },
    })
    return new Response(stream, { status: rec.s, headers: { 'Content-Type': rec.ct } })
  }
  const body = rec.bin ? b64(rec.b) : rec.b
  return new Response(body, { status: rec.s, headers: { 'Content-Type': rec.ct || 'application/json' } })
}

async function handle(req, apiPath, search) {
  const d = await load()
  const m = req.method
  const list = d[m + ' ' + apiPath] || []
  if (m === 'GET' || m === 'HEAD') {
    const exact = list.filter((r) => r.q === search)
    if (exact.length) return replay(exact[exact.length - 1])
    if (list.length) {
      // a search that was not recorded: answer with the recorded search closest to it
      const want = words(decodeURIComponent(search.replace(/\+/g, ' ')))
      let best = list[list.length - 1], score = 0
      for (const r of list) { const s = overlap(want, words(decodeURIComponent((r.q || '').replace(/\+/g, ' ')))); if (s > score) { score = s; best = r } }
      return replay(best)
    }
    return json({ detail: 'This view is not part of the recorded demo.' }, 404)
  }
  if (apiPath === 'auth/logout') return json({ ok: true })
  if (!list.length) {
    return json({ detail: 'Read-only demo: this action runs on the real on-premise install. The demo replays a recorded session.' }, 403)
  }
  if (list.length === 1) return replay(list[0])
  // several recordings for the same action (e.g. different chat questions): replay the one whose request is most similar
  let body = ''
  try { body = await req.clone().text() } catch (e) {}
  const want = words(body)
  let best = list[list.length - 1], score = -1
  for (const r of list) { const s = overlap(want, words(r.req)); if (s > score) { score = s; best = r } }
  return replay(best)
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  const scope = new URL(self.registration.scope)
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname + 'api/')) return
  const apiPath = url.pathname.slice(scope.pathname.length + 4)
  e.respondWith(handle(e.request, apiPath, url.search))
})
