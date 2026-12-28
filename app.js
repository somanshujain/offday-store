const products = visibleProducts(PRODUCTS)
const byId = id => products.find(p => p.id === id)
const el = id => document.getElementById(id)
const stage = el('stage'), panel = el('panel'), rail = el('rail')
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
const thumb = src => `src="${esc(smallOf(src))}" data-full="${esc(src)}"`
// No light copy yet? Show the full picture instead.
document.addEventListener('error', e => { const full = e.target.dataset?.full; if (full) { delete e.target.dataset.full; e.target.src = full } }, true)
const coloursOf = p => p.group ? products.filter(x => x.group === p.group) : [p]
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const isPhone = () => matchMedia('(max-width:760px)').matches
const LOGO = '<button class="home" aria-label="OFFDAY home" onclick="goHome()"><strong>OFFDAY<sup>®</sup></strong></button>'

function load(key) { try { return JSON.parse(localStorage[key] || '[]') } catch { return [] } }
let bag = cleanBag(load('offdayBag'), products)
let saved = [].concat(load('offdaySaved')).filter(byId)
let start = 0, area = ''

const bagCount = () => bag.reduce((sum, t) => sum + t.qty, 0)
function sync() {
  try { localStorage.offdayBag = JSON.stringify(bag); localStorage.offdaySaved = JSON.stringify(saved) } catch { /* private mode: the bag lasts for this visit */ }
  el('likes').textContent = saved.length
  el('count').textContent = bagCount()
}

/* Sending: copy the message, then let the link open the chat */
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* some in-app browsers block it: try the old way */ }
  const box = document.createElement('textarea')
  box.value = text; box.readOnly = true; box.style.cssText = 'position:fixed;opacity:0'
  ;(document.querySelector('dialog[open]') || document.body).append(box); box.select()
  try { return document.execCommand('copy') } catch { return false } finally { box.remove() }
}
// WhatsApp fills the message in by itself. Instagram can't, so that button opens the send steps.
const sendButton = (text, name, cls = '') => `<button class="${cls}" data-send="${esc(text)}">${name}</button>`
function chatLink(text, name, cls = '') {
  return SHOP.whatsapp ? `<a class="${cls}" target="_blank" rel="noopener" href="${esc(whatsappLink(SHOP.whatsapp, text))}">${name}</a>` : sendButton(text, name, cls)
}
const chatButtons = text => (SHOP.whatsapp ? chatLink(text, 'Send on WhatsApp', 'cta') : '') + sendButton(text, 'Send on Instagram', SHOP.whatsapp ? 'cta plain' : 'cta')
const say = text => { const sent = panel.querySelector('#sent'); if (sent) sent.textContent = text }

