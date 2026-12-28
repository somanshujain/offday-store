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
const INSTAGRAM_CHAT = 'https://ig.me/m/off_day.store'

function load(key) { try { return JSON.parse(localStorage[key] || '[]') } catch { return [] } }
let bag = cleanBag(load('offdayBag'), products)
let saved = [].concat(load('offdaySaved')).filter(byId)
let start = 0, area = ''

function sync() {
  try { localStorage.offdayBag = JSON.stringify(bag); localStorage.offdaySaved = JSON.stringify(saved) } catch { /* private mode: the bag lasts for this visit */ }
  el('likes').textContent = saved.length
  el('count').textContent = bag.reduce((sum, t) => sum + t.qty, 0)
}

/* Sending: copy the message, then let the link open the chat */
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* some in-app browsers block it: try the old way */ }
  const box = document.createElement('textarea')
  box.value = text; box.readOnly = true; box.style.cssText = 'position:fixed;opacity:0'
  ;(document.querySelector('dialog[open]') || document.body).append(box); box.select()
  try { return document.execCommand('copy') } catch { return false } finally { box.remove() }
}
function chatButtons(text, plain, name = 'Copy message &amp; open Instagram') {
  const wa = SHOP.whatsapp ? `<a class="cta" target="_blank" rel="noopener" href="${esc(whatsappLink(SHOP.whatsapp, text))}">Send on WhatsApp</a>` : ''
  return wa + `<a class="cta ${wa || plain ? 'plain' : ''}" data-ig target="_blank" rel="noopener" href="${INSTAGRAM_CHAT}">${name}</a><p id="sent" aria-live="polite"></p>`
}
function wireChat(box, text) {
  box.querySelector('[data-ig]').onclick = async () => {
    const done = await copy(text)
    const sent = box.querySelector('#sent')
    if (sent) sent.textContent = done ? 'Message copied. Paste it into the chat and send.' : 'Could not copy it for you. Write this in the chat: ' + text
  }
}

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
  stage.showModal(); stage.scrollTop = 0
  stageControls(); fly(false)
}
function stageControls() {
  const p = current
  stage.querySelector('.controls').innerHTML = `<h2>${esc(p.name)}</h2><p>${esc([p.color, priceText(p)].filter(Boolean).join(' · '))}</p>` +
    (p.soldOut ? '' : `<small>${p.sizes?.length ? 'Size' : 'Your usual size · we confirm stock'}</small><div class="row">${sizesFor(p).map(s => `<button aria-pressed="${s === chosen}" class="${s === chosen ? 'selected' : ''}" onclick="choose('${esc(s)}')">${esc(s)}</button>`).join('')}</div><button class="cta" id="quick" onclick="quickAdd()">Add to bag</button>`) +
    `<div class="strip">${strip(viewsOf(p))}</div><button onclick="openPhoto()">See all photos &amp; details</button>`
  stage.querySelectorAll('.strip button').forEach((b, k) => { b.onclick = () => openPhoto(k) })
  stage.querySelectorAll('.options button').forEach(b => b.classList.toggle('active', b.dataset.c === p.id))
}
function choose(size) { chosen = size; stageControls(); stage.querySelector('.controls .selected').focus() }
function switchTo(id) {
  current = byId(id)
  if (!sizesFor(current).includes(chosen)) chosen = ''
  if (!current.hanger) { openPhoto(); return }
  const img = stage.querySelector('.hero>.garment img')
  img.dataset.full = current.hanger; img.src = smallOf(current.hanger); img.alt = label(current)
  stageControls()
}
function closeStage() { stage.close(); stage.inert = false; if (source) source.style.visibility = '' }
function openPhoto(first) { closeStage(); detail(current.id, chosen, first) }
function quickAdd() { if (!chosen) { el('quick').textContent = 'Choose a size first'; return } closeStage(); add(current.id, chosen) }
async function returnPiece() {
  if (stage.className) return
  stage.className = 'leaving'; stage.inert = true
  await fly(true).finished.catch(() => {})
  closeStage()
}
stage.oncancel = e => { e.preventDefault(); returnPiece() }
stage.onclick = e => { if (e.target === stage) returnPiece() }

