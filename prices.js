// The owner's price page. It only writes a message to copy. It can't change the shop.
const wholeNumber = text => { const n = text.trim().replace(/^(rs|npr)\.?/i, '').replace(/[\s,]/g, ''); return /^\d{1,6}$/.test(n) ? +n : null }
// answers: { 'price:<group>': '2490', 'stock:<id>:<size>': '3', delivery, whatsapp, note }. Blank or unreadable answers are left out, never guessed.
function priceMessage(groups, answers) {
  const lines = groups.flatMap(g => {
    const price = wholeNumber(answers['price:' + g.key] || '')
    const stock = g.items.map(p => [p.color, USUAL_SIZES.map(s => [s, wholeNumber(answers[`stock:${p.id}:${s}`] || '')]).filter(([, n]) => n !== null)]).filter(([, sizes]) => sizes.length)
    if (!price && !stock.length) return []
    return [g.name + ': ' + (price ? 'NPR ' + price : 'no price yet'), ...stock.map(([color, sizes]) => `- ${color}, in stock: ` + sizes.map(([s, n]) => s + ' ' + n).join(', '))]
  })
  const extra = [['Delivery charge', 'delivery'], ['WhatsApp', 'whatsapp'], ['Note', 'note']].filter(([, k]) => answers[k]?.trim()).map(([name, k]) => name + ': ' + answers[k].trim())
  return lines.length || extra.length ? ['Offday prices', ...lines, ...extra].join('\n') : ''
}
function groupsOf(list) {
  return [...new Set(list.map(p => p.group || p.id))].map(key => { const items = list.filter(p => (p.group || p.id) === key); return { key, name: items[0].name, items } })
}

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id), KEY = 'offdayPriceDraft'
  const groups = groupsOf(visibleProducts(PRODUCTS))
  let answers = {}
  try { answers = JSON.parse(localStorage[KEY] || '{}') || {} } catch { /* start empty */ }
  const stockRow = p => `<div class="stock"><span>${p.color}</span>${USUAL_SIZES.map(s => `<label>${s}<input name="stock:${p.id}:${s}" inputmode="numeric" maxlength="4" aria-label="${p.name} ${p.color}, how many in ${s}"></label>`).join('')}</div>`
  el('pieces').innerHTML = groups.map(g => `<article><div class="row"><span class="pics">${g.items.map(p => `<img src="${smallOf(p.photos[0])}" alt="">`).join('')}</span><div style="flex:1">
    <h2>${g.name}</h2><span class="quiet">${g.items.map(p => p.color).join(', ')}</span>
    <label>Price in rupees<input name="price:${g.key}" inputmode="numeric" autocomplete="off" maxlength="12"></label><p class="problem" role="alert"></p></div></div>
    <details><summary>How many do you have? (optional)</summary><p class="quiet">Put 0 for a size that is sold out. Leave it blank if you are not sure.</p>${g.items.map(stockRow).join('')}</details></article>`).join('')
  const fields = [...document.querySelectorAll('#sheet [name]')]
  const update = () => {
    answers = Object.fromEntries(fields.filter(f => f.value).map(f => [f.name, f.value]))
    try { localStorage[KEY] = JSON.stringify(answers) } catch { /* private mode: kept until the page closes */ }
    const done = groups.filter(g => wholeNumber(answers['price:' + g.key] || '')).length
    el('done').textContent = `${done} of ${groups.length} prices filled in`
    el('message').value = priceMessage(groups, answers)
    el('copy').disabled = !el('message').value
  }
  const check = f => {
    if (!/^(price|stock):/.test(f.name)) return
    const n = wholeNumber(f.value), bad = !!f.value.trim() && (n === null || (n === 0 && f.name.startsWith('price:')))
    f.setAttribute('aria-invalid', bad)
    if (f.name.startsWith('price:')) f.closest('article').querySelector('.problem').textContent = bad ? 'Please use a whole number, like 2490' : ''
  }
  fields.forEach(f => {
    f.value = answers[f.name] || ''; check(f)
    f.oninput = () => { el('copied').textContent = ''; update(); if (f.getAttribute('aria-invalid') === 'true') check(f) }
    f.onblur = () => check(f)
  })
  el('copy').onclick = async () => {
    const box = el('message')
    let copied = true
    try { await navigator.clipboard.writeText(box.value) } catch { box.focus(); box.select(); copied = document.execCommand('copy') }
    el('copied').textContent = copied ? '✓ Copied. Paste it into the chat with Claude.' : 'Press and hold the message above, then tap Copy.'
  }
  update()
}