const sheet = el('send'), letter = el('letter')
let sending = false // true while the send steps have their own Back step
async function copyLetter() {
  const copied = await copy(letter.value)
  el('copied').textContent = copied ? '✓ Message copied' : 'Your phone blocked copying. Press and hold the message, then tap Copy.'
  el('copied').classList.toggle('failed', !copied)
  if (!copied) { letter.focus(); letter.setSelectionRange(0, letter.value.length) }
}
function openSend(text) {
  letter.value = text; el('copied').textContent = ''
  try { history.pushState({ shop: true }, ''); sending = true } catch { /* opened as a file */ }
  sheet.showModal()
  copyLetter()
}
el('copy').onclick = copyLetter
sheet.onclick = e => { if (e.target === sheet) sheet.close() }
sheet.onclose = () => { if (sending) history.back() }
document.addEventListener('click', e => { const button = e.target.closest('[data-send]'); if (button) openSend(button.dataset.send) })
const ICONS = {
  back: 'M15 5l-7 7 7 7', share: 'M12 15V4M8 7.5L12 3.5l4 4M7 11H5.5v9h13v-9H17',
  bag: 'M5 8h14v12H5zM9 8V7a3 3 0 0 1 6 0v1', heart: 'M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20z',
  truck: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 18.5a1.5 1.5 0 1 0 0-.1M17 18.5a1.5 1.5 0 1 0 0-.1' }
const icon = name => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`
const sizeButtons = (p, picked) => sizesFor(p).map(s => {
  const note = stockText(p, s)
  return `<button data-size="${esc(s)}" ${leftOf(p, s) > 0 ? '' : 'disabled'} class="${s === picked ? 'selected' : ''}" aria-pressed="${s === picked}">${esc(s)}${note ? `<em>${note}</em>` : ''}</button>`
}).join('')

/* The phone's Back button closes what is open instead of leaving the shop */
let ready = false, goingBack = false
function enter() {
  if (!ready || history.state?.shop) return
  try { history.pushState({ shop: true }, '') } catch { /* opened as a file */ }
}
function leave() {
  if (panel.open || stage.open || goingBack) return
  if (history.state?.shop) { goingBack = true; history.back() } else setUrl('')
}
addEventListener('popstate', () => {
  goingBack = false
  if (sending) { sending = false; sheet.close(); return }
  if (history.state?.shop) return
  if (stage.open) closeStage()
  if (panel.open) panel.close()
  setUrl('')
})

/* Rail: only pieces with a hanger picture; the grid below shows everything */
const onRail = products.filter(p => p.hanger)
const hanger = p => `<span class="garment${p.hanger ? '' : ' photo'}"><img ${thumb(p.hanger || p.photos[0])} alt="${esc(label(p))}"></span>`
function positionText() {
  const n = onRail.length
  el('position').textContent = n > 2 ? `Showing ${start + 1} and ${(start + 1) % n + 1} of ${n} · Swipe` : ''
}
function render() {
  sync()
  rail.classList.toggle('fits', onRail.length <= 4)
  rail.classList.toggle('pair', onRail.length <= 2)
  rail.innerHTML = onRail.map((_, k) => {
    const p = onRail[(start + k) % onRail.length], on = saved.includes(p.id)
    return `<article data-id="${p.id}"><button onclick="spot('${p.id}')">${hanger(p)}<small>${esc(p.color)}</small></button><div class="row"><button onclick="spot('${p.id}')"><h3>${esc(p.name)}</h3></button><button class="heart" aria-label="Save ${esc(label(p))}" aria-pressed="${on}" onclick="toggleSaved('${p.id}')">${on ? '♥' : '♡'}</button></div><p>${priceText(p)}</p></article>`
  }).join('') + '<button id="prev" aria-label="Previous" onclick="move(-1)">‹</button><button id="next" aria-label="Next" onclick="move(1)">›</button>'
  positionText()
}
function move(n) {
  const cards = rail.querySelectorAll('article')
  if (cards.length <= 2) return
  const focus = document.activeElement?.id
  rail.classList.remove('intro')
  start = (start + n + onRail.length) % onRail.length
  rail.insertBefore(n > 0 ? cards[0] : cards[cards.length - 1], n > 0 ? el('prev') : cards[0])
  positionText()
  if (focus === 'prev' || focus === 'next') el(focus).focus({ preventScroll: true })
  if (reducedMotion()) return
  for (const card of rail.querySelectorAll('article')) {
    card.animate([{ translate: 100 * n + '% 0' }, { translate: '0% 0' }], { duration: 490, easing: 'cubic-bezier(.21,.74,.24,1)' })
    card.querySelector('.garment').animate([{ rotate: -6 * n + 'deg' }, { rotate: 2 * n + 'deg', offset: .6 }, { rotate: '0deg' }], { duration: 720 })
  }
}
let touch = null
rail.ontouchstart = e => { touch = e.touches.length === 1 ? e.touches[0] : null }
rail.ontouchcancel = () => { touch = null }
rail.ontouchend = e => {
  if (!touch) return
  const end = e.changedTouches[0], dx = touch.clientX - end.clientX, dy = touch.clientY - end.clientY
  touch = null
  if (isPhone() && Math.abs(dx) > 50 && Math.abs(dx) > 1.35 * Math.abs(dy)) move(Math.sign(dx))
}
function toggleSaved(id) {
  saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]
  sync()
  const heart = rail.querySelector(`[data-id="${id}"] .heart`)
  if (!heart) return
  heart.setAttribute('aria-pressed', saved.includes(id))
  heart.textContent = saved.includes(id) ? '♥' : '♡'
}

/* Quick shop: the garment lifts off the rail */
let current, chosen, source
function fly(back) {
  const piece = stage.querySelector('.hero>.garment'), a = source.getBoundingClientRect(), b = piece.getBoundingClientRect()
  const from = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top - b.top}px) scale(${a.width / b.width}) rotateY(-18deg)`
  return piece.animate([{ transform: from }, { transform: 'translateY(-1%) scale(1.015) rotate(1.5deg)', offset: .81 }, { transform: 'none' }],
    { duration: reducedMotion() ? 0 : 650, easing: 'cubic-bezier(.65,0,.22,1)', direction: back ? 'reverse' : 'normal', fill: 'both' })
}
function spot(id) {
  current = byId(id); chosen = ''
  source = rail.querySelector(`[data-id="${id}"] .garment`)
  source.style.visibility = 'hidden'
  stage.className = ''
  const colours = coloursOf(current)
  stage.innerHTML = `${LOGO}<button class="close" aria-label="Back to rail" onclick="returnPiece()">×</button><div class="hero">${hanger(current)}${colours.length > 1 ? '<div class="options">' + colours.map(c => `<button data-c="${c.id}" aria-label="${esc(c.color)}" onclick="switchTo('${c.id}')">${hanger(c)}</button>`).join('') + '</div>' : ''}</div><div class="controls"></div>`
  enter(); stage.showModal(); stage.scrollTop = 0
  stageControls(); fly(false)
}
function stageControls() {
  const p = current
  stage.querySelector('.controls').innerHTML = `<h2>${esc(p.name)}</h2><p>${esc([p.color, priceText(p)].filter(Boolean).join(' · '))}</p>` +
    (p.soldOut ? '' : `<small>${knowsSizes(p) ? 'Size' : 'Your usual size · we confirm stock'}</small><div class="row">${sizeButtons(p, chosen)}</div><button class="cta" id="quick" onclick="quickAdd()">Add to bag</button>`) +
    `<div class="strip">${strip(viewsOf(p))}</div><button onclick="openPhoto()">See all photos &amp; details</button>`
  stage.querySelectorAll('[data-size]').forEach(b => { b.onclick = () => choose(b.dataset.size) })
  stage.querySelectorAll('.strip button').forEach((b, k) => { b.onclick = () => openPhoto(k) })
  stage.querySelectorAll('.options button').forEach(b => b.classList.toggle('active', b.dataset.c === p.id))
}
function choose(size) { chosen = size; stageControls(); stage.querySelector('.controls .selected').focus() }
function switchTo(id) {
  current = byId(id)
  if (!inStock(current).includes(chosen)) chosen = ''
  if (!current.hanger) { openPhoto(); return }
  const img = stage.querySelector('.hero>.garment img')
  img.dataset.full = current.hanger; img.src = smallOf(current.hanger); img.alt = label(current)
  stageControls()
}
function closeStage() { stage.close(); stage.inert = false; if (source) source.style.visibility = '' }
function openPhoto(first) { closeStage(); detail(current.id, chosen, first) }
function quickAdd() { if (!chosen) { el('quick').textContent = 'Choose a size first'; return } closeStage(); putInBag(current.id, chosen); openBag() }
async function returnPiece() {
  if (stage.className) return
  stage.className = 'leaving'; stage.inert = true
  await fly(true).finished.catch(() => {})
  closeStage(); leave()
}
stage.oncancel = e => { e.preventDefault(); returnPiece() }
stage.onclick = e => { if (e.target === stage) returnPiece() }

