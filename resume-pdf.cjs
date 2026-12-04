// One-off: regenerate public/resume.pdf from dist/resume.html (headless Chrome, A4).
// Serves dist over localhost so base:'/' asset URLs resolve; waits for the
// [data-reveal] IntersectionObserver so nothing prints at opacity:0.
// CJS because the global playwright package lives under the npm global root.
const http = require('node:http')
const { readFile } = require('node:fs/promises')
const { join, extname } = require('node:path')
const { chromium } = require('C:/Users/HP/AppData/Roaming/npm/node_modules/@playwright/cli/node_modules/playwright-core')

const dist = join(process.cwd(), 'dist')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml' }
const srv = http.createServer(async (req, res) => {
  let p = req.url.split('?')[0]
  if (p === '/') p = '/index.html'
  try {
    const body = await readFile(join(dist, p))
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404); res.end('nf')
  }
}).listen(4599)

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage()
  await page.goto('http://localhost:4599/resume.html', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1200)
  await page.pdf({ path: 'public/resume.pdf', format: 'A4', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } })
  await browser.close()
  srv.close()
  console.log('wrote public/resume.pdf')
})().catch(e => { console.error(e); process.exit(1) })
