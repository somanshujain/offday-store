// Run: node test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'
const src = ['shop.js', 'order.js', 'prices.js'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n')
const t = vm.runInNewContext(src + ';({SHOP,PRODUCTS,visibleProducts,cleanBag,bagTotal,bagMessage,askMessage,whatsappLink,closestSize,stockedChest,priceText,smallOf,sizesFor,inStock,stockText,wholeNumber,groupsOf,priceMessage})')
const same = (a, b) => assert.equal(JSON.stringify(a), JSON.stringify(b))
const list = [
  { id: 'a', name: 'Knit', color: 'Red', price: 1000, sizes: ['S'], photos: ['x'], show: true },
  { id: 'b', name: 'Coat', color: '', price: null, sizes: null, photos: ['x'], show: true },
  { id: 'c', name: 'Old', color: '', price: 5, sizes: null, photos: [], show: true },
  { id: 'd', name: 'Gone', color: '', price: 5, sizes: null, photos: ['x'], show: true, soldOut: true }]
const a = { id: 'a', size: 'S', qty: 2 }, b = { id: 'b', size: 'M', qty: 1 }
same(t.visibleProducts(list).map(p => p.id), ['a', 'b', 'd'])
same(t.cleanBag([a, b, null, { id: 'zz', size: 'S', qty: 1 }, { ...a, size: 'M' }, { ...a, qty: -1 }, { id: 'd', size: 'S', qty: 1 }], list), [a, b])
same(t.cleanBag({}, list), [])
assert.equal(t.bagTotal([a], list), 2000)
assert.equal(t.bagTotal([a, b], list), null)
assert.match(t.bagMessage([a], list, ' Lalitpur '), /Knit \/ Red, size S x 2\nTotal before delivery: NPR 2,000\nDelivery to: Lalitpur$/)
assert.match(t.bagMessage([a, b], list, ''), /Coat, usual size M x 1\nPlease tell me the price\.$/)
assert.match(t.askMessage(list[1], ''), /what is the price\?\nhttps:.*\/p\/b\.html$/)
assert.equal(t.whatsappLink('+977 98-1', 'a & b'), 'https://wa.me/977981?text=a%20%26%20b')
assert.match(t.closestSize({ S: 50, M: 53 }, 52), /M \(53/)
assert.match(t.closestSize({ S: 50 }, 70), /No close match/)
same(t.stockedChest({ sizes: ['S'], chest: { S: 50, L: 56 } }), { S: 50 })
assert.equal(t.stockedChest({ sizes: ['M'], chest: { S: 50 } }), null)
assert.equal(t.stockedChest({ chest: null }), null)
const counted = { ...list[0], sizes: null, stock: { S: 0, M: 2, L: 9 } }
same(t.sizesFor(counted), ['S', 'M', 'L'])
same(t.inStock(counted), ['M', 'L'])
same(['S', 'M', 'L'].map(s => t.stockText(counted, s)), ['Sold out', 'Only 2 left', ''])
assert.equal(t.stockText(list[1], 'S'), '', 'never claim stock the shop has not given')
same(t.cleanBag([{ id: 'a', size: 'S', qty: 1 }, { id: 'a', size: 'M', qty: 3 }, { id: 'a', size: 'M', qty: 2 }], [counted]), [{ id: 'a', size: 'M', qty: 2 }])
assert.match(t.askMessage(list[1], '', 'Help?'), /Coat\. Help\?/)
same(['2,490', 'Rs 2490', '0', '24.90', 'abc', ''].map(t.wholeNumber), [2490, 2490, 0, null, null, null])
const groups = t.groupsOf([{ id: 'k-red', group: 'k', name: 'Knit', color: 'Red' }, { id: 'k-blue', group: 'k', name: 'Knit', color: 'Blue' }, { id: 'coat', name: 'Coat', color: 'Brown' }])
assert.equal(groups.length, 2)
assert.equal(t.priceMessage(groups, {}), '')
assert.equal(t.priceMessage(groups, { 'price:k': '2,490', 'price:coat': 'cheap', 'stock:k-red:S': '0', 'stock:k-red:M': '2', delivery: ' Rs 100 ' }), 'Offday prices\nKnit: NPR 2490\n- Red, in stock: S 0, M 2\nDelivery charge: Rs 100')
assert.equal(new Set(t.PRODUCTS.map(p => p.id)).size, t.PRODUCTS.length, 'product ids must be unique')
for (const p of t.PRODUCTS) {
  assert.match(p.id, /^[a-z0-9-]+$/, 'bad id ' + p.id)
  for (const f of [...p.photos, p.hanger, p.mannequin, ...Object.values(p.closeups || {})].filter(Boolean)) {
    readFileSync(new URL(f, import.meta.url))
    readFileSync(new URL(t.smallOf(f), import.meta.url)) // missing? run: python small.py
  }
}
console.log('All checks passed')
