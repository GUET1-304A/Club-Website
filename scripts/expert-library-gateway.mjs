import { createHash, timingSafeEqual } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer, request as proxyRequest } from 'node:http'
import { pathToFileURL } from 'node:url'

export function createExpertLibraryGateway(config) {
  const expertOrigin = 'https://experts.304aistudio.cn'
  const upstreamHost = `127.0.0.1:${config.upstreamPort}`
  const expected = Buffer.from(config.credentialHash, 'hex')
  if (!/^[a-f0-9]{64}$/.test(config.credentialHash) || !config.sessionFile
    || !Number.isInteger(config.upstreamPort) || config.upstreamPort < 1 || config.upstreamPort > 65535) {
    throw new Error('Invalid expert library gateway configuration')
  }

  return createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store')
    response.setHeader('X-Robots-Tag', 'noindex, nofollow')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    const send = (status, message) => {
      response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(message)
    }
    const read = request.method === 'GET' || request.method === 'HEAD'
    const origin = request.headers.origin
    if (request.headers.host !== 'experts.304aistudio.cn' || request.headers['x-forwarded-proto'] !== 'https'
      || ((origin || !read) && origin !== expertOrigin)) {
      return send(403, '访问来源无效。')
    }

    // The desktop session grants the owner role. Only a separately authenticated
    // owner can use it, and it must never be accepted from the browser.
    const basic = request.headers.authorization?.match(/^Basic ([A-Za-z0-9+/=]{1,256})$/i)?.[1]
    if (!basic || !timingSafeEqual(createHash('sha256').update(Buffer.from(basic, 'base64')).digest(), expected)) {
      response.setHeader('WWW-Authenticate', 'Basic realm="304 Expert Library", charset="UTF-8"')
      return send(401, '请输入广投专家库的专用访问账号。')
    }

    const rawPath = request.url?.split('?')[0]
    if (!rawPath?.startsWith('/') || rawPath.startsWith('//')) return send(400, '请求地址无效。')
    const path = new URL(rawPath, expertOrigin).pathname
    if (path !== rawPath || !(path === '/' || path === '/favicon.svg'
      || path.startsWith('/api/') || path.startsWith('/_next/') || path.startsWith('/pdf-assets/'))) {
      return send(404, '页面不存在。')
    }

    let session
    try {
      session = (await readFile(config.sessionFile, 'utf8')).match(/^EXPERT_DESKTOP_SESSION=([A-Za-z0-9_-]{32,})\r?$/m)?.[1]
    } catch (error) {
      if (error.code !== 'ENOENT') console.error('[expert-gateway] Cannot read the desktop session:', error.code)
    }
    const offline = () => send(503, '专家库尚未在台式机启动。请打开本机专家库后重试。')
    if (!session) return offline()

    const headers = { ...request.headers, host: upstreamHost, authorization: `Bearer ${session}` }
    delete headers.cookie
    delete headers.forwarded
    delete headers['proxy-authorization']
    for (const name of Object.keys(headers)) {
      if (name.startsWith('oai-authenticated-') || name.startsWith('x-forwarded-') || name === 'x-real-ip') delete headers[name]
    }
    if (origin) headers.origin = `http://${upstreamHost}`
    if (headers.referer) headers.referer = `http://${upstreamHost}/`
    const upstream = proxyRequest({
      hostname: '127.0.0.1', port: config.upstreamPort, method: request.method, path: request.url, headers,
    }, result => {
      const forwarded = { ...result.headers, 'cache-control': 'no-store' }
      delete forwarded['set-cookie']
      delete forwarded['access-control-allow-origin']
      response.writeHead(result.statusCode ?? 502, forwarded)
      result.pipe(response)
    })
    upstream.setTimeout(300000, () => upstream.destroy())
    upstream.on('error', () => { if (response.headersSent) response.destroy(); else offline() })
    response.on('close', () => upstream.destroy())
    request.pipe(upstream)
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = JSON.parse(await readFile(process.argv[2], 'utf8'))
  const gateway = createExpertLibraryGateway(config)
  gateway.listen(config.port, '127.0.0.1')
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { gateway.close(); gateway.closeAllConnections() })
}
