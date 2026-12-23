import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import sharp from 'sharp'

// Only run against a standalone app backed by a disposable database.
assert.equal(process.env.SOTKON_DISPOSABLE_EDITORIAL_TEST, '1')
const base = new URL(process.argv[2] || 'http://127.0.0.1:3000')
assert.equal(base.hostname, '127.0.0.1')
const nonce = process.env.SOTKON_EDITORIAL_FIXTURE_ID || randomBytes(6).toString('hex')
assert.match(nonce, /^[a-z0-9-]+$/)
const slug = `editorial-test-${nonce}`
const articlePath = `/news/${slug}?lang=pt`
const titleA = `Published article A: ${nonce}`
const titleB = `Draft replacement B: ${nonce}`
const rich = (text) => ({
  root: { type: 'root', version: 1, direction: null, format: '', indent: 0,
    children: [{ type: 'paragraph', version: 1, direction: null, format: '', indent: 0,
      children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }] }],
  },
})
const typed = (data) => ({ body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } })
const request = (path, opts) => fetch(new URL(path, base), { redirect: 'manual', ...opts })
async function api(path, { method = 'GET', data, cookie, form } = {}) {
  const options = form ? { body: form } : data ? typed(data) : {}
  const response = await request(path, { ...options, method, headers: { ...options.headers, ...(cookie ? { Cookie: cookie } : {}) } })
  assert.ok(response.ok, `${method} ${path}: ${response.status} ${await response.clone().text()}`)
  return { data: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] }
}
async function html(path, cookie) {
  const response = await request(path, { headers: cookie ? { Cookie: cookie } : undefined })
  return { response, text: await response.text() }
}
async function image(color, label, cookie) {
  const png = await sharp({ create: { width: 950, height: 610, channels: 3, background: color } }).png().toBuffer()
  const form = new FormData()
  form.set('file', new Blob([png], { type: 'image/png' }), `${nonce}-${label}.png`)
  form.set('_payload', JSON.stringify({ alt: `Synthetic image ${label}` }))
  const { data: { doc } } = await api('/api/media?locale=pt', { method: 'POST', form, cookie })
  assert.ok(doc.url && doc.sizes.card.url)
  assert.equal(new URL(doc.url, base).origin, base.origin)
  return doc
}
async function visible(path, cookie) {
  const response = await request(path, { headers: cookie ? { Cookie: cookie } : undefined })
  assert.equal(response.status, 200, path)
  assert.match(response.headers.get('content-type'), /^image\//)
  assert.match(response.headers.get('cache-control'), /no-store/)
  return response
}

if (process.argv.includes('--after-restart')) {
  const result = await html(articlePath)
  assert.equal(result.response.status, 200)
  assert.ok(result.text.includes(titleB))
  await visible(`/api/media/file/${nonce}-b.png`)
  console.log('Published article and newly uploaded image persisted after restart.')
  process.exit(0)
}

const password = () => randomBytes(24).toString('hex')
const first = { name: 'Technical test admin', email: `admin-${nonce}@example.test`, password: password(), role: 'admin' }
await api('/api/users/first-register', { method: 'POST', data: first })
const { cookie: admin } = await api('/api/users/login', { method: 'POST', data: first })
assert.ok(admin)
const second = { name: 'Test editor', email: `editor-${nonce}@example.test`, password: password(), role: 'editor' }
await api('/api/users', { method: 'POST', data: second, cookie: admin })
const { cookie: editor, data: editorLogin } = await api('/api/users/login', { method: 'POST', data: second })
assert.ok(editor)
assert.equal(editorLogin.user.role, 'editor')

const a = await image('#ce3c73', 'a', editor)
const b = await image('#298462', 'b', editor)
const fields = { slug, title: titleA, summary: 'Synthetic editorial rehearsal', featuredImage: a.id, content: rich('Published synthetic body'), category: 'Tecnologia' }
const { data: { doc: news } } = await api('/api/news?locale=pt', { method: 'POST', data: { ...fields, _status: 'published' }, cookie: admin })
await api('/api/news?locale=pt', { method: 'POST', data: { ...fields, slug: `${slug}-shared`, title: 'Second article using A', _status: 'published' }, cookie: admin })
await api(`/api/news/${news.id}?locale=pt&draft=true`, {
  method: 'PATCH', data: { title: titleB, content: rich('Replacement synthetic body'), featuredImage: b.id, _status: 'draft' }, cookie: editor,
})
const publicArticle = await html(articlePath)
assert.equal(publicArticle.response.status, 200)
assert.ok(publicArticle.text.includes(`<title>${titleA}</title>`), 'Metadata renders without a social image')
assert.ok(publicArticle.text.includes(titleA) && !publicArticle.text.includes(titleB))
assert.ok(publicArticle.text.includes(a.filename) && !publicArticle.text.includes(b.filename))
const editorPreview = await html(`${articlePath}&preview=true`, editor)
assert.equal(editorPreview.response.status, 200)
assert.match(editorPreview.response.headers.get('cache-control'), /no-store/)
assert.ok(editorPreview.text.includes('Replacement synthetic body'))
assert.ok(editorPreview.text.includes(titleB) && editorPreview.text.includes(b.filename))
const noSession = await html(`${articlePath}&preview=true`)
assert.equal(noSession.response.status, 404)
assert.ok(!noSession.text.includes(titleB) && !noSession.text.includes(b.filename))
await visible(a.url)
await visible(a.sizes.card.url)
await visible(b.url, editor)
await visible(b.sizes.card.url, editor)
for (const path of [b.url, b.sizes.card.url, `/media/${b.filename}`, `/api/media/${b.id}`, `/_next/image?url=${encodeURIComponent(b.url)}&w=640&q=75`]) {
  const response = await request(path)
  assert.ok([400, 403, 404].includes(response.status), `${path}: ${response.status}`)
}
await api(`/api/news/${news.id}?locale=pt`, {
  method: 'PATCH', data: { title: titleB, content: rich('Replacement synthetic body'), featuredImage: b.id, _status: 'published' }, cookie: admin,
})
const released = await html(articlePath)
assert.ok(released.text.includes(titleB) && released.text.includes(b.filename))
const listing = await html('/news?lang=pt')
assert.ok(listing.text.includes(titleB) && listing.text.includes(b.sizes.card.filename))
await visible(b.url)
await visible(b.sizes.card.url)
await visible(a.url)
console.log(`Editorial test passed for fixture ${nonce}.`)
