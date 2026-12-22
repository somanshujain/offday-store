// THIS IS THE ONLY FILE YOU NEED TO EDIT.
// Leave anything you don't know as '' or null. The site then hides it or says "Ask for price".
// Never put a price, size or delivery time here that isn't true.
const SHOP = {
  whatsapp: '',   // with country code, digits only, e.g. '97798XXXXXXXX'. Empty = no WhatsApp button.
  delivery: '',   // e.g. 'Kathmandu valley 1-2 days, Rs 100. Outside 3-5 days, Rs 150.'
  payment: '',    // e.g. 'Cash on delivery, eSewa, Khalti'
  siteUrl: 'https://somanshujain.github.io/offday-store',    // your web address once online, e.g. 'https://offday.example'. Then run: node build.mjs
}

// price: a number, e.g. 2490        sizes: what you have in stock, e.g. ['S','M']
// chest: flat width in cm for each size, e.g. {S: 50, M: 53}. Turns on the fit helper.
// photos: your real photos, saved in the img folder      show: false hides the product
// After adding or showing a product, run: node build.mjs   (it makes the page behind "Share this piece")
// hanger: AI picture for the rail. Leave '' and the product shows with its real photo further down.
// group: products with the same group are colours of the same piece
const PRODUCTS = [
  { id: 'fur-coat-red', group: 'fur', name: 'Fur Coat', color: 'Red', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Cable-knit sleeves, a plush contrast collar and a deep ribbed hem.',
    photos: ['img/collar-red.jpg'], hanger: 'img/collar-red-hanger.jpg', mannequin: 'img/collar-red-mannequin.jpg' },
  { id: 'cardigan-cream', group: 'cardigan', name: 'Cardigan', color: 'Cream', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A high collar, contrast buttons and a matching tie belt.',
    photos: ['img/belted-cream.jpg'], hanger: 'img/belted-cream-hanger.jpg', mannequin: 'img/belted-cream-mannequin.jpg' },
  { id: 'fur-coat-black', group: 'fur', name: 'Fur Coat', color: 'Black', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Cable-knit sleeves, a plush contrast collar and a deep ribbed hem.',
    photos: ['img/collar-black.jpg'], hanger: 'img/collar-black-hanger.jpg', mannequin: 'img/collar-black-mannequin.jpg' },
  { id: 'long-coat-brown', group: 'long-coat', name: 'Long Coat with Fur Collar', color: 'Brown', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A long buttoned coat with a plush collar and a matching tie belt.',
    photos: ['img/coat-brown.jpg'], hanger: '', mannequin: '' },
  { id: 'fur-coat-grey', group: 'fur', name: 'Fur Coat', color: 'Grey', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Cable-knit sleeves, a plush contrast collar and a deep ribbed hem.',
    photos: ['img/collar-grey.jpg'], hanger: '', mannequin: '' },
  { id: 'polo-set-green', group: 'polo', name: 'Polo Knit Set', color: 'Forest green', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'An open-collar knit top paired with matching rib-waist shorts.',
    photos: ['img/polo-green.jpg'], hanger: 'img/polo-green-hanger.jpg', mannequin: 'img/polo-green-mannequin.jpg' },
  { id: 'polo-set-charcoal', group: 'polo', name: 'Polo Knit Set', color: 'Charcoal', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'An open-collar knit top paired with matching rib-waist shorts.',
    photos: ['img/polo-charcoal.jpg'], hanger: '', mannequin: '' },
  { id: 'rollneck-ivory', group: 'rollneck', name: 'Rollneck Knit', color: 'Ivory', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A long-sleeved knit with a high folded neck.',
    photos: ['img/rollneck-ivory.jpg', 'img/rollneck-ivory-2.jpg'], hanger: 'img/rollneck-ivory-hanger.jpg', mannequin: 'img/rollneck-ivory-mannequin.jpg' },
  { id: 'rollneck-blue', group: 'rollneck', name: 'Rollneck Knit', color: 'Blue', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A long-sleeved knit with a high folded neck.',
    photos: ['img/rollneck-blue.jpg'], hanger: 'img/rollneck-blue-hanger.jpg', mannequin: 'img/rollneck-blue-mannequin.jpg' },
  { id: 'lounge-set-oatmeal', group: 'lounge', name: 'Lounge Set', color: 'Oatmeal', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A waffle-knit top with wide sleeves and matching wide-leg trousers.',
    photos: ['img/lounge-oatmeal.jpg'], hanger: '', mannequin: '' },
  { id: 'lounge-set-grey', group: 'lounge', name: 'Lounge Set', color: 'Grey', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A waffle-knit top with wide sleeves and matching wide-leg trousers.',
    photos: ['img/lounge-grey.jpg'], hanger: '', mannequin: '' },
  { id: 'trousers-cream', group: 'trousers', name: 'Wide-Leg Trousers', color: 'Cream', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Textured wide-leg trousers with a drawstring waist.',
    photos: ['img/trousers-cream.jpg', 'img/trousers-cream-2.jpg'], hanger: '', mannequin: '' },
]