/* Side panel */
function setUrl(id) { try { history.replaceState(history.state, '', id ? '?p=' + id : location.pathname) } catch { /* opened as a file */ } }
function show(title, html) {
  panel.className = title ? '' : 'product'
  panel.innerHTML = (title ? `<div class="row">${LOGO}<small>${title}</small><button class="close" aria-label="Close" onclick="panel.close()">×</button></div>` : '') + html
  enter(); setUrl('')
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}
panel.onclose = leave
panel.onclick = e => { if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) panel.close() }
function goHome() { panel.close(); closeStage(); leave(); start = 0; render(); scrollTo(0, 0) }

function openSaved() {
  show('Saved', saved.map(id => { const p = byId(id); return `<div class="row item"><img ${thumb(p.photos[0])} alt=""><button onclick="detail('${id}')">${esc(label(p))}</button><button onclick="toggleSaved('${id}');openSaved()">Remove</button></div>` }).join('') || '<p>Tap a heart on the rail to save a piece here.</p>')
}
function putInBag(id, size) {
  const had = bag.find(t => t.id === id && t.size === size)?.qty || 0
  if (had >= leftOf(byId(id), size)) return
  bag = bag.some(t => t.id === id && t.size === size)
    ? bag.map(t => t.id === id && t.size === size ? { ...t, qty: t.qty + 1 } : t)
    : [...bag, { id, size, qty: 1 }]
  sync()
}
function adjust(n, d) {
  bag = bag.map((t, k) => k === n ? { ...t, qty: Math.min(t.qty + d, leftOf(byId(t.id), t.size)) } : t).filter(t => t.qty > 0)
  const top = panel.scrollTop
  sync(); openBag()
  panel.scrollTop = top
  panel.querySelectorAll('.item')[n]?.querySelectorAll('[aria-label]')[d < 0 ? 0 : 1].focus({ preventScroll: true })
}

