// Run after adding a product or setting siteUrl: node build.mjs
// Makes p/<id>.html so links shared in WhatsApp and Instagram show the right photo and name.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import vm from 'node:vm'
const at = f => new URL(f, import.meta.url)
const read = f => readFileSync(at(f), 'utf8')
const { SHOP, PRODUCTS, visibleProducts, label } = vm.runInNewContext(read('shop.js') + read('order.js') + ';({SHOP,PRODUCTS,visibleProducts,label})')
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';')
const site = SHOP.siteUrl.replace(/\/+$/, '')
const tags = (title, text, image, path) => `<title>${esc(title)}</title>
<meta name="description" content="${esc(text)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Offday">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(text)}">
<meta name="twitter:card" content="summary_large_image">` + (site ? `
<meta property="og:image" content="${esc(site + '/' + image)}">
<meta property="og:url" content="${esc(site + '/' + path)}">` : '')

const live = visibleProducts(PRODUCTS)
if (!live.length) throw new Error('No visible products: each needs show: true and at least one photo')
mkdirSync(at('p/'), { recursive: true })
// Links shared before a rename keep working.
const RENAMED = { 'fur-coat-red': 'fur-collar-knit-red', 'fur-coat-black': 'fur-collar-knit-black', 'fur-coat-grey': 'fur-collar-knit-grey', 'long-coat-brown': 'fur-coat-brown' }
// Hidden products get no page. A page made earlier stays, and the shop opens normally from it.
const pages = live.flatMap(p => [p.id, ...Object.keys(RENAMED).filter(old => RENAMED[old] === p.id)].map(file => [file, p]))
for (const [file, p] of pages) writeFileSync(at(`p/${file}.html`), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${tags(label(p) + ' | Offday', p.text || 'Delivery across Nepal.', p.photos[0], `p/${p.id}.html`)}
<script>location.replace('../index.html?p=${p.id}')</script>
<h1>${esc(label(p))}</h1><p>${esc(p.text)}</p><img src="../${esc(p.photos[0])}" alt="${esc(label(p))}" width="320"><p><a href="../index.html?p=${p.id}">Open in the Offday shop</a></p></html>
`)
const html = read('index.html'), marked = /<!--tags-->[\s\S]*?<!--\/tags-->/
if (!marked.test(html)) throw new Error('index.html lost its <!--tags--> markers')
// Each release gets a new address for its files, so phones never mix an old copy with a new one.
const version = f => createHash('sha1').update(read(f).replace(/\r/g, '')).digest('hex').slice(0, 8)
const fresh = page => page.replace(/(src|href)="(style\.css|shop\.js|order\.js|app\.js|prices\.js)(\?v=\w+)?"/g, (_, a, f) => `${a}="${f}?v=${version(f)}"`)
writeFileSync(at('prices.html'), fresh(read('prices.html')))
writeFileSync(at('index.html'), fresh(html).replace(marked, () => `<!--tags-->\n${tags('Offday | Winter Edit', 'Soft knits and warm layers. Delivery across Nepal.', live[0].photos[0], '')}\n<!--/tags-->`))

const missing = Object.keys(SHOP).filter(k => !SHOP[k])
for (const p of live) { const m = ['price', 'sizes'].filter(k => !p[k]); if (m.length) missing.push(`${label(p)}: ${m.join(', ')}`) }
console.log(`Made ${live.length} product pages.`)
if (missing.length) console.log('Still empty in shop.js:\n- ' + missing.join('\n- '))
