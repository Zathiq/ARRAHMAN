/* AR-RAHMAN CMS – edits /api/admin/content. Every price, package and builder rate on the website comes from here. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const INR = n => n == null || n === '' ? '–' : '₹' + Math.round(Number(n)).toLocaleString('en-IN');
const clone = o => JSON.parse(JSON.stringify(o));
const slug = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 40) || 'item';
const P = {
  dash: 'M3 13h8V3H3zM13 21h8V11h-8zM13 3v6h8V3zM3 21h8v-6H3z', inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z',
  kaaba: 'M4 8l8-4 8 4v11l-8 3-8-3zM4 8l8 3 8-3M12 11v11', tent: 'M3 21L12 3l9 18zM8 21l4-7 4 7', sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  home: 'M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10', info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  up: 'M18 15l-6-6-6 6', down: 'M6 9l6 6 6-6', copy: 'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
  trash: 'M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2', chev: 'M9 18l6-6-6-6', ext: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3',
  save: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8', menu: 'M3 7h18M3 12h18M3 17h18', upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12', dl: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z', play: 'M5 3l14 9-14 9z'
};
const I = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- api ---------- */
async function api(path, opts = {}) {
  const r = await fetch('/api/admin' + path, { credentials: 'same-origin', ...opts, headers: { 'X-Requested-With': 'arh-cms', ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/login') { showLogin(); throw new Error(j.error || 'Please sign in.'); }
  if (!r.ok) throw new Error(j.error || 'Request failed (' + r.status + ')');
  return j;
}
function toast(msg, cls = '') { const t = document.createElement('div'); t.className = 'toast ' + cls; t.textContent = msg; $('#toasts').append(t); setTimeout(() => t.remove(), cls === 'err' ? 6000 : 3200); }

/* ---------- state ---------- */
let D = null, SAVED = '', ENQ = [], VIEW = 'dashboard', TAB = {}, OPEN = new Set(), USER = '';
const dirty = () => JSON.stringify(D) !== SAVED;
const get = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
function set(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k, i) => a[k] ?? (a[k] = /^\d+$/.test(ks[i + 1] ?? last) ? [] : {}), o); t[last] = v; }

/* ---------- field schema ---------- */
const F = (key, label, type = 'text', o = {}) => ({ key, label, type, ...o });
const ICONS = ['heart', 'bus', 'users', 'gift', 'kaaba', 'plane', 'globe', 'doc', 'shield', 'book', 'star', 'hotel', 'moon', 'sun', 'hands', 'food', 'tent', 'clock', 'check'];
const vehOpts = () => (D.builder.vehicles || []).map(v => [v.id, v.name]);
const S = {
  tier: [F('name', 'Package name'), F('id', 'ID (used in links)', 'text', { hint: 'Lower-case, no spaces. e.g. deluxe' }), F('visible', 'Show on website', 'bool'), F('popular', 'Highlight as “Most chosen”', 'bool'),
    F('tagline', 'Tagline', 'text', { wide: true }), F('prices.quad', 'Quad sharing price', 'money'), F('prices.triple', 'Triple sharing price', 'money'), F('prices.double', 'Double sharing price', 'money'),
    F('makkahHotel', 'Makkah hotel'), F('makkahDistance', 'Makkah distance'), F('madinahHotel', 'Madinah hotel'), F('madinahDistance', 'Madinah distance'),
    F('image', 'Card image', 'image'), F('inclusions', 'Inclusions', 'list', { hint: 'One per line' })],
  hajj: [F('name', 'Package name'), F('id', 'ID'), F('visible', 'Show on website', 'bool'), F('featured', 'Highlight as recommended', 'bool'),
    F('price', 'Price per person', 'money'), F('priceNote', 'Price note', 'text', { hint: 'e.g. + taxes' }), F('dates', 'Dates'), F('days', 'Days', 'number'), F('departure', 'Departure'),
    F('makkah', 'Makkah hotel'), F('madinah', 'Madinah hotel'), F('mina', 'Mina zone / category'), F('image', 'Image', 'image'), F('features', 'Features', 'list', { hint: 'One per line' })],
  city: [F('name', 'City'), F('id', 'ID'), F('enabled', 'Offered', 'bool'), F('connecting', 'Connecting flight fare', 'money', { hint: 'Per adult, return. 0 = customer books own flight' }), F('direct', 'Direct flight fare', 'money', { nullable: true, hint: 'Leave blank if no direct flight' })],
  season: [F('name', 'Season name'), F('id', 'ID'), F('hint', 'Short description', 'text', { wide: true }), F('hotelFactor', 'Hotel price multiplier', 'number', { step: 0.05, hint: '1 = normal, 2 = double' }), F('flightFactor', 'Flight price multiplier', 'number', { step: 0.05 })],
  hotel: [F('name', 'Category name'), F('id', 'ID'), F('enabled', 'Offered', 'bool'), F('hotel', 'Hotel(s)'), F('distance', 'Distance to Haram'),
    F('rates.quad', 'Quad · per person / night', 'money'), F('rates.triple', 'Triple · per person / night', 'money'), F('rates.double', 'Double · per person / night', 'money'), F('image', 'Image', 'image')],
  vehicle: [F('name', 'Vehicle'), F('id', 'ID'), F('capacity', 'Seats', 'number'), F('perPerson', 'Priced per person (shared)', 'bool', { hint: 'Off = price is per vehicle' })],
  leg: [F('name', 'Transfer name', 'text', { wide: true }), F('id', 'ID'), F('type', 'Type', 'select', { options: [['required', 'Always included'], ['return', 'Return option (customer picks one)']] }), F('prices', 'Price by vehicle', 'matrix')],
  ziyarah: [F('name', 'Ziyarah name'), F('id', 'ID'), F('desc', 'Description', 'text', { wide: true }), F('image', 'Image', 'image'), F('prices', 'Price by vehicle', 'matrix')],
  meal: [F('name', 'Meal plan'), F('id', 'ID'), F('desc', 'Description'), F('pricePerDay', 'Price per person / day', 'money')],
  extra: [F('name', 'Extra'), F('id', 'ID'), F('desc', 'Description'), F('price', 'Price', 'money'), F('unit', 'Charged', 'select', { options: [['person', 'Per person'], ['booking', 'Per booking']] })],
  branch: [F('name', 'Office name'), F('phone', 'Phone(s)'), F('address', 'Address', 'textarea', { wide: true })],
  stat: [F('label', 'Label'), F('value', 'Number', 'number'), F('suffix', 'Suffix', 'text', { hint: 'e.g. +' })],
  feature: [F('title', 'Title'), F('text', 'Text', 'textarea', { wide: true }), F('image', 'Image', 'image')],
  highlight: [F('title', 'Title'), F('text', 'Text'), F('icon', 'Icon', 'select', { options: ICONS.map(i => [i, i]) })],
  photo: [F('caption', 'Caption'), F('image', 'Photo', 'image')],
  testimonial: [F('name', 'Name'), F('role', 'Detail', 'text', { hint: 'e.g. Umrah pilgrim, 2026' }), F('quote', 'Quote', 'textarea', { wide: true })],
  faq: [F('q', 'Question', 'text', { wide: true }), F('a', 'Answer', 'textarea', { wide: true })],
  service: [F('title', 'Title'), F('text', 'Text'), F('icon', 'Icon', 'select', { options: ICONS.map(i => [i, i]) })],
  reason: [F('title', 'Title'), F('id', 'ID', 'text', { hint: 'Used to link translations' }), F('icon', 'Icon', 'select', { options: ICONS.map(i => [i, i]) }), F('source', 'Source / reference', 'text', { hint: 'e.g. Sahih al-Bukhari 1773' }), F('text', 'Text', 'textarea', { wide: true })],
  video: [F('label', 'Label on the card', 'text', { hint: 'e.g. For brothers' }), F('id', 'ID'), F('title', 'Title'), F('duration', 'Duration', 'text', { hint: 'Optional, e.g. 4:30' }), F('text', 'Short description', 'textarea', { wide: true }), F('poster', 'Cover image', 'image'),
    F('url', 'Video (English / default)', 'video'), F('url_ta', 'Video for Tamil visitors', 'video', { hint: 'Optional – leave blank to show the default video' }), F('url_hi', 'Video for Hindi visitors', 'video', { hint: 'Optional – leave blank to show the default video' })]
};
const ARR = (key, label, item, make, o = {}) => F(key, label, 'array', { item, make, ...o });
const SECTIONS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dash', grp: 'Overview' },
  { id: 'enquiries', label: 'Enquiries', icon: 'inbox' },
  { id: 'umrah', label: 'Umrah packages', icon: 'kaaba', grp: 'Packages', tabs: [
    { label: 'Economy · Deluxe · Premium', custom: 'tiers' },
    { label: 'Package details', cards: [{ title: 'Umrah page', base: 'umrah', fields: [F('title', 'Page title'), F('days', 'Total days', 'number'), F('makkahNights', 'Makkah nights', 'number'), F('madinahNights', 'Madinah nights', 'number'), F('departure', 'Departure city'), F('intro', 'Introduction', 'textarea', { wide: true }), F('batches', 'Upcoming batches', 'list', { hint: 'One per line' })] },
      { title: 'Not included & notes', base: 'umrah', fields: [F('exclusions', 'Not included', 'list'), F('notes', 'Important notes', 'list')] }] },
    { label: 'All tier fields', cards: [{ title: 'Umrah tiers', hint: 'Add a new tier (e.g. “Ramadan special”), reorder, hide or remove tiers.', base: 'umrah', fields: [ARR('tiers', '', S.tier, () => ({ id: '', name: 'New package', visible: false, popular: false, tagline: '', image: '', makkahHotel: '', makkahDistance: '', madinahHotel: '', madinahDistance: '', prices: { quad: 0, triple: 0, double: 0 }, inclusions: [] }), { title: t => t.name, badge: t => t.visible === false ? ['Hidden', ''] : t.popular ? ['Most chosen', 'mag'] : null, sub: t => INR(t.prices?.quad) + ' quad' })] }] }
  ] },
  { id: 'hajj', label: 'Hajj packages', icon: 'tent', cards: [
    { title: 'Hajj page', base: 'hajj', fields: [F('title', 'Page title'), F('intro', 'Introduction', 'textarea', { wide: true }), F('note', 'Price note', 'textarea', { wide: true })] },
    { title: 'Hajj packages', base: 'hajj', fields: [ARR('packages', '', S.hajj, () => ({ id: '', name: 'New package', visible: false, featured: false, price: 0, priceNote: '+ taxes', dates: '', days: 0, departure: '', makkah: '', madinah: '', mina: '', image: '', features: [] }), { title: t => t.name, sub: t => INR(t.price) + ' · ' + (t.dates || ''), badge: t => t.visible === false ? ['Hidden', ''] : t.featured ? ['Featured', 'mag'] : null })] }] },
  { id: 'builder', label: 'Package builder', icon: 'sliders', tabs: [
    { label: 'General', cards: [
      { title: 'Builder', base: 'builder', fields: [F('enabled', 'Show the package builder on the website', 'bool', { wide: true }), F('visa', 'Visa & insurance (per traveller)', 'money'), F('serviceFee', 'Service fee (per traveller)', 'money'), F('roundTo', 'Round total to nearest', 'number', { hint: 'e.g. 100' }), F('disclaimer', 'Disclaimer shown under the total', 'textarea', { wide: true })] },
      { title: 'Children & infants', hint: 'Share of the adult price charged.', base: 'builder', fields: [F('childFlightPct', 'Child flight', 'pct'), F('infantFlightPct', 'Infant flight', 'pct'), F('childHotelPct', 'Child hotel & meals', 'pct')] },
      { title: 'Nights', base: 'builder.nights', fields: [F('makkahMin', 'Makkah – min', 'number'), F('makkahMax', 'Makkah – max', 'number'), F('makkahDefault', 'Makkah – default', 'number'), F('madinahMin', 'Madinah – min', 'number'), F('madinahMax', 'Madinah – max', 'number'), F('madinahDefault', 'Madinah – default', 'number')] },
      { title: 'Travel months', base: 'builder', fields: [F('months', 'Months offered', 'list', { hint: 'One per line' })] }] },
    { label: 'Flights', cards: [{ title: 'Departure cities & fares', base: 'builder', fields: [ARR('cities', '', S.city, () => ({ id: '', name: 'New city', connecting: 0, direct: null, enabled: true }), { title: t => t.name, sub: t => INR(t.connecting) + (t.direct ? ' · direct ' + INR(t.direct) : ''), badge: t => t.enabled === false ? ['Off', ''] : null })] }] },
    { label: 'Seasons', cards: [{ title: 'Seasons', hint: 'Multipliers raise or lower hotel and flight prices for that season.', base: 'builder', fields: [ARR('seasons', '', S.season, () => ({ id: '', name: 'New season', hint: '', hotelFactor: 1, flightFactor: 1 }), { title: t => t.name, sub: t => `hotels ×${t.hotelFactor} · flights ×${t.flightFactor}` })] }] },
    { label: 'Hotels', cards: [
      { title: 'Makkah hotel categories', base: 'builder', fields: [ARR('makkahHotels', '', S.hotel, () => ({ id: '', name: 'New category', hotel: '', distance: '', enabled: true, image: '', rates: { quad: 0, triple: 0, double: 0 } }), { title: t => t.name, sub: t => `${t.hotel || ''} · ${INR(t.rates?.quad)} quad`, badge: t => t.enabled === false ? ['Off', ''] : null })] },
      { title: 'Madinah hotel categories', base: 'builder', fields: [ARR('madinahHotels', '', S.hotel, () => ({ id: '', name: 'New category', hotel: '', distance: '', enabled: true, image: '', rates: { quad: 0, triple: 0, double: 0 } }), { title: t => t.name, sub: t => `${t.hotel || ''} · ${INR(t.rates?.quad)} quad`, badge: t => t.enabled === false ? ['Off', ''] : null })] }] },
    { label: 'Vehicles & transfers', cards: [
      { title: 'Vehicles', hint: 'Adding a vehicle adds a price column to every transfer and ziyarah.', base: 'builder', fields: [ARR('vehicles', '', S.vehicle, () => ({ id: '', name: 'New vehicle', capacity: 4, perPerson: false }), { title: t => t.name, sub: t => (t.perPerson ? 'per person' : 'per vehicle') + ` · ${t.capacity} seats` })] },
      { title: 'Transfers', hint: 'Leave a price blank if that vehicle is not offered.', base: 'builder', fields: [ARR('legs', '', S.leg, () => ({ id: '', type: 'required', name: 'New transfer', prices: {} }), { title: t => t.name, badge: t => t.type === 'return' ? ['Return option', 'gold'] : null })] }] },
    { label: 'Ziyarah', cards: [{ title: 'Ziyarah tours', hint: 'Leave a price blank if that vehicle is not offered.', base: 'builder', fields: [ARR('ziyarah', '', S.ziyarah, () => ({ id: '', name: 'New ziyarah', desc: '', image: '', prices: {} }), { title: t => t.name })] }] },
    { label: 'Meals & extras', cards: [
      { title: 'Meal plans', base: 'builder', fields: [ARR('meals', '', S.meal, () => ({ id: '', name: 'New meal plan', desc: '', pricePerDay: 0 }), { title: t => t.name, sub: t => INR(t.pricePerDay) + ' / day' })] },
      { title: 'Extras', base: 'builder', fields: [ARR('extras', '', S.extra, () => ({ id: '', name: 'New extra', desc: '', price: 0, unit: 'person' }), { title: t => t.name, sub: t => INR(t.price) + ' / ' + (t.unit || 'person') })] }] }
  ] },
  { id: 'home', label: 'Home page', icon: 'home', grp: 'Website', tabs: [
    { label: 'Hero & numbers', cards: [{ title: 'Hero', base: 'settings.hero', fields: [F('eyebrow', 'Small line above title', 'text', { wide: true }), F('title', 'Title'), F('titleAccent', 'Title – second line'), F('text', 'Text', 'textarea', { wide: true }), F('image', 'Background image', 'image')] },
      { title: 'Numbers', base: 'settings', fields: [ARR('stats', '', S.stat, () => ({ label: '', value: 0, suffix: '' }), { title: t => `${t.value}${t.suffix || ''} – ${t.label}` })] }] },
    { label: 'Why Umrah', cards: [{ title: 'Why Umrah matters', hint: 'Shown on the home page after the numbers. Please have an Alim review any change to the religious content and references.', base: 'home.why', fields: [F('eyebrow', 'Small line above title'), F('title', 'Title'), F('intro', 'Introduction', 'textarea', { wide: true }), F('verseArabic', 'Verse – Arabic', 'text', { wide: true }), F('verseText', 'Verse – translation', 'text', { wide: true }), F('verseRef', 'Verse – reference'), F('note', 'Note under the section', 'textarea', { wide: true })] },
      { title: 'Reasons', base: 'home.why', fields: [ARR('reasons', '', S.reason, () => ({ id: '', title: 'New reason', icon: 'star', text: '', source: '' }), { title: t => t.title, sub: t => t.source || '' })] }] },
    { label: 'Why us', cards: [{ title: 'Feature cards', base: 'home', fields: [ARR('features', '', S.feature, () => ({ title: 'New feature', text: '', image: '' }), { title: t => t.title })] },
      { title: 'Highlights', base: 'home', fields: [ARR('highlights', '', S.highlight, () => ({ title: 'New highlight', text: '', icon: 'star' }), { title: t => t.title })] }] },
    { label: 'Journey', cards: [{ title: 'Journey steps', base: 'home', fields: [ARR('journey', '', S.feature, () => ({ title: 'New step', text: '', image: '' }), { title: t => t.title })] }] },
    { label: 'Gallery', cards: [{ title: 'Gallery', hint: 'The first 8 photos are shown.', base: 'home', fields: [ARR('gallery', '', S.photo, () => ({ caption: '', image: '' }), { title: t => t.caption || 'Photo' })] }] },
    { label: 'Testimonials', cards: [{ title: 'Testimonials', hint: 'Only publish real testimonials with the pilgrim’s permission.', base: 'home', fields: [ARR('testimonials', '', S.testimonial, () => ({ name: '', role: '', quote: '' }), { title: t => t.name || 'Testimonial' })] }] },
    { label: 'FAQs', cards: [{ title: 'Frequently asked questions', base: '', fields: [ARR('faqs', '', S.faq, () => ({ q: 'New question', a: '' }), { title: t => t.q })] }] }
  ] },
  { id: 'about', label: 'About page', icon: 'info', cards: [
    { title: 'About', base: 'about', fields: [F('title', 'Title', 'text', { wide: true }), F('motto', 'Motto (Tamil)'), F('mottoEnglish', 'Motto (English)'), F('story', 'Story paragraphs', 'list', { hint: 'One paragraph per line' }), F('image', 'Image', 'image'), F('founder.name', 'Founder name'), F('founder.role', 'Founder role')] },
    { title: 'Services', base: 'about', fields: [ARR('services', '', S.service, () => ({ title: 'New service', text: '', icon: 'star' }), { title: t => t.title })] }] },
  { id: 'videos', label: 'Videos', icon: 'play', cards: [
    { title: 'Your videos', hint: 'Add as many videos as you like (the first 4 are shown on the home page). For each one, paste a YouTube or Vimeo link or upload an MP4 – press Replace to change it, or Remove to take it off. Cards without a video show “Video coming soon”.', base: 'home.videos', fields: [ARR('items', '', S.video, () => ({ id: '', label: 'New video', title: 'New video', text: '', duration: '', poster: '', url: '', url_ta: '', url_hi: '' }), { title: t => (t.label ? t.label + ' – ' : '') + (t.title || ''), badge: t => vidKind(t.url) ? [vidKind(t.url), 'ok'] : ['No video yet', ''], sub: t => [t.url_ta && 'Tamil video', t.url_hi && 'Hindi video'].filter(Boolean).join(' · ') })] },
    { title: 'Section on the home page', base: 'home.videos', fields: [F('enabled', 'Show the video section', 'bool', { wide: true }), F('eyebrow', 'Small line above title'), F('title', 'Title'), F('intro', 'Introduction', 'textarea', { wide: true })] }] },
  { id: 'translations', label: 'Translations', icon: 'globe' },
  { id: 'settings', label: 'Contact & settings', icon: 'gear', cards: [
    { title: 'Contact details', base: 'settings', fields: [F('company', 'Company name', 'text', { wide: true }), F('phone', 'Main phone'), F('phone2', 'Second phone'), F('landline', 'Landline'), F('whatsapp', 'WhatsApp number', 'text', { hint: 'With country code, e.g. +91 93607 64708' }), F('email', 'Email'), F('hours', 'Office hours'), F('address', 'Head office address', 'textarea', { wide: true }), F('mapQuery', 'Map search text', 'text', { wide: true, hint: 'What Google Maps should search for on the contact page' })] },
    { title: 'Announcement bar', base: 'settings.announcement', fields: [F('enabled', 'Show announcement', 'bool', { wide: true }), F('text', 'Text', 'text', { wide: true }), F('linkText', 'Link text'), F('link', 'Link', 'text', { hint: 'e.g. #/hajj or https://…' })] },
    { title: 'Branches', base: 'settings', fields: [ARR('branches', '', S.branch, () => ({ name: 'New office', address: '', phone: '' }), { title: t => t.name })] },
    { title: 'Social media', base: 'settings.social', fields: [F('facebook', 'Facebook URL'), F('instagram', 'Instagram URL'), F('youtube', 'YouTube URL')] }] },
  { id: 'backups', label: 'Backups', icon: 'clock', grp: 'System' },
  { id: 'account', label: 'Account', icon: 'user' }
];

