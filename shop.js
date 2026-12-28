// THIS IS THE ONLY FILE YOU NEED TO EDIT.
// Leave anything you don't know as '' or null. The site then hides it or says "Ask for price".
// Never put a price, size or delivery time here that isn't true.
const SHOP = {
  whatsapp: '',   // with country code, digits only, e.g. '97798XXXXXXXX'. Empty = no WhatsApp button.
  delivery: 'All over Nepal',   // e.g. 'Kathmandu valley 1-2 days, Rs 100. Outside 3-5 days, Rs 150.'
  payment: 'Cash on delivery',    // e.g. 'Cash on delivery, eSewa, Khalti'
  siteUrl: 'https://somanshujain.github.io/offday-store',    // your web address once online, e.g. 'https://offday.example'. Then run: node build.mjs
}

// price: a number, e.g. 2490        sizes: what you have in stock, e.g. ['S','M']
// stock: how many you have of each size, e.g. {S: 3, M: 2, L: 0}. Shows 'Only 2 left' and 'Sold out'. Leave it out if you don't count.
// swatch: the colour of the round dot
// chest: flat width in cm for each size, e.g. {S: 50, M: 53}. Turns on the fit helper.
// photos: your real photos, saved in the img folder. -studio = the same photo on a clean background, -styled = the mannequin picture posted on Instagram. The first one is the main picture      show: false hides the product
// After adding or showing a product, run: python small.py   then: node build.mjs   (light copies for phones, and the page behind "Share this piece")
// hanger: AI picture for the rail. Leave '' and the product shows with its real photo further down.
// mannequin: AI picture of the piece on a mannequin. Leave '' if you have none.
// closeups: other real pictures, each with its name, e.g. { Back: 'img/red-back.jpg', Side: 'img/red-side.jpg' }
// group: products with the same group are colours of the same piece
const PRODUCTS = [
  { id: 'fur-coat-brown', group: 'fur-coat', name: 'Fur Coat', color: 'Brown', swatch: '#3d2b25', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A long buttoned coat with a plush fur-style collar and a matching tie belt.',
    photos: ['img/coat-brown-studio.jpg', 'img/coat-brown.jpg'], hanger: '', mannequin: '',
    closeups: { Collar: 'img/coat-brown-collar.jpg', Belt: 'img/coat-brown-belt.jpg' } },
  { id: 'fur-collar-knit-red', group: 'fur-knit', name: 'Fur-Collar Knit Top', color: 'Red', swatch: '#9c1f20', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Cable-knit sleeves, a detachable faux-fur collar and a deep ribbed hem.',
    photos: ['img/collar-red-styled.jpg', 'img/collar-red-studio.jpg', 'img/collar-red.jpg'], hanger: 'img/collar-red-hanger.jpg', mannequin: '',
    closeups: { Collar: 'img/collar-red-collar.jpg', Hem: 'img/collar-red-hem.jpg' } },
  { id: 'cardigan-cream', group: 'cardigan', name: 'Cardigan', color: 'Cream', swatch: '#ead9ab', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A high collar, contrast buttons and a matching tie belt.',
    photos: ['img/belted-cream.jpg', 'img/belted-cream-studio.jpg'], hanger: 'img/belted-cream-hanger.jpg', mannequin: 'img/belted-cream-mannequin.jpg',
    closeups: { Collar: 'img/belted-cream-collar.jpg', Belt: 'img/belted-cream-belt.jpg', Side: 'img/belted-cream-side.jpg' } },
  { id: 'fur-collar-knit-black', group: 'fur-knit', name: 'Fur-Collar Knit Top', color: 'Black', swatch: '#17191f', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Cable-knit sleeves, a detachable faux-fur collar and a deep ribbed hem.',
    photos: ['img/collar-black-styled.jpg', 'img/collar-black-studio.jpg', 'img/collar-black.jpg'], hanger: 'img/collar-black-hanger.jpg', mannequin: '',
    closeups: { Collar: 'img/collar-black-collar.jpg', Hem: 'img/collar-black-hem.jpg' } },
  { id: 'fur-collar-knit-grey', group: 'fur-knit', name: 'Fur-Collar Knit Top', color: 'Grey', swatch: '#6a6b6d', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Cable-knit sleeves, a detachable faux-fur collar and a deep ribbed hem.',
    photos: ['img/collar-grey-styled.jpg', 'img/collar-grey-studio.jpg', 'img/collar-grey.jpg'], hanger: '', mannequin: '',
    closeups: { Collar: 'img/collar-grey-collar.jpg', Hem: 'img/collar-grey-hem.jpg' } },
  { id: 'polo-set-green', group: 'polo', name: 'Polo Knit Set', color: 'Forest green', swatch: '#3f4a34', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'An open-collar knit top paired with matching rib-waist shorts.',
    photos: ['img/polo-green-styled.jpg', 'img/polo-green-studio.jpg', 'img/polo-green.jpg'], hanger: 'img/polo-green-hanger.jpg', mannequin: '',
    closeups: { Collar: 'img/polo-green-collar.jpg', Waist: 'img/polo-green-waist.jpg' } },
  { id: 'polo-set-charcoal', group: 'polo', name: 'Polo Knit Set', color: 'Charcoal', swatch: '#474442', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'An open-collar knit top paired with matching rib-waist shorts.',
    photos: ['img/polo-charcoal-styled.jpg', 'img/polo-charcoal-studio.jpg', 'img/polo-charcoal.jpg'], hanger: '', mannequin: '',
    closeups: { Collar: 'img/polo-charcoal-collar.jpg', Shorts: 'img/polo-charcoal-shorts.jpg' } },
  { id: 'rollneck-ivory', group: 'rollneck', name: 'Rollneck Knit', color: 'Ivory', swatch: '#f1ece1', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A long-sleeved knit with a high folded neck.',
    photos: ['img/rollneck-ivory-styled.jpg', 'img/rollneck-ivory-studio.jpg', 'img/rollneck-ivory-2-studio.jpg', 'img/rollneck-ivory.jpg'], hanger: 'img/rollneck-ivory-hanger.jpg', mannequin: '',
    closeups: { Neck: 'img/rollneck-ivory-neck.jpg', Cuff: 'img/rollneck-ivory-cuff.jpg' } },
  { id: 'rollneck-beige', group: 'rollneck', name: 'Rollneck Knit', color: 'Beige', swatch: '#d8c4a6', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A long-sleeved knit with a high folded neck.',
    photos: ['img/rollneck-beige-styled.jpg'], hanger: '', mannequin: '', closeups: {} },
  { id: 'rollneck-blue', group: 'rollneck', name: 'Rollneck Knit', color: 'Blue', swatch: '#1c2c5f', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A long-sleeved knit with a high folded neck.',
    photos: ['img/rollneck-blue-styled.jpg', 'img/rollneck-blue-studio.jpg', 'img/rollneck-blue.jpg'], hanger: 'img/rollneck-blue-hanger.jpg', mannequin: '',
    closeups: { Neck: 'img/rollneck-blue-neck.jpg', Cuff: 'img/rollneck-blue-cuff.jpg' } },
  { id: 'lounge-set-oatmeal', group: 'lounge', name: 'Lounge Set', color: 'Oatmeal', swatch: '#c2b4a1', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A waffle-knit top with wide sleeves and matching wide-leg trousers.',
    photos: ['img/lounge-oatmeal-styled.jpg', 'img/lounge-oatmeal-studio.jpg', 'img/lounge-oatmeal.jpg'], hanger: '', mannequin: '',
    closeups: { Waist: 'img/lounge-oatmeal-waist.jpg', Neck: 'img/lounge-oatmeal-neck.jpg' } },
  { id: 'lounge-set-grey', group: 'lounge', name: 'Lounge Set', color: 'Grey', swatch: '#b8bab9', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'A waffle-knit top with wide sleeves and matching wide-leg trousers.',
    photos: ['img/lounge-grey-styled.jpg', 'img/lounge-grey-studio.jpg', 'img/lounge-grey.jpg'], hanger: '', mannequin: '',
    closeups: { Waist: 'img/lounge-grey-waist.jpg', Neck: 'img/lounge-grey-neck.jpg' } },
  { id: 'trousers-cream', group: 'trousers', name: 'Wide-Leg Trousers', color: 'Cream', swatch: '#efe6d6', price: null, sizes: null, chest: null, soldOut: false, show: true,
    text: 'Textured wide-leg trousers with a drawstring waist.',
    photos: ['img/trousers-cream-styled.jpg', 'img/trousers-cream-studio.jpg', 'img/trousers-cream-2-studio.jpg', 'img/trousers-cream.jpg'], hanger: '', mannequin: '',
    closeups: { Worn: 'img/trousers-cream-worn.jpg', Hem: 'img/trousers-cream-hem.jpg', Waist: 'img/trousers-cream-waist.jpg' } },
]