/* Side panel */
function setUrl(id) { try { history.replaceState(null, '', id ? '?p=' + id : location.pathname) } catch { /* opened as a file */ } }
function show(title, html) {
  panel.innerHTML = `<div class="row">${LOGO}<small>${title}</small><button class="close" aria-label="Close" onclick="panel.close()">×</button></div>${html}`
  setUrl('')
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
}
panel.onclose = () => setUrl('')
panel.onclick = e => { if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) panel.close() }
function goHome() { panel.close(); closeStage(); start = 0; render(); scrollTo(0, 0) }

function openSaved() {
  show('Saved', saved.map(id => { const p = byId(id); return `<div class="row item"><img ${thumb(p.photos[0])} alt=""><button onclick="detail('${id}')">${esc(label(p))}</button><button onclick="toggleSaved('${id}');openSaved()">Remove</button></div>` }).join('') || '<p>Tap a heart on the rail to save a piece here.</p>')
}
function add(id, size) {
  bag = bag.some(t => t.id === id && t.size === size)
    ? bag.map(t => t.id === id && t.size === size ? { ...t, qty: t.qty + 1 } : t)
    : [...bag, { id, size, qty: 1 }]
  sync(); openBag()
}
function adjust(n, d) {
  bag = bag.map((t, k) => k === n ? { ...t, qty: t.qty + d } : t).filter(t => t.qty > 0)
  const top = panel.scrollTop
  sync(); openBag()
  panel.scrollTop = top
  panel.querySelectorAll('.item')[n]?.querySelectorAll('button')[d < 0 ? 0 : 1].focus({ preventScroll: true })
}

function openBag() {
  if (!bag.length) { show('Bag', '<p>Your bag is empty.</p>'); return }
  const total = bagTotal(bag, products)
  show('Bag', bag.map((t, n) => {
    const p = byId(t.id)
    return `<div class="row item"><img ${thumb(p.photos[0])} alt=""><div>${esc(label(p))}<br>${p.sizes?.length ? 'Size' : 'Usual size'} ${esc(t.size)}<div><button aria-label="Remove one" onclick="adjust(${n},-1)">−</button>${t.qty}<button aria-label="Add one" onclick="adjust(${n},1)">+</button></div></div>${p.price ? money(p.price * t.qty) : 'Ask for price'}</div>`
  }).join('') + `<div class="row"><span>${total ? 'Total before delivery' : 'Total'}</span><b>${total ? money(total) : 'We confirm it in chat'}</b></div>${factLines()}
  <label>Delivery district (optional)<input id="district" maxlength="60" placeholder="e.g. Lalitpur"></label>
  <label>Your message<textarea readonly id="message"></textarea></label><div id="chat"></div><p>You don't pay here. We confirm everything with you first.</p>`)
  const field = panel.querySelector('#district'), box = panel.querySelector('#chat')
  field.value = area
  const update = () => {
    area = field.value
    const text = bagMessage(bag, products, area)
    panel.querySelector('#message').value = text
    box.innerHTML = chatButtons(text); wireChat(box, text)
  }
  field.oninput = update; update()
}
const factLines = () => [['Delivery', SHOP.delivery], ['Payment', SHOP.payment]].filter(f => f[1]).map(f => `<p><b>${f[0]}:</b> ${esc(f[1])}</p>`).join('')

/* Every picture of a piece: the main picture, then the real photo, mannequin, close-ups and the untouched photo */
function viewsOf(p) {
  const is = kind => p.photos.filter(src => src.includes(kind))
  const styled = is('-styled').map(src => ({ src, name: 'Styled', hint: p.photos.length > 1 ? 'Styled picture from our Instagram. See the real photo next' : 'Styled picture from our Instagram. Ask us for a real photo' }))
  const studio = is('-studio').map((src, k) => ({ src, name: k ? 'Real photo ' + (k + 1) : 'Real photo', hint: 'Our own photo on a clean background' }))
  const plain = p.photos.filter(src => !/-(styled|studio)/.test(src)).map(src => ({ src, name: 'Original', hint: 'Our own photo, exactly as taken' }))
  const mannequin = p.mannequin ? [{ src: p.mannequin, name: 'Mannequin', hint: 'Mannequin picture made with AI to show the shape. Check the real photos' }] : []
  const closeups = Object.entries(p.closeups || {}).map(([name, src]) => ({ src, name, hint: 'From our own photo' }))
  const all = [...styled, ...studio.slice(0, 1), ...mannequin, ...closeups, ...studio.slice(1), ...plain]
  return [...all.filter(v => v.src === p.photos[0]), ...all.filter(v => v.src !== p.photos[0])]
}
const strip = views => views.map(v => `<button aria-label="${esc(v.name)}"><img loading="lazy" ${thumb(v.src)} alt="">${esc(v.name)}</button>`).join('')

