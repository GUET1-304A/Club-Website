import assert from 'node:assert/strict'
import { createHash, randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, rmdir, unlink, writeFile } from 'node:fs/promises'
import { createServer, request } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createExpertLibraryGateway } from '../expert-library-gateway.mjs'

test('the expert relay denies anonymous readers and maps only the authenticated owner to the local session', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'expert-gateway-'))
  const sessionFile = join(directory, 'session.vars')
  const credentials = Buffer.from(`owner:${randomBytes(32).toString('base64url')}`)
  const credentialHash = createHash('sha256').update(credentials).digest('hex')
  const desktopSession = randomBytes(36).toString('base64url')
  await writeFile(sessionFile, `EXPERT_DESKTOP_SESSION=${desktopSession}\n`)

  let received
  const upstream = createServer((req, res) => {
    received = req.headers
    res.setHeader('Set-Cookie', 'desktop_session=private')
    req.resume()
    res.end('test response')
  })
  upstream.listen(0, '127.0.0.1')
  await once(upstream, 'listening')
  const gateway = createExpertLibraryGateway({ upstreamPort: upstream.address().port, credentialHash, sessionFile })
  gateway.listen(0, '127.0.0.1')
  await once(gateway, 'listening')
  t.after(async () => {
    gateway.close()
    upstream.close()
    gateway.closeAllConnections()
    upstream.closeAllConnections()
    await rmdir(directory)
  })
  const hostname = 'experts.304aistudio.cn'
  const call = (path, headers = {}, method = 'GET') => new Promise((resolve, reject) => {
    const req = request(`http://127.0.0.1:${gateway.address().port}${path}`, {
      method, headers: { host: hostname, 'x-forwarded-proto': 'https', ...headers },
    }, res => {
      res.resume()
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers }))
    })
    req.on('error', reject)
    req.end()
  })
  const access = { authorization: `Basic ${credentials.toString('base64')}` }
  try {
    assert.equal((await call('/api/data/bootstrap')).status, 401)
    assert.equal((await call('/_next/static/component.js')).status, 401)
    assert.equal((await call('/', { authorization: `Bearer ${desktopSession}` })).status, 401)
    assert.equal((await call('/_desktop/open', access)).status, 404)
    assert.equal((await call('/api/search', { ...access, origin: 'https://304aistudio.cn' }, 'POST')).status, 403)
    assert.equal(received, undefined)

    const result = await call('/api/search', { ...access, origin: `https://${hostname}`,
      cookie: 'expert_desktop_session=client', 'oai-authenticated-user-id': 'client' }, 'POST')
    assert.equal(result.status, 200)
    assert.equal(result.headers['set-cookie'], undefined)
    assert.equal(result.headers['cache-control'], 'no-store')
    assert.equal(received.authorization, `Bearer ${desktopSession}`)
    assert.equal(received.cookie, undefined)
    assert.equal(received['oai-authenticated-user-id'], undefined)
    assert.equal(received.origin, `http://127.0.0.1:${upstream.address().port}`)
  } finally {
    await unlink(sessionFile)
  }
  assert.equal((await call('/', access)).status, 503)
})