function openBag() {
  if (!bag.length) { show('Bag', '<p>Your bag is empty.</p>'); return }
  const total = bagTotal(bag, products)
  show('Bag', bag.map((t, n) => {
    const p = byId(t.id)
    return `<div class="row item"><img ${thumb(p.photos[0])} alt=""><div><button class="name" onclick="detail('${p.id}','${esc(t.size)}')">${esc(label(p))}</button><br>${knowsSizes(p) ? 'Size' : 'Usual size'} ${esc(t.size)}<div><button aria-label="Remove one" onclick="adjust(${n},-1)">−</button>${t.qty}<button aria-label="Add one" onclick="adjust(${n},1)">+</button></div></div>${p.price ? money(p.price * t.qty) : 'Ask for price'}</div>`
  }).join('') + `<div class="row"><span>${total ? 'Total before delivery' : 'Total'}</span><b>${total ? money(total) : 'We confirm it in chat'}</b></div>${factLines()}
  <label>Delivery district (optional)<input id="district" maxlength="60" placeholder="e.g. Lalitpur"></label><div id="chat"></div><p>You don't pay here. We confirm stock and the delivery charge before you order.</p>`)
  const field = panel.querySelector('#district'), box = panel.querySelector('#chat')
  field.value = area
  const update = () => {
    area = field.value
    box.innerHTML = chatButtons(bagMessage(bag, products, area))
  }
  field.oninput = update; update()
}
const factLines = () => [['Delivery', SHOP.delivery], ['Payment', SHOP.payment]].filter(f => f[1]).map(f => `<p><b>${f[0]}:</b> ${esc(f[1])}</p>`).join('')

/* Every picture of a piece: the main picture, then the real photo, mannequin, close-ups and the untouched photo */
function viewsOf(p) {
  const is = kind => p.photos.filter(src => src.includes(kind))
  const styled = is('-styled').map(src => ({ src, name: 'Styled', tag: p.photos.length > 1 ? 'Styled picture · real photo next' : 'Styled picture · ask us for a real one' }))
  const studio = is('-studio').map((src, k) => ({ src, name: k ? 'Real photo ' + (k + 1) : 'Real photo' }))
  const plain = p.photos.filter(src => !/-(styled|studio)/.test(src)).map(src => ({ src, name: 'Original', tag: 'Original photo' }))
  const mannequin = p.mannequin ? [{ src: p.mannequin, name: 'Mannequin', tag: 'Mannequin made with AI' }] : []
  const closeups = Object.entries(p.closeups || {}).map(([name, src]) => ({ src, name }))
  const all = [...styled, ...studio.slice(0, 1), ...mannequin, ...closeups, ...studio.slice(1), ...plain]
  return [...all.filter(v => v.src === p.photos[0]), ...all.filter(v => v.src !== p.photos[0])]
}
const strip = views => views.map(v => `<button aria-label="${esc(v.name)}"><img loading="lazy" ${thumb(v.src)} alt="">${esc(v.name)}</button>`).join('')

