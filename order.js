// Prices, bag and message text. No page code here, so test.mjs can check it.
const USUAL_SIZES = ['S', 'M', 'L', 'XL']
const visibleProducts = list => list.filter(p => p.show && p.photos.length)
const label = p => p.color ? p.name + ' / ' + p.color : p.name
const money = n => 'NPR ' + n.toLocaleString('en-US')
const priceText = p => p.soldOut ? 'Sold out' : p.price ? money(p.price) : 'Ask for price'
// Light copy for lists, made by small.py
const smallOf = src => src.replace('img/', 'img/s/').replace(/\.jpg$/, '.webp')
const sizesFor = p => p.sizes?.length ? p.sizes : USUAL_SIZES

// Drops anything saved earlier that is broken, hidden, sold out or no longer in that size.
function cleanBag(items, list) {
  if (!Array.isArray(items)) return []
  return items.filter(t => {
    const p = t && list.find(x => x.id === t.id)
    return p && !p.soldOut && sizesFor(p).includes(t.size) && Number.isSafeInteger(t.qty) && t.qty > 0
  })
}

// null when any price is unknown: a partial total would mislead.
function bagTotal(bag, list) {
  const prices = bag.map(t => list.find(p => p.id === t.id).price)
  return prices.every(Boolean) ? bag.reduce((sum, t, i) => sum + prices[i] * t.qty, 0) : null
}

function bagMessage(bag, list, area) {
  const lines = bag.map(t => {
    const p = list.find(x => x.id === t.id)
    return '- ' + label(p) + ', ' + (p.sizes?.length ? 'size ' : 'usual size ') + t.size + ' x ' + t.qty
  })
  const total = bagTotal(bag, list)
  return ["Hi Offday, I'd like to order:", ...lines, total ? 'Total before delivery: ' + money(total) : 'Please tell me the price.',
    area.trim() ? 'Delivery to: ' + area.trim() : ''].filter(Boolean).join('\n')
}

function askMessage(p, size) {
  const need = p.soldOut ? 'Will it be back in stock?' : p.price ? 'Is it available?' : 'Is it available, and what is the price?'
  return 'Hi Offday, I like the ' + label(p) + (size ? ' (' + (p.sizes?.length ? 'size ' : 'usual size ') + size + ')' : '') + '. ' + need + (SHOP.siteUrl ? '\n' + SHOP.siteUrl + '/p/' + p.id + '.html' : '')
}

const whatsappLink = (number, text) => 'https://wa.me/' + number.replace(/\D/g, '') + '?text=' + encodeURIComponent(text)

// Only sizes you still sell, so the fit helper never suggests one that is gone.
function stockedChest(p) {
  const rows = Object.entries(p.chest || {}).filter(([size]) => sizesFor(p).includes(size))
  return rows.length ? Object.fromEntries(rows) : null
}

function closestSize(chest, cm) {
  const [size, width] = Object.entries(chest).sort((a, b) => Math.abs(a[1] - cm) - Math.abs(b[1] - cm))[0]
  return Math.abs(width - cm) > 3 ? 'No close match. Ask us about the fit.' : 'Closest is ' + size + ' (' + width + ' cm)'
}
