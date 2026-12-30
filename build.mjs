// Build the static pages with Node.js. No packages or server are required.
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { layout } from './src/layout.mjs'
import { icon } from './src/icons.mjs'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const { address } = JSON.parse(readFileSync('site.json', 'utf8'))
const site = new URL(address.endsWith('/') ? address : address + '/')
if (site.protocol !== 'https:' || site.search || site.hash || site.username || site.password) {
  throw new Error('Use the public HTTPS address of the site in site.json')
}
const preview = process.argv.includes('--preview')
const out = preview ? '.preview' : 'docs'
mkdirSync(out, { recursive: true })
if (preview) cpSync('docs/assets', out + '/assets', { recursive: true })

const pages = [
  ['home', 'World Cyberchondria Day', '31 December every year. Write down one health worry and take it to a doctor or health worker in the first week of January.'],
  ['note', 'My note for the doctor', 'Write one health worry and one question for a doctor or health worker. Your answers stay on this device.'],
  ['class', 'Pause, Check, Ask', 'A five-minute, teacher-led class activity. Use one shared example and keep students’ health worries private.'],
  ['privacy', 'Privacy', 'How this site keeps your notes on your device.']
].map(([key, title, description]) => ({
  key, title, description, path: key === 'home' ? '' : key + '/'
}))

const manifest = []
for (const page of pages) {
  const root = page.path ? '../' : './'
  const has = ext => existsSync('docs/assets/' + page.key + '.' + ext)
  const content = readFileSync(`src/${page.key}.html`, 'utf8')
  const html = layout({ page, pages, root, site, content, preview, has })
    .replaceAll(/{{icon:(\w+)}}/g, (_, name) => icon(name))
    .replaceAll('{{address}}', site.href)
    .replaceAll('{{displayAddress}}', site.host + site.pathname.replace(/\/$/, ''))
    .replaceAll('{{root}}', root)
    .replace(/[ \t]+$/gm, '')
  if (html.includes('{{')) throw new Error('Unresolved field on ' + page.key)
  mkdirSync(out + '/' + page.path, { recursive: true })
  writeFileSync(out + '/' + page.path + 'index.html', html)
  manifest.push(page.path)
}
writeFileSync(out + '/.nojekyll', '')
writeFileSync(out + '/robots.txt', preview ? 'User-agent: *\nDisallow: /\n' :
  `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`)
writeFileSync(out + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(page => '  <url><loc>' + site + page.path + '</loc></url>').join('\n')}
</urlset>
`)

// The worker only saves these public files. User-entered text is never a URL.
for (const file of readdirSync(out + '/assets', { recursive: true })) {
  if (/\.(svg|woff2|css|js|webp)$/.test(file)) manifest.push('assets/' + file)
}
const version = createHash('sha256')
const worker = readFileSync('src/offline.js', 'utf8')
version.update(worker)
for (const path of manifest.sort()) {
  version.update(path)
  version.update(readFileSync(out + '/' + path + (path.startsWith('assets/') ? '' : 'index.html')))
}
writeFileSync(out + '/sw.js', worker.replace('/* version */', JSON.stringify(version.digest('hex').slice(0, 16)))
  .replace('/* files */', JSON.stringify(manifest, null, 2)))
console.log(`Built ${pages.length} pages in ${out}/ for ${site}`)