/* Product details */
function detail(id, size = '', first = 0) {
  const p = byId(id), colours = coloursOf(p)
  const views = viewsOf(p)
  const chest = stockedChest(p)
  let picked = size
  show('Winter edit', `<button id="inspect" aria-label="Zoom photo" aria-pressed="false"><img alt="${esc(label(p))}"></button><div id="hint" aria-live="polite"></div>
  ${views.length > 1 ? '<div class="strip">' + strip(views) + '</div>' : ''}
  <h2>${esc(p.name)}</h2><div class="row"><span>${esc(p.color)}</span><b>${priceText(p)}</b></div>
  ${colours.length > 1 ? '<div class="row" id="colors">' + colours.map(c => `<button class="${c.id === id ? 'selected' : ''}" aria-pressed="${c.id === id}">${esc(c.color)}</button>`).join('') + '</div>' : ''}
  <p>${esc(p.text)}</p>
  ${p.soldOut ? '' : `<small>${p.sizes?.length ? 'Size' : 'Your usual size · we confirm stock'}</small><div class="row" id="choices">${sizesFor(p).map(s => `<button>${esc(s)}</button>`).join('')}</div>`}
  ${chest ? `<details><summary>Compare with a piece you own</summary><p>Lay it flat and measure across the chest, armpit to armpit.</p><label>Width in cm<input id="cm" type="number" min="1" inputmode="decimal"></label><output id="fit"></output></details>` : ''}
  ${p.soldOut ? '' : `<button class="cta ${p.price ? '' : 'plain'}" id="put">Add to bag</button>`}<div id="chat"></div>${factLines()}
  <div class="row"><button id="save"></button><button id="share">Share this piece</button></div>`)
  setUrl(id)
  const get = k => panel.querySelector(k), zoom = get('#inspect'), img = zoom.firstElementChild
  const pick = (box, n) => get(box)?.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('selected', k === n); b.setAttribute('aria-pressed', k === n) })
  const click = (box, fn) => get(box)?.querySelectorAll('button').forEach((b, k) => { b.onclick = () => fn(k) })
  const view = n => {
    zoom.classList.remove('magnify'); zoom.setAttribute('aria-pressed', 'false')
    img.src = views[n].src; img.alt = `${label(p)}, ${views[n].name}`; pick('.strip', n)
    get('#hint').textContent = views[n].hint + ' · Tap to zoom'
  }
  const ask = () => { const text = askMessage(p, picked); get('#chat').innerHTML = chatButtons(text, p.price && !p.soldOut, p.price || p.soldOut ? undefined : 'Ask price on Instagram'); wireChat(get('#chat'), text) }
  const setSize = n => { picked = sizesFor(p)[n] || ''; pick('#choices', n); if (get('#put')) get('#put').textContent = 'Add to bag'; ask() }
  const saveText = () => { get('#save').textContent = saved.includes(id) ? '♥ Saved' : '♡ Save' }
  click('.strip', view); click('#colors', k => detail(colours[k].id, sizesFor(colours[k]).includes(picked) ? picked : '')); click('#choices', setSize)
  if (get('#put')) get('#put').onclick = () => { if (picked) add(id, picked); else get('#put').textContent = 'Choose a size first' }
  if (get('#cm')) get('#cm').oninput = e => { get('#fit').textContent = +e.target.value > 0 ? closestSize(chest, +e.target.value) : '' }
  get('#save').onclick = () => { toggleSaved(id); saveText() }
  get('#share').onclick = () => share(p, get('#share'))
  wireZoom(zoom, img); view(first); saveText(); setSize(sizesFor(p).indexOf(size))
}
async function share(p, button) {
  const url = new URL(`p/${p.id}.html`, location.href).href
  if (isPhone() && navigator.share) { navigator.share({ title: label(p), url }).catch(() => {}); return }
  button.textContent = await copy(url) ? 'Link copied' : url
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