/* ---------- field rendering ---------- */
function fields(list, base) { return `<div class="grid">${list.map(f => field(f, base ? base + '.' + f.key : f.key)).join('')}</div>`; }
function field(f, p) {
  const v = get(D, p), id = 'f_' + p.replace(/\W/g, '_');
  const hint = f.hint ? `<span class="hint">${h(f.hint)}</span>` : '';
  const wide = f.wide || ['list', 'array', 'matrix', 'image', 'textarea'].includes(f.type) ? ' wide' : '';
  const lab = f.label ? `<label for="${id}">${h(f.label)}</label>` : '';
  switch (f.type) {
    case 'bool': return `<div class="f${wide}"><span class="lb">&nbsp;</span><label class="tog"><input type="checkbox" id="${id}" data-p="${p}" data-t="bool" ${v !== false && v != null ? 'checked' : ''}>${h(f.label)}</label>${hint}</div>`;
    case 'textarea': return `<div class="f${wide}">${lab}<textarea class="inp" id="${id}" data-p="${p}" data-t="text">${h(v)}</textarea>${hint}</div>`;
    case 'list': return `<div class="f${wide}">${lab}<textarea class="inp" id="${id}" data-p="${p}" data-t="list" rows="${Math.max(3, (v || []).length + 1)}">${h((v || []).join('\n'))}</textarea>${hint}</div>`;
    case 'number': return `<div class="f${wide}">${lab}<input class="inp" type="number" id="${id}" data-p="${p}" data-t="num" step="${f.step || 1}" value="${v ?? ''}">${hint}</div>`;
    case 'money': return `<div class="f${wide}">${lab}<div class="money"><input class="inp" type="number" min="0" step="100" id="${id}" data-p="${p}" data-t="${f.nullable ? 'numnull' : 'num'}" value="${v ?? ''}" ${f.nullable ? 'placeholder="Not offered"' : ''}></div>${hint}</div>`;
    case 'pct': return `<div class="f${wide}">${lab}<div class="pct"><input class="inp" type="number" min="0" max="200" step="1" id="${id}" data-p="${p}" data-t="pct" value="${v == null ? '' : Math.round(v * 1000) / 10}"></div>${hint}</div>`;
    case 'select': return `<div class="f${wide}">${lab}<select class="inp" id="${id}" data-p="${p}" data-t="text">${f.options.map(([k, l]) => `<option value="${h(k)}" ${k === v ? 'selected' : ''}>${h(l)}</option>`).join('')}</select>${hint}</div>`;
    case 'image': return `<div class="f${wide}">${lab}<div class="img"><div class="pv" style="background-image:url('${h(safeUrl(v))}')"></div><div class="r"><input class="inp" id="${id}" data-p="${p}" data-t="text" value="${h(v)}" placeholder="https://… or upload"><div><button class="btn sm" type="button" data-upload="${p}">${I('upload')} Upload image</button>${v ? `<a class="btn sm ghost" href="${h(safeUrl(v))}" target="_blank" rel="noopener">${I('ext')} Open</a>` : ''}</div></div></div>${hint}</div>`;
    case 'matrix': {
      const vs = D.builder.vehicles || [];
      return `<div class="f wide">${lab}<div class="mxw"><table class="mx"><tr>${vs.map(x => `<th>${h(x.name)}<br><small style="font-weight:400;color:var(--mid)">${x.perPerson ? 'per person' : 'per vehicle'}</small></th>`).join('')}</tr><tr>${vs.map(x => `<td><div class="money"><input class="inp" type="number" min="0" step="100" data-p="${p}.${h(x.id)}" data-t="numnull" value="${v?.[x.id] ?? ''}" placeholder="n/a" aria-label="${h(x.name)}"></div></td>`).join('')}</tr></table></div><span class="hint">Blank = not offered with that vehicle.</span></div>`;
    }
    case 'array': {
      const items = v || [];
      return `<div class="f wide">${lab}<div class="arr">${items.map((it, i) => {
        const ip = p + '.' + i, b = f.badge?.(it), open = OPEN.has(ip);
        return `<details class="item ${it.visible === false || it.enabled === false ? 'hidden' : ''}" data-ip="${ip}" ${open ? 'open' : ''}><summary><svg class="ic chev" viewBox="0 0 24 24"><path d="${P.chev}"/></svg><span class="tt">${h(f.title?.(it) || 'Item ' + (i + 1))}${b ? `<span class="pill ${b[1]}">${h(b[0])}</span>` : ''}${f.sub ? `<small>${h(f.sub(it))}</small>` : ''}</span>
          <span class="tools"><button type="button" title="Move up" data-act="up" data-p="${p}" data-i="${i}" ${i === 0 ? 'disabled' : ''}>${I('up')}</button><button type="button" title="Move down" data-act="down" data-p="${p}" data-i="${i}" ${i === items.length - 1 ? 'disabled' : ''}>${I('down')}</button><button type="button" title="Duplicate" data-act="dup" data-p="${p}" data-i="${i}">${I('copy')}</button><button type="button" class="del" title="Delete" data-act="del" data-p="${p}" data-i="${i}">${I('trash')}</button></span></summary>
          <div class="body">${open ? fields(f.item, ip) : ''}</div></details>`;
      }).join('')}<button class="add" type="button" data-act="add" data-p="${p}" data-key="${f.key}">+ Add</button></div>${hint}</div>`;
    }
    case 'video': return `<div class="f wide">${lab}${videoField(p, v)}${hint}</div>`;
    default: return `<div class="f${wide}">${lab}<input class="inp" id="${id}" data-p="${p}" data-t="text" value="${h(v)}">${hint}</div>`;
  }
}
function uniqueId(arr, base, self) { let id = base || 'item', n = 2; while ((arr || []).some(x => x !== self && x.id === id)) id = base + '-' + n++; return id; }
const vidKind = u => { u = String(u || '').trim(); if (!u) return ''; if (/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)[\w-]{11}/.test(u)) return 'YouTube'; if (/vimeo\.com\/(?:video\/)?\d+/.test(u)) return 'Vimeo'; if (/^(https:\/\/|\/uploads\/)[^\s"'<>]+\.(mp4|webm)(\?[^\s"'<>]*)?$/i.test(u)) return 'Video file'; return ''; };
function videoPreview(u) {
  u = String(u || '').trim(); let m;
  if ((m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/))) return `<img src="https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg" alt="">`;
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return `<iframe src="https://player.vimeo.com/video/${m[1]}" title="Preview" allow="fullscreen"></iframe>`;
  if (vidKind(u) === 'Video file') return `<video src="${h(u)}" controls preload="metadata"></video>`;
  return '';
}
function videoField(p, v) {
  const k = vidKind(v), pv = videoPreview(v);
  return `<div class="vfield"><div class="vprev ${pv ? '' : 'none'}">${pv || `${I('play')}<span>${v ? 'Link not recognised' : 'No video yet'}</span>`}</div>
    <div class="vctl"><div class="vid"><input class="inp" data-p="${p}" data-t="text" value="${h(v)}" placeholder="Paste a YouTube / Vimeo link, or upload an MP4" aria-label="Video link"><span class="pill ${k ? 'ok' : ''}" data-vk>${k || (v ? 'Not recognised' : 'None')}</span></div>
      <div class="vbtns"><button class="btn sm" type="button" data-vupload="${p}">${I('upload')} ${v ? 'Replace with upload' : 'Upload video'}</button>${v ? `${safeUrl(v) ? `<a class="btn sm ghost" href="${h(safeUrl(v))}" target="_blank" rel="noopener">${I('ext')} Open</a>` : ''}<button class="btn sm danger" type="button" data-vremove="${p}">${I('trash')} Remove video</button>` : ''}</div></div></div>`;
}
const safeUrl = u => /^(https?:\/\/|\/(?!\/))/i.test(String(u || '')) ? String(u) : '';
function findArrayField(p) {
  // find the schema of an array field by its path (walk sections)
  let found = null;
  const walk = (list, base) => list.forEach(f => {
    const fp = base ? base + '.' + f.key : f.key;
    if (f.type === 'array') {
      if (fp === p) found = f;
      else if (p.startsWith(fp + '.')) { const idx = p.slice(fp.length + 1).split('.')[0]; walk(f.item, fp + '.' + idx); }
    }
  });
  SECTIONS.forEach(s => [...(s.cards || []), ...(s.tabs || []).flatMap(t => t.cards || [])].forEach(c => walk(c.fields, c.base)));
  return found;
}

/* ---------- views ---------- */
function shell() {
  const newCount = ENQ.filter(e => e.status === 'new').length;
  $('#root').innerHTML = `<div class="app">
    <aside class="side" id="side"><div class="brand"><div class="lg"><div><img src="/img/logo.webp" alt="AR-Rahman Haj Services"></div></div><small>Content manager</small></div>
      <nav>${SECTIONS.map(s => `${s.grp ? `<div class="grp">${s.grp}</div>` : ''}<a data-view="${s.id}" class="${VIEW === s.id ? 'on' : ''}" href="#${s.id}">${I(s.icon)}${s.label}${s.id === 'enquiries' && newCount ? `<span class="n">${newCount}</span>` : ''}</a>`).join('')}</nav>
      <div class="foot">Signed in as <b>${h(USER)}</b><br><a href="/" target="_blank" rel="noopener">View website ↗</a></div></aside>
    <div class="main"><div class="bar"><button class="btn sm menu-btn" id="menuBtn" aria-label="Menu">${I('menu')}</button><h1 id="vtitle"></h1><span class="st" id="st"><i></i><span></span></span><span class="sp"></span>
      <a class="btn sm" id="viewSite" href="/" target="_blank" rel="noopener">${I('ext')} Preview</a><button class="btn" id="revert" type="button">Discard</button><button class="btn pri" id="save" type="button">${I('save')} Save & publish</button></div>
      <div class="content" id="content"></div></div></div>`;
  $('#side nav').addEventListener('click', e => { const a = e.target.closest('[data-view]'); if (!a) return; e.preventDefault(); location.hash = a.dataset.view; });
  $('#menuBtn').addEventListener('click', () => $('#side').classList.toggle('open'));
  $('#save').addEventListener('click', save);
  $('#revert').addEventListener('click', () => { if (confirm('Discard all unsaved changes?')) { D = JSON.parse(SAVED); render(); } });
  const c = $('#content');
  c.addEventListener('input', onInput);
  c.addEventListener('change', onInput);
  c.addEventListener('click', onClick);
  c.addEventListener('toggle', e => { const d = e.target; if (!d.matches?.('details.item')) return; const ip = d.dataset.ip; if (d.open) { OPEN.add(ip); const body = $('.body', d); if (!body.innerHTML) body.innerHTML = fields(findArrayField(ip.replace(/\.\d+$/, '')).item, ip); } else OPEN.delete(ip); }, true);
  status();
}
function status() {
  const d = dirty();
  const st = $('#st'); if (!st) return;
  st.classList.toggle('dirty', d);
  $('span', st).textContent = d ? 'Unsaved changes' : D.updatedAt ? 'Published ' + new Date(D.updatedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'All changes published';
  $('#save').disabled = !d; $('#revert').disabled = !d;
}
function render() {
  if (!$('#content')) shell();
  const sec = SECTIONS.find(s => s.id === VIEW) || SECTIONS[0];
  $$('#side nav a').forEach(a => a.classList.toggle('on', a.dataset.view === sec.id));
  $('#side').classList.remove('open');
  $('#vtitle').textContent = sec.label;
  const c = $('#content'), y = scrollY;
  if (sec.id === 'dashboard') c.innerHTML = vDashboard();
  else if (sec.id === 'enquiries') c.innerHTML = vEnquiries();
  else if (sec.id === 'backups') { c.innerHTML = '<div class="empty">Loading backups…</div>'; vBackups(); }
  else if (sec.id === 'account') c.innerHTML = vAccount();
  else if (sec.id === 'translations') c.innerHTML = vTranslations();
  else {
    let body = '';
    if (sec.tabs) {
      const t = TAB[sec.id] || 0;
      body = `<div class="tabs" role="tablist">${sec.tabs.map((x, i) => `<button type="button" role="tab" data-tab="${i}" class="${i === t ? 'on' : ''}">${h(x.label)}</button>`).join('')}</div>`;
      const tab = sec.tabs[t];
      body += tab.custom === 'tiers' ? vTiers() : cards(tab.cards);
    } else body = cards(sec.cards);
    if (sec.id === 'builder' && !D.builder.enabled) body = `<div class="warnbox">The package builder is currently <b>hidden</b> on the website. Turn it on under General.</div>` + body;
    c.innerHTML = body;
  }
  scrollTo(0, y);
  status();
}
const cards = list => list.map(c => `<section class="card"><h3>${h(c.title)}</h3>${c.hint ? `<p class="hint">${h(c.hint)}</p>` : '<div style="height:12px"></div>'}${fields(c.fields, c.base)}</section>`).join('');
function vTiers() {
  const tiers = D.umrah.tiers || [];
  return `<p class="hint" style="color:var(--mid);margin:0 0 16px">These are the packages shown on the Home and Umrah pages. Change prices here and press <b>Save & publish</b>. To add, remove or reorder tiers use “All tier fields”.</p>
  <div class="tiers">${tiers.map((t, i) => {
    const p = 'umrah.tiers.' + i;
    return `<div class="tier ${t.popular ? 'pop' : ''}"><div class="ph" style="background-image:url('${h(safeUrl(t.image))}')"><h3>${h(t.name)}</h3><div class="tg">${t.visible === false ? '<span class="pill">Hidden</span>' : '<span class="pill ok">Live</span>'}${t.popular ? '<span class="pill mag">Most chosen</span>' : ''}</div></div>
      <div class="bd">${['quad', 'triple', 'double'].map(o => `<div class="row"><label for="tp${i}${o}">${o[0].toUpperCase() + o.slice(1)}</label><div class="money"><input class="inp" id="tp${i}${o}" type="number" min="0" step="500" data-p="${p}.prices.${o}" data-t="num" value="${t.prices?.[o] ?? ''}"></div></div>`).join('')}
        <div class="row"><label for="tm${i}">Makkah</label><input class="inp" id="tm${i}" data-p="${p}.makkahHotel" data-t="text" value="${h(t.makkahHotel)}"></div>
        <div class="row"><label for="td${i}">Madinah</label><input class="inp" id="td${i}" data-p="${p}.madinahHotel" data-t="text" value="${h(t.madinahHotel)}"></div>
        <div class="fl"><label class="tog"><input type="checkbox" data-p="${p}.visible" data-t="bool" ${t.visible !== false ? 'checked' : ''}>Show</label><label class="tog"><input type="checkbox" data-p="${p}.popular" data-t="bool" ${t.popular ? 'checked' : ''}>Most chosen</label></div>
      </div></div>`;
  }).join('')}</div>
  <section class="card"><h3>Package builder hotel rates</h3><p class="hint">The “Customise” builder uses its own per-night hotel rates. Edit them in Package builder → Hotels.</p><a class="btn sm" href="#builder" data-gotab="3">Open builder hotel rates</a></section>`;
}
function vDashboard() {
  const n = s => ENQ.filter(e => e.status === s).length;
  const week = ENQ.filter(e => Date.now() - new Date(e.at) < 7 * 864e5).length;
  const tiers = (D.umrah.tiers || []).filter(t => t.visible !== false);
  return `<div class="kpis"><div class="kpi mag"><small>New enquiries</small><b>${n('new')}</b></div><div class="kpi"><small>Last 7 days</small><b>${week}</b></div><div class="kpi"><small>Booked</small><b>${n('booked')}</b></div><div class="kpi"><small>Live Umrah tiers</small><b>${tiers.length}</b></div></div>
  <section class="card"><h3>Current Umrah prices</h3><p class="hint">Per person, quad / triple / double sharing.</p><div class="mxw"><table class="mx"><tr><th>Package</th><th>Quad</th><th>Triple</th><th>Double</th><th>Status</th></tr>${(D.umrah.tiers || []).map(t => `<tr><td><b>${h(t.name)}</b></td><td>${INR(t.prices?.quad)}</td><td>${INR(t.prices?.triple)}</td><td>${INR(t.prices?.double)}</td><td>${t.visible === false ? '<span class="pill">Hidden</span>' : '<span class="pill ok">Live</span>'}</td></tr>`).join('')}</table></div></section>
  <div class="qlinks">${[['umrah', 'kaaba', 'Edit Umrah prices', 'Economy, Deluxe & Premium'], ['builder', 'sliders', 'Package builder rates', 'Flights, hotels, vehicles, ziyarah'], ['hajj', 'tent', 'Hajj packages', 'Prices, dates & hotels'], ['videos', 'play', 'Videos', 'Add or change the home page videos'], ['enquiries', 'inbox', 'Enquiries', 'Quotes and callback requests'], ['settings', 'gear', 'Contact & announcement', 'Phone, WhatsApp, offices']].map(([v, ic, t, s]) => `<a href="#${v}">${`<span class="ib">${I(ic)}</span>`}<span>${t}<small>${s}</small></span></a>`).join('')}</div>`;
}
let EQF = { s: 'all', q: '' };
function vEnquiries() {
  const q = EQF.q.toLowerCase();
  const list = ENQ.filter(e => (EQF.s === 'all' || e.status === EQF.s) && (!q || JSON.stringify(e).toLowerCase().includes(q)));
  return `<div class="filters"><select class="inp" data-eqf="s">${['all', 'new', 'contacted', 'booked', 'closed'].map(s => `<option value="${s}" ${EQF.s === s ? 'selected' : ''}>${s === 'all' ? 'All statuses' : s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select><input class="inp" data-eqf="q" placeholder="Search name, phone, package…" value="${h(EQF.q)}" style="min-width:260px"><span style="flex:1"></span><button class="btn sm" type="button" data-act="reloadEq">Refresh</button><button class="btn sm" type="button" data-act="csv">${I('dl')} Export CSV</button></div>
  ${list.length ? list.map(e => `<details class="eq"><summary><span><b>${h(e.name)}</b><small>${new Date(e.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></span><span><a href="tel:${h(e.phone.replace(/[^\d+]/g, ''))}">${h(e.phone)}</a><small>${h(e.email)}</small></span><span>${h(e.interest || e.type)}${e.quote ? `<small>Quote ${INR(e.quote.total)}</small>` : ''}</span><span>${h(e.travellers) || '–'}</span><span><span class="pill st-${h(e.status)}">${h(e.status)}</span></span></summary>
    <div class="bd"><div>${e.message ? `<p><b>Message</b></p><pre>${h(e.message)}</pre>` : ''}${e.quote ? `<p><b>Quote – ${INR(e.quote.total)} (≈ ${INR(e.quote.perPerson)} per person)</b></p><pre>${h(e.quote.lines.join('\n'))}</pre>` : ''}${!e.message && !e.quote ? '<p style="color:var(--mid)">No message.</p>' : ''}</div>
      <div><div class="f" style="margin-bottom:12px"><label>Status</label><select class="inp" data-eq="${h(e.id)}" data-k="status">${['new', 'contacted', 'booked', 'closed'].map(s => `<option ${e.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <div class="f" style="margin-bottom:12px"><label>Internal note</label><textarea class="inp" data-eq="${h(e.id)}" data-k="note">${h(e.note)}</textarea></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${h(e.phone.replace(/\D/g, '').replace(/^0/, '91').replace(/^(\d{10})$/, '91$1'))}">WhatsApp</a><button class="btn sm danger" type="button" data-act="delEq" data-id="${h(e.id)}">${I('trash')} Delete</button></div></div></div></details>`).join('') : `<div class="empty">${ENQ.length ? 'No enquiries match this filter.' : 'No enquiries yet. Enquiries and quote requests from the website will appear here.'}</div>`}`;
}
async function vBackups() {
  try {
    const list = await api('/backups');
    $('#content').innerHTML = `<section class="card"><h3>Automatic backups</h3><p class="hint">A copy is saved every time you publish. The last 30 are kept. Restoring publishes that version immediately.</p>${list.length ? `<table class="mx"><tr><th>Saved</th><th>Size</th><th></th></tr>${list.map(b => { const m = b.name.match(/content-(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)/); return `<tr><td>${m ? new Date(`${m[1]}T${m[2]}:${m[3]}:00Z`).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : h(b.name)}</td><td>${Math.round(b.size / 1024)} KB</td><td style="text-align:right"><button class="btn sm" type="button" data-act="restore" data-name="${h(b.name)}">Restore</button></td></tr>`; }).join('')}</table>` : '<div class="empty">No backups yet – one is made the first time you publish.</div>'}</section>
    <section class="card"><h3>Export & import</h3><p class="hint">Download all website content as a file, or load one you exported earlier (you can review it before publishing).</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="button" data-act="export">${I('dl')} Download content</button><button class="btn" type="button" data-act="import">${I('upload')} Load from file</button></div></section>`;
  } catch (e) { $('#content').innerHTML = `<div class="empty">${h(e.message)}</div>`; }
}
const vAccount = () => `<section class="card" style="max-width:520px"><h3>Change password</h3><p class="hint">Use at least 10 characters. Changing it signs out every other session.</p>
  <form id="pwf" class="grid" style="grid-template-columns:1fr"><div class="f"><label for="pw1">Current password</label><input class="inp" id="pw1" type="password" autocomplete="current-password" required></div><div class="f"><label for="pw2">New password</label><input class="inp" id="pw2" type="password" autocomplete="new-password" minlength="10" required></div><div class="f"><label for="pw3">Repeat new password</label><input class="inp" id="pw3" type="password" autocomplete="new-password" minlength="10" required></div><div><button class="btn pri" type="submit">Update password</button></div></form></section>
  <section class="card" style="max-width:520px"><h3>Sign out</h3><p class="hint">Signed in as ${h(USER)}.</p><button class="btn" type="button" data-act="logout">Sign out</button></section>`;

/* ---------- events ---------- */
function onInput(e) {
  const t = e.target;
  if (t.dataset.eqf) { EQF[t.dataset.eqf] = t.value; if (e.type === 'input' || t.tagName === 'SELECT') { const pos = t.selectionStart; render(); const n = $(`[data-eqf="${t.dataset.eqf}"]`); n?.focus(); if (pos != null && n?.setSelectionRange) n.setSelectionRange(pos, pos); } return; }
  if (t.dataset.eq) { if (e.type === 'change') updEq(t.dataset.eq, { [t.dataset.k]: t.value }); return; }
  if (t.dataset.trf) { TRF[t.dataset.trf] = t.value; if (e.type === 'change' || t.tagName === 'SELECT') { render(); $(`[data-trf="${t.dataset.trf}"]`)?.focus(); } return; }
  if (t.dataset.tp) {
    const lang = t.dataset.tl, path = t.dataset.tp, isList = t.dataset.t === 'list';
    D.translations = D.translations || {}; const T = D.translations[lang] = D.translations[lang] || {};
    const v = isList ? t.value.split('\n').map(x => x.trim()) : t.value;
    const empty = isList ? !v.some(Boolean) : !v.trim();
    if (empty) delete T[path]; else T[path] = isList ? v.filter((x, i, a) => x || a.slice(i).some(Boolean)) : v;
    t.closest('.trow')?.classList.toggle('miss', empty);
    if (e.type === 'change') { const pr = $('#trprog'); if (pr) pr.outerHTML = trProgress(lang); }
    return status();
  }
  const p = t.dataset.p; if (!p) return;
  const ty = t.dataset.t; let v;
  if (ty === 'bool') v = t.checked;
  else if (ty === 'num') v = t.value === '' ? 0 : Number(t.value);
  else if (ty === 'numnull') v = t.value === '' ? null : Number(t.value);
  else if (ty === 'pct') v = t.value === '' ? 0 : Math.round(Number(t.value) * 10) / 1000;
  else if (ty === 'list') v = t.value.split('\n').map(x => x.trim()).filter(Boolean);
  else v = t.value;
  set(D, p, v);
  // keep auto IDs in step with the name until someone sets the ID by hand
  const nm = p.match(/^(.*\.\d+)\.(name|title)$/);
  if (nm) { const it = get(D, nm[1]), arr = get(D, nm[1].replace(/\.\d+$/, '')); if (it && 'id' in it && (it.id === '' || it._autoId)) { it.id = uniqueId(arr, slug(v), it); it._autoId = true; const idIn = $(`[data-p="${nm[1]}.id"]`); if (idIn) idIn.value = it.id; } }
  const idm = p.match(/^(.*\.\d+)\.id$/); if (idm) { const it = get(D, idm[1]); if (it) delete it._autoId; }  if (ty === 'text' && t.closest('.vid') && e.type === 'change') { const fld = t.closest('.vfield'); if (fld) fld.outerHTML = videoField(p, v); }
  else if (ty === 'text' && t.closest('.vid')) { const k = vidKind(v), pill = t.closest('.vid').querySelector('[data-vk]'); pill.textContent = k || (v ? 'Not recognised' : 'None'); pill.className = 'pill ' + (k ? 'ok' : ''); }
  if (/\.image$|^settings\.hero\.image$/.test(p) || t.closest('.img')) { const pv = t.closest('.img')?.querySelector('.pv'); if (pv) pv.style.backgroundImage = `url('${safeUrl(v).replace(/'/g, '%27')}')`; }
  // refresh the summary line of the array item being edited
  const item = t.closest('details.item');
  if (item && e.type === 'change') { const ap = item.dataset.ip.replace(/\.\d+$/, ''), f = findArrayField(ap), it = get(D, item.dataset.ip); if (f && it) { const b = f.badge?.(it); $('.tt', item).innerHTML = `${h(f.title?.(it) || '')}${b ? `<span class="pill ${b[1]}">${h(b[0])}</span>` : ''}${f.sub ? `<small>${h(f.sub(it))}</small>` : ''}`; item.classList.toggle('hidden', it.visible === false || it.enabled === false); } }
  if (e.type === 'change' && /^builder\.vehicles\.\d+\.(name|id|perPerson)$/.test(p)) { /* matrix headers depend on vehicles */ }
  status();
}
async function onClick(e) {
  const tab = e.target.closest('[data-tab]'); if (tab) { TAB[VIEW] = Number(tab.dataset.tab); scrollTo(0, 0); return render(); }
  const gt = e.target.closest('[data-gotab]'); if (gt) { TAB.builder = Number(gt.dataset.gotab); }
  const up = e.target.closest('[data-upload]'); if (up) return upload(up.dataset.upload);
  const vu = e.target.closest('[data-vupload]'); if (vu) return uploadVideo(vu.dataset.vupload);
  const vr = e.target.closest('[data-vremove]'); if (vr) { if (!confirm('Remove this video? The card will show “Video coming soon” until you add another. You can still discard before publishing.')) return; set(D, vr.dataset.vremove, ''); render(); return toast('Video removed – press Save & publish to update the website'); }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const act = a.dataset.act;
  if (['up', 'down', 'dup', 'del', 'add'].includes(act)) {
    e.preventDefault(); e.stopPropagation();
    const p = a.dataset.p, arr = get(D, p) || (set(D, p, []), get(D, p)), i = Number(a.dataset.i);
    if (act === 'add') { const f = findArrayField(p), it = f.make(); if ('id' in it) { it.id = uniqueId(arr, slug(it.name || it.title), it); it._autoId = true; } arr.push(it); }
    if (act === 'del') { const it = arr[i]; if (!confirm(`Delete “${it?.name || it?.title || it?.caption || it?.q || 'this item'}”? You can still discard before publishing.`)) return; arr.splice(i, 1); }
    if (act === 'dup') { const c = clone(arr[i]); if (c.name) c.name += ' (copy)'; if ('id' in c) { c.id = uniqueId(arr, slug(c.name || c.title), c); c._autoId = true; } arr.splice(i + 1, 0, c); }
    if (act === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    if (act === 'down' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    // open-state indexes move with the items; simplest is to reset those under this array
    [...OPEN].filter(x => x.startsWith(p + '.')).forEach(x => OPEN.delete(x));
    if (act === 'add') OPEN.add(p + '.' + (arr.length - 1));
    if (act === 'dup') OPEN.add(p + '.' + (i + 1));
    return render();
  }
  if (act === 'csv') return csv();
  if (act === 'reloadEq') { await loadEnq(); return render(); }
  if (act === 'delEq') { if (!confirm('Delete this enquiry permanently? This cannot be undone.')) return; try { await api('/enquiries/' + a.dataset.id, { method: 'DELETE' }); ENQ = ENQ.filter(x => x.id !== a.dataset.id); toast('Enquiry deleted'); shell(); render(); } catch (err) { toast(err.message, 'err'); } return; }
  if (act === 'restore') { if (dirty() && !confirm('You have unsaved changes that will be lost. Continue?')) return; if (!confirm('Restore this backup and publish it now?')) return; try { await api('/backups/' + encodeURIComponent(a.dataset.name) + '/restore', { method: 'POST' }); await loadContent(); toast('Backup restored and published', 'ok'); render(); } catch (err) { toast(err.message, 'err'); } return; }
  if (act === 'export') { const b = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' }); const u = URL.createObjectURL(b); const l = document.createElement('a'); l.href = u; l.download = 'arrahman-content-' + new Date().toISOString().slice(0, 10) + '.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); return; }
  if (act === 'import') { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json,.json'; inp.onchange = async () => { try { const j = JSON.parse(await inp.files[0].text()); if (!j.umrah || !j.builder || !j.settings) throw new Error('This file is not a website content export.'); D = j; render(); toast('Loaded – review, then Save & publish'); } catch (err) { toast(err.message, 'err'); } }; inp.click(); return; }
  if (act === 'logout') { await api('/logout', { method: 'POST' }).catch(() => {}); return showLogin(); }
}
async function updEq(id, patch) {
  try { await api('/enquiries/' + id, { method: 'PATCH', body: JSON.stringify(patch) }); const e = ENQ.find(x => x.id === id); Object.assign(e, patch); toast('Saved'); if (patch.status) { const sum = $(`[data-eq="${CSS.escape(id)}"]`).closest('details').querySelector('summary .pill'); sum.className = 'pill st-' + patch.status; sum.textContent = patch.status; const n = $('[data-view=enquiries] .n'); const c = ENQ.filter(x => x.status === 'new').length; if (n) n.textContent = c || ''; if (n && !c) n.remove(); } } catch (err) { toast(err.message, 'err'); }
}
function csv() {
  const rows = [['Date', 'Status', 'Name', 'Phone', 'Email', 'Interested in', 'Travellers', 'Message', 'Quote total', 'Quote per person', 'Quote details', 'Note']].concat(ENQ.map(e => [e.at, e.status, e.name, e.phone, e.email, e.interest, e.travellers, e.message, e.quote?.total || '', e.quote?.perPerson || '', (e.quote?.lines || []).join(' | '), e.note || '']));
  const esc = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const b = new Blob(['\ufeff' + rows.map(r => r.map(esc).join(',')).join('\r\n')], { type: 'text/csv' });
  const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = 'enquiries-' + new Date().toISOString().slice(0, 10) + '.csv'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function upload(p) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp';
  inp.onchange = async () => {
    const file = inp.files[0]; if (!file) return;
    toast('Uploading…');
    try {
      const data = await shrink(file);
      const r = await api('/upload', { method: 'POST', body: JSON.stringify({ data }) });
      set(D, p, r.url); render(); toast('Image uploaded – remember to Save & publish', 'ok');
    } catch (err) { toast(err.message, 'err'); }
  };
  inp.click();
}
function shrink(file) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const max = 2200, k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
      res(cv.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', .86));
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Could not read that image.')); };
    img.src = u;
  });
}

function uploadVideo(p) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'video/mp4,video/webm';
  inp.onchange = () => {
    const file = inp.files[0]; if (!file) return;
    if (!['video/mp4', 'video/webm'].includes(file.type)) return toast('Choose an MP4 or WebM video.', 'err');
    if (file.size > 200e6) return toast('Videos must be under 200 MB. For longer videos, upload to YouTube and paste the link.', 'err');
    const tst = document.createElement('div'); tst.className = 'toast'; tst.textContent = 'Uploading video… 0%'; $('#toasts').append(tst);
    const x = new XMLHttpRequest();
    x.open('POST', '/api/admin/upload-video'); x.setRequestHeader('X-Requested-With', 'arh-cms'); x.setRequestHeader('Content-Type', file.type);
    x.upload.onprogress = ev => { if (ev.lengthComputable) tst.textContent = `Uploading video… ${Math.round(ev.loaded / ev.total * 100)}%`; };
    x.onload = () => { tst.remove(); let j = {}; try { j = JSON.parse(x.responseText); } catch { }
      if (x.status === 401) return showLogin();
      if (x.status >= 400 || !j.url) return toast(j.error || 'Upload failed.', 'err');
      set(D, p, j.url); render(); toast('Video uploaded – remember to Save & publish', 'ok'); };
    x.onerror = () => { tst.remove(); toast('Upload failed – check your connection.', 'err'); };
    x.send(file);
  };
  inp.click();
}

/* ---------- translations (Tamil / Hindi) ---------- */
// Same rules as the website (site.js → localize): text fields and lists, array items addressed by [id] or [index].
const TKEYS = new Set(['title', 'titleAccent', 'eyebrow', 'text', 'intro', 'name', 'tagline', 'hotel', 'makkahHotel', 'madinahHotel', 'makkah', 'madinah', 'distance', 'makkahDistance', 'madinahDistance', 'label', 'caption', 'hint', 'desc', 'q', 'a', 'note', 'priceNote', 'dates', 'departure', 'mina', 'role', 'linkText', 'hours', 'address', 'disclaimer', 'mottoEnglish', 'verseText', 'verseRef', 'source', 'quote', 'duration']);
const LKEYS = new Set(['inclusions', 'exclusions', 'notes', 'batches', 'months', 'features', 'story']);
const TSKIP = new Set(['translations', 'updatedAt', 'prices', 'rates', 'nights', 'social', 'languages']);
const TGROUPS = { settings: 'Contact, hero & announcement', home: 'Home page', umrah: 'Umrah packages', hajj: 'Hajj packages', builder: 'Package builder', about: 'About page', faqs: 'FAQs' };
const LANGS = [['ta', 'Tamil · தமிழ்'], ['hi', 'Hindi · हिन्दी']];
let TRF = { show: 'all', q: '' };
function tEntries() {
  const out = [];
  const walk = (o, path, grp) => {
    for (const [k, v] of Object.entries(o || {})) {
      if (TSKIP.has(k) || v == null) continue;
      const p = path ? path + '.' + k : k, g = grp || k;
      if (typeof v === 'string') { if (TKEYS.has(k) && v.trim()) out.push({ path: p, en: v, grp: g }); }
      else if (Array.isArray(v)) {
        if (v.every(x => typeof x === 'string')) { if (LKEYS.has(k) && v.length) out.push({ path: p, en: v, grp: g, list: true }); }
        else { const byId = v.some(x => x && x.id != null && x.id !== ''); v.forEach((x, i) => { if (x && typeof x === 'object') walk(x, `${p}[${byId ? x.id : i}]`, g); }); }
      } else if (typeof v === 'object') walk(v, p, g);
    }
  };
  walk(D, '', '');
  return out;
}
function trProgress(lang) {
  const all = tEntries(), T = (D.translations || {})[lang] || {};
  const done = all.filter(e => T[e.path] != null).length, pct = all.length ? Math.round(done / all.length * 100) : 0;
  return `<div id="trprog" class="trprog"><div><b>${done}</b> of ${all.length} texts translated</div><div class="bar"><i style="width:${pct}%"></i></div><span>${pct}%</span></div>`;
}
function vTranslations() {
  const li = TAB.translations || 0, lang = LANGS[li][0], T = (D.translations || {})[lang] || {};
  const q = TRF.q.toLowerCase();
  const all = tEntries().filter(e => (TRF.show === 'all' || T[e.path] == null) && (!q || (e.path + ' ' + [].concat(e.en).join(' ') + ' ' + [].concat(T[e.path] || '').join(' ')).toLowerCase().includes(q)));
  const nice = p => p.replace(/^[^.[]+\.?/, '').replace(/\[([^\]]+)\]/g, ' › $1').replace(/\./g, ' › ') || p;
  const groups = {}; all.forEach(e => (groups[e.grp] = groups[e.grp] || []).push(e));
  return `<div class="tabs" role="tablist">${LANGS.map(([k, l], i) => `<button type="button" role="tab" data-tab="${i}" class="${i === li ? 'on' : ''}">${h(l)}</button>`).join('')}</div>
  <section class="card"><h3>Languages on the website</h3><p class="hint">Visitors switch language at the top of every page. Any text left blank here is shown in English. Button and menu labels are translated already.</p>
    <div class="grid"><div class="f"><label class="tog"><input type="checkbox" data-p="settings.languages.ta" data-t="bool" ${D.settings.languages?.ta !== false ? 'checked' : ''}>Show Tamil</label></div><div class="f"><label class="tog"><input type="checkbox" data-p="settings.languages.hi" data-t="bool" ${D.settings.languages?.hi !== false ? 'checked' : ''}>Show Hindi</label></div></div>
    ${trProgress(lang)}<p class="hint" style="margin-top:10px">If you rename an item’s ID, re-enter its translations. Please have a native speaker review the translations before going live.</p></section>
  <div class="filters"><select class="inp" data-trf="show"><option value="all" ${TRF.show === 'all' ? 'selected' : ''}>All texts</option><option value="missing" ${TRF.show === 'missing' ? 'selected' : ''}>Not translated yet</option></select><input class="inp" data-trf="q" placeholder="Search English or ${h(LANGS[li][1].split(' · ')[0])} text…" value="${h(TRF.q)}" style="min-width:280px"></div>
  ${Object.keys(groups).length ? Object.entries(groups).map(([g, list]) => `<section class="card"><h3>${h(TGROUPS[g] || g)} <small style="color:var(--mid);font-weight:500">· ${list.length}</small></h3>${list.map(e => {
    const v = T[e.path], miss = v == null;
    return `<div class="trow ${miss ? 'miss' : ''}"><div class="en"><small>${h(nice(e.path))}</small>${e.list ? `<ul>${e.en.map(x => `<li>${h(x)}</li>`).join('')}</ul>` : `<p>${h(e.en)}</p>`}</div>
      <div><textarea class="inp" lang="${lang}" data-tp="${h(e.path)}" data-tl="${lang}" ${e.list ? 'data-t="list"' : ''} rows="${e.list ? Math.max(3, e.en.length) : Math.min(6, Math.max(1, Math.ceil(String(e.en).length / 70)))}" placeholder="${e.list ? 'One per line, in the same order' : 'Leave blank to show English'}" aria-label="${h(LANGS[li][1])}: ${h(nice(e.path))}">${h(e.list ? [].concat(v || []).join('\n') : v || '')}</textarea></div></div>`;
  }).join('')}</section>`).join('') : '<div class="empty">Nothing matches this filter.</div>'}`;
}

/* ---------- validation & save ---------- */
function prepare() {
  const errs = [];
  const ids = (arr, label, auto = true) => {
    const seen = new Set();
    (arr || []).forEach(x => { if (auto && !x.id) { let base = slug(x.name || x.title), id = base, n = 2; while (seen.has(id) || (arr || []).some(y => y !== x && y.id === id)) id = base + '-' + n++; x.id = id; } x.id = slug(x.id); if (seen.has(x.id)) errs.push(`${label}: two items share the ID “${x.id}”.`); seen.add(x.id); });
  };
  ids(D.umrah.tiers, 'Umrah tiers'); ids(D.hajj.packages, 'Hajj packages');
  const b = D.builder;
  ['cities', 'seasons', 'makkahHotels', 'madinahHotels', 'vehicles', 'legs', 'ziyarah', 'meals', 'extras'].forEach(k => ids(b[k], 'Builder ' + k));
  if (!b.seasons.length) errs.push('Add at least one season.');
  if (!b.vehicles.length) errs.push('Add at least one vehicle.');
  if (!b.meals.length) errs.push('Add at least one meal plan.');
  const n = b.nights; if (n.makkahMin > n.makkahMax || n.madinahMin > n.madinahMax) errs.push('Nights: the minimum is larger than the maximum.');
  n.makkahDefault = Math.min(n.makkahMax, Math.max(n.makkahMin, n.makkahDefault)); n.madinahDefault = Math.min(n.madinahMax, Math.max(n.madinahMin, n.madinahDefault));
  (D.umrah.tiers || []).forEach(t => ['quad', 'triple', 'double'].forEach(o => { if (!(Number(t.prices?.[o]) >= 0)) errs.push(`${t.name}: ${o} price is not a number.`); }));
  return errs;
}
async function save() {
  const errs = prepare();
  if (errs.length) { toast(errs[0], 'err'); return; }
  const btn = $('#save'); btn.disabled = true; btn.lastChild.textContent = ' Publishing…';
  try {
    const r = await api('/content', { method: 'PUT', body: JSON.stringify(D, (k, v) => k === '_autoId' ? undefined : v) });
    D = JSON.parse(JSON.stringify(D, (k, v) => k === '_autoId' ? undefined : v)); D.updatedAt = r.updatedAt; SAVED = JSON.stringify(D); toast('Published – the website is updated', 'ok'); render();
  } catch (err) { toast(err.message, 'err'); }
  btn.lastChild.textContent = ' Save & publish'; status();
}

/* ---------- auth & boot ---------- */
function showLogin() {
  $('#root').innerHTML = `<div class="login"><form id="lf"><div class="lg"><img src="/img/logo.webp" alt="AR-Rahman Haj Services"></div><h1>Content manager</h1>
    <div class="grid" style="grid-template-columns:1fr"><div class="f"><label for="lu">Username</label><input class="inp" id="lu" autocomplete="username" required value="admin"></div><div class="f"><label for="lp">Password</label><input class="inp" id="lp" type="password" autocomplete="current-password" required></div></div>
    <button class="btn pri" style="width:100%;justify-content:center;margin-top:18px;padding:12px" type="submit">Sign in</button><div class="err" id="lerr" role="alert"></div></form></div>`;
  $('#lp').focus();
  $('#lf').addEventListener('submit', async e => {
    e.preventDefault();
    try { const r = await api('/login', { method: 'POST', body: JSON.stringify({ user: $('#lu').value, password: $('#lp').value }) }); USER = r.user; await start(); }
    catch (err) { const el = $('#lerr'); el.textContent = err.message; el.classList.add('on'); }
  });
}
async function loadContent() { D = await api('/content'); SAVED = JSON.stringify(D); }
async function loadEnq() { ENQ = await api('/enquiries'); }
async function start() {
  await Promise.all([loadContent(), loadEnq()]);
  VIEW = (location.hash.slice(1) || 'dashboard'); if (!SECTIONS.find(s => s.id === VIEW)) VIEW = 'dashboard';
  shell(); render();
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'pwf') return; e.preventDefault();
  const [a, b, c] = ['#pw1', '#pw2', '#pw3'].map(s => $(s).value);
  if (b !== c) return toast('The new passwords do not match.', 'err');
  try { await api('/password', { method: 'POST', body: JSON.stringify({ current: a, next: b }) }); toast('Password updated', 'ok'); e.target.reset(); } catch (err) { toast(err.message, 'err'); }
});
addEventListener('hashchange', () => { if (!D) return; const v = location.hash.slice(1) || 'dashboard'; if (SECTIONS.find(s => s.id === v)) { VIEW = v; scrollTo(0, 0); render(); } });
addEventListener('beforeunload', e => { if (D && dirty()) { e.preventDefault(); e.returnValue = ''; } });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 's' && D) { e.preventDefault(); if (dirty()) save(); } });
api('/me').then(r => { USER = r.user; return start(); }).catch(() => { if (!$('#lf')) showLogin(); });
})();