/* Product page */
const photoSlides = (p, views) => views.map((v, k) => `<button class="slide" aria-label="Zoom: ${esc(label(p))}, ${esc(v.name)}" aria-pressed="false"><img ${k ? 'loading="lazy"' : ''} src="${esc(v.src)}" alt="${esc(label(p))}, ${esc(v.name)}"></button>`).join('')
const swatches = (p, colours) => colours.map(c => `<button data-c="${c.id}" aria-label="${esc(c.color)}" aria-pressed="${c === p}">${c.swatch ? `<i style="background:${esc(c.swatch)}"></i>` : esc(c.color)}</button>`).join('')
function sizeSection(p, chest) {
  if (p.soldOut) return ''
  const help = chest ? '<button id="guide">Size guide</button>' : chatLink(askMessage(p, '', "I'm not sure of my size. Can you help?"), 'Not sure? Ask us')
  return `<div class="line" id="sizes"><span>Size: <b id="picked"></b></span>${help}</div><div class="sizes">${sizeButtons(p, '')}</div>
  ${knowsSizes(p) ? '' : '<p class="quiet">Pick your usual size. We confirm stock in chat.</p>'}
  ${chest ? `<details><summary>Size guide</summary><p>Chest width, laid flat: ${Object.entries(chest).map(([s, cm]) => `${esc(s)} ${cm} cm`).join(', ')}.</p><label>Measure a piece you own, armpit to armpit, in cm<input id="cm" type="number" min="1" inputmode="decimal"></label><output id="fit"></output></details>` : ''}`
}
function productHtml(p, views, chest) {
  const facts = [SHOP.delivery && 'Delivery: ' + SHOP.delivery, SHOP.payment].filter(Boolean)
  return `<div class="top"><button aria-label="Back to shop" onclick="panel.close()">${icon('back')}</button><span></span><button id="share" aria-label="Share this piece">${icon('share')}</button><button aria-label="Open bag" onclick="openBag()">${icon('bag')}<b class="badge"></b></button></div>
  <div class="gallery"><div class="slides">${photoSlides(p, views)}</div><span class="tag" id="tag"></span><span class="tag" id="counter"></span></div>
  <div class="body">${views.length > 1 ? `<div class="strip">${strip(views)}</div>` : ''}
  <div class="line title"><h2>${esc(p.name)}</h2>${p.price || p.soldOut ? `<b>${priceText(p)}</b>` : chatLink(askMessage(p, ''), 'Ask for price', 'ask')}</div>
  <p class="quiet">${esc(p.text)}</p>
  <div class="line"><span>Colour: <b>${esc(p.color)}</b></span><span class="swatches">${swatches(p, coloursOf(p))}</span></div>
  ${sizeSection(p, chest)}
  ${facts.length ? `<div class="fact">${icon('truck')}<span>${facts.map(esc).join('<br>')}</span></div>` : ''}</div>
  <div class="bar"><p id="sent" role="status"></p><button id="save">${icon('heart')}</button>${p.soldOut ? chatLink(askMessage(p, ''), 'Ask when it is back', 'cta') : '<button class="cta" id="put">Add to bag</button>'}</div>`
}
function wireGallery(views, first) {
  const box = panel.querySelector('.slides'), thumbs = [...panel.querySelectorAll('.strip button')]
  let shown = -1
  const mark = () => {
    const n = Math.min(views.length - 1, Math.round(box.scrollLeft / box.clientWidth) || 0)
    if (n === shown) return
    shown = n
    box.querySelectorAll('.magnify').forEach(b => { b.classList.remove('magnify'); b.setAttribute('aria-pressed', 'false') })
    panel.querySelector('#counter').textContent = `${n + 1} / ${views.length}`
    panel.querySelector('#tag').textContent = views[n].tag || views[n].name
    thumbs.forEach((b, k) => { b.classList.toggle('selected', k === n); b.setAttribute('aria-pressed', k === n) })
  }
  const go = (n, behavior) => box.scrollTo({ left: n * box.clientWidth, behavior })
  box.onscroll = mark
  thumbs.forEach((b, k) => { b.onclick = () => go(k, reducedMotion() ? 'instant' : 'smooth') })
  box.querySelectorAll('.slide').forEach(b => wireZoom(b, b.firstElementChild))
  go(first, 'instant'); mark()
}
function detail(id, size = '', first = 0) {
  const p = byId(id), views = viewsOf(p), chest = stockedChest(p)
  let picked = '', added = false
  show('', productHtml(p, views, chest))
  setUrl(id)
  const get = k => panel.querySelector(k), all = k => [...panel.querySelectorAll(k)], put = get('#put')
  const badge = () => { get('.badge').textContent = bagCount() || '' }
  const setSize = s => {
    picked = s; added = false; say('')
    if (!put) return
    get('#picked').textContent = s; put.textContent = 'Add to bag'
    all('[data-size]').forEach(b => { b.classList.toggle('selected', b.dataset.size === s); b.setAttribute('aria-pressed', b.dataset.size === s) })
  }
  const heart = () => { const on = saved.includes(id); get('#save').setAttribute('aria-pressed', on); get('#save').setAttribute('aria-label', on ? 'Saved. Tap to remove' : 'Save this piece') }
  all('[data-size]').forEach(b => { b.onclick = () => setSize(b.dataset.size) })
  all('[data-c]').forEach(b => { b.onclick = () => {
    if (b.dataset.c === id) return
    const top = panel.scrollTop
    detail(b.dataset.c, picked)
    panel.scrollTop = top; panel.querySelector(`[data-c="${b.dataset.c}"]`).focus({ preventScroll: true })
  } })
  if (put) put.onclick = () => {
    if (added) { openBag(); return }
    if (!picked) { get('#sizes').scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'instant' : 'smooth' }); say('Choose a size first'); return }
    putInBag(id, picked); added = true; badge(); put.textContent = 'View bag'; say(`Size ${picked} is in your bag`)
  }
  if (chest) {
    get('#guide').onclick = () => { const box = get('details'); box.open = true; box.scrollIntoView({ block: 'center' }) }
    get('#cm').oninput = e => { get('#fit').textContent = +e.target.value > 0 ? closestSize(chest, +e.target.value) : '' }
  }
  get('#save').onclick = () => { toggleSaved(id); heart() }
  get('#share').onclick = () => share(p)
  badge(); heart(); wireGallery(views, first); setSize(inStock(p).includes(size) ? size : '')
}
async function share(p) {
  const url = new URL(`p/${p.id}.html`, location.href).href
  if (isPhone() && navigator.share) { navigator.share({ title: label(p), url }).catch(() => {}); return }
  say(await copy(url) ? 'Link copied' : url)
}
function wireZoom(zoom, img) {
  let dragged = false
  const point = e => {
    const b = zoom.getBoundingClientRect(), pos = x => Math.max(0, Math.min(100, x * 100)) + '%'
    img.style.transformOrigin = e.detail === 0 && e.type === 'click' ? 'center' : pos((e.clientX - b.left) / b.width) + ' ' + pos((e.clientY - b.top) / b.height)
  }
  zoom.onclick = e => { if (dragged) return; const on = zoom.classList.toggle('magnify'); zoom.setAttribute('aria-pressed', on); if (on) point(e) }
  zoom.onpointerdown = e => { dragged = false; if (zoom.classList.contains('magnify')) zoom.setPointerCapture(e.pointerId) }
  zoom.onpointermove = e => { if (zoom.classList.contains('magnify') && e.buttons) { dragged = true; point(e) } }
}

el('grid').innerHTML = products.map(p => `<button onclick="detail('${p.id}')"><span><img loading="lazy" ${thumb(p.photos[0])} alt=""></span><h3>${esc(label(p))}</h3><p>${priceText(p)}</p></button>`).join('')
el('facts').innerHTML = factLines()
render()
const linked = new URLSearchParams(location.search).get('p')
if (byId(linked)) detail(linked)
ready = true
