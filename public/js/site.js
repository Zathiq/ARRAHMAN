/* AR-RAHMAN HAJ SERVICES – public website. All content comes from /api/content (edited in the CMS).
   Languages: English, Tamil, Hindi. Labels live in /js/i18n.js; page content is translated in CMS → Translations. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = u => { u = String(u || '').trim(); return /^(https?:\/\/|\/(?!\/))/i.test(u) ? h(u) : ''; };
const link = u => { u = String(u || '').trim(); return /^(#\/|https?:\/\/|\/(?!\/)|tel:|mailto:)/i.test(u) ? h(u) : '#/'; };
const INR = n => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
const digits = s => String(s || '').replace(/\D/g, '');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
let RAW = null, EN = null, C = null; // RAW = content from the server, EN = English, C = current language

/* ---------- languages ---------- */
const DICT = window.ARH_I18N || { en: {} };
const LANGS = ['en', 'ta', 'hi'];
let LANG = 'en';
const tr = (k, v = {}) => String(DICT[LANG]?.[k] ?? DICT.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');   // raw text
const t = (k, v = {}) => h(DICT[LANG]?.[k] ?? DICT.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');      // HTML-safe; vars must already be safe
const tt = (k, v) => t(k, v).replace(/\*([^*]+)\*/g, '<em>$1</em>');
function setPath(obj, p, v) {
  const segs = p.split('.'); let o = obj;
  for (let i = 0; i < segs.length && o; i++) {
    const m = /^([^[\]]+)(?:\[([^\]]+)\])?$/.exec(segs[i]); if (!m) return;
    const last = i === segs.length - 1;
    if (m[2] == null) {
      if (last) {
        if (typeof o[m[1]] === 'string' && typeof v === 'string' && v.trim()) o[m[1]] = v;
        else if (Array.isArray(o[m[1]]) && Array.isArray(v)) o[m[1]] = o[m[1]].map((x, j) => (typeof v[j] === 'string' && v[j].trim()) ? v[j] : x);
        return;
      }
      o = o[m[1]];
    } else {
      const a = o[m[1]]; if (!Array.isArray(a)) return;
      o = a.some(x => x && x.id != null) ? a.find(x => x && String(x.id) === m[2]) : a[Number(m[2])];
      if (last) return;
    }
  }
}
function localize(src, lang) {
  const c = JSON.parse(JSON.stringify(src));
  const T = lang !== 'en' && src.translations && src.translations[lang];
  if (T) for (const [p, v] of Object.entries(T)) if (v != null) setPath(c, p, v);
  return c;
}
const enabledLangs = () => LANGS.filter(l => l === 'en' || (RAW?.settings?.languages?.[l] !== false && DICT[l]));
function langSwitch() {
  const ls = enabledLangs();
  const html = ls.length < 2 ? '' : ls.map(l => `<button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l === LANG}" class="${l === LANG ? 'on' : ''}" title="${h(DICT[l]['lang.name'])}"><span class="lf">${h(DICT[l]['lang.name'])}</span><span class="ls">${h(DICT[l]['lang.short'])}</span></button>`).join('');
  $('#langs').innerHTML = html; $('#dlangs').innerHTML = html;
  $('#langs').setAttribute('aria-label', tr('lang.label')); $('#dlangs').setAttribute('aria-label', tr('lang.label'));
}
function setLang(l, keepScroll) {
  if (!enabledLangs().includes(l)) l = 'en';
  LANG = l;
  try { localStorage.setItem('arh-lang', l); } catch { }
  document.documentElement.lang = l;
  C = localize(RAW, l);
  const y = scrollY;
  chrome(); route(keepScroll);
  if (keepScroll) scrollTo(0, y);
}
function initialLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('arh-lang'); if (LANGS.includes(s)) return s; } catch { }
  const nav = (navigator.language || '').slice(0, 2);
  return LANGS.includes(nav) ? nav : 'en';
}

/* ---------- icons ---------- */
const P = {
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
  pin: 'M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  plane: 'M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z',
  hotel: 'M3 21V7l9-4 9 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01',
  bus: 'M6 17h12M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11H4zM4 11h16M7 20v-3M17 20v-3M8 14h.01M16 14h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z',
  gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
  kaaba: 'M4 8l8-4 8 4v11l-8 3-8-3zM4 8l8 3 8-3M12 11v11M4 11.5l8 3 8-3',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z',
  doc: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h6',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  star: 'M12 2l3 6.3 7 1-5 4.8 1.2 6.9L12 17.8 5.8 21l1.2-6.9-5-4.8 7-1z',
  close: 'M18 6L6 18M6 6l12 12', menu: 'M3 7h18M3 12h18M3 17h18',
  chevL: 'M15 18l-6-6 6-6', chevR: 'M9 18l6-6-6-6', up: 'M18 15l-6-6-6 6',
  cal: 'M3 5h18v16H3zM16 3v4M8 3v4M3 10h18', moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  food: 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7',
  tent: 'M3 21L12 3l9 18zM8 21l4-7 4 7', check: 'M5 12.5l4.5 4.5L19 7.5',
  hands: 'M7 11V6a2 2 0 1 1 4 0v5M11 10V4a2 2 0 1 1 4 0v6M15 10V6a2 2 0 1 1 4 0v7a8 8 0 0 1-8 8h-1a7 7 0 0 1-6-3.4L2.3 14a2 2 0 0 1 3.4-2L7 14',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  fb: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  ig: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4zM17.5 6.5h.01',
  yt: 'M22.5 6.4a2.8 2.8 0 0 0-2-2C18.8 4 12 4 12 4s-6.8 0-8.5.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 5.6 2.8 2.8 0 0 0 2 2c1.7.4 8.5.4 8.5.4s6.8 0 8.5-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-5.6zM9.8 15.5V8.5l5.7 3.5z'
};
const I = (n, cls = '', draw = false) => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n] || P.star}"${draw ? ' pathLength="1"' : ''}/></svg>`;
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const STAR8 = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".6"><rect x="20" y="20" width="60" height="60"/><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)"/><circle cx="50" cy="50" r="22"/><circle cx="50" cy="50" r="42"/><rect x="31" y="31" width="38" height="38" transform="rotate(22.5 50 50)"/><rect x="31" y="31" width="38" height="38" transform="rotate(67.5 50 50)"/></g></svg>';
const WA = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.2 24l6.4-1.7A11.8 11.8 0 0 0 20.5 3.5z"/></svg>';

/* ---------- small helpers ---------- */
const waLink = (text = '') => `https://wa.me/${digits(C.settings.whatsapp)}${text ? '?text=' + encodeURIComponent(text) : ''}`;
const tel = n => 'tel:' + String(n || '').replace(/[^\d+]/g, '');
const splitWords = (txt, base = 0) => h(txt).split(/\s+/).filter(Boolean).map((w, i) => `<span class="splitw"><span style="--d:${(base + i * 0.06).toFixed(2)}s">${w}</span></span>`).join(' ');
const vis = a => (a || []).filter(x => x && x.visible !== false && x.enabled !== false);
const archImg = (src, alt = '') => `<div class="archf" data-rv="zoom"><div class="ai"><img src="${url(src)}" alt="${h(alt)}" loading="lazy"></div><svg class="ol" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L0 42 C0 20 22 6 50 0 C78 6 100 20 100 42 L100 100"/></svg></div>`;
const head = (eyebrow, title, lead, cls = '') => `<div class="shead ${cls}" data-rv><div><div class="eyebrow">${h(eyebrow)}</div><h2 class="h2">${title}</h2>${lead ? `<p class="lead">${h(lead)}</p>` : ''}</div></div>`;
const emph = (t, w) => { t = h(t); const i = t.lastIndexOf(' '); return w === false || i < 0 ? t : t.slice(0, i) + ' <em>' + t.slice(i + 1) + '</em>'; };
const pad = n => String(n).padStart(2, '0');
const occName = o => tr('occ.' + o);

/* ---------- reverse (white) logo for dark backgrounds, derived from the master artwork ---------- */
let REV = null;
function reverseLogo() {
  if (REV) return REV;
  REV = new Promise(res => {
    const img = new Image();
    img.onload = () => {
      try {
        const W = 1642, H = 528, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(img, -64, -182);
        const d = x.getImageData(0, 0, W, H), p = d.data;
        for (let i = 0; i < p.length; i += 4) {
          const r = p[i], g = p[i + 1], b = p[i + 2], m = Math.min(r, g, b);
          const a = m >= 246 ? 0 : m >= 200 ? (246 - m) / 46 : 1;
          if (b >= r && r < 200) { p[i] = p[i + 1] = p[i + 2] = 255; }
          p[i + 3] = Math.round(a * 255);
        }
        x.putImageData(d, 0, 0); res(cv.toDataURL('image/png'));
      } catch { res(null); }
    };
    img.onerror = () => res(null);
    img.src = '/img/logo.webp';
  });
  return REV;
}

/* ---------- chrome: announcement, top bar, nav, footer ---------- */
const NAV = [['#/', 'nav.home'], ['#/umrah', 'nav.umrah'], ['#/hajj', 'nav.hajj'], ['#/build', 'nav.build'], ['#/about', 'nav.about'], ['#/contact', 'nav.contact']];
function chrome() {
  const s = C.settings;
  const an = s.announcement || {};
  $('#announce').innerHTML = '';
  if (an.enabled && an.text && sessionStorage.getItem('arh-an') !== (EN.settings.announcement || {}).text)
    $('#announce').innerHTML = `<div class="announce">${h(an.text)}${an.linkText ? `<a href="${link(an.link)}">${h(an.linkText)}</a>` : ''}<button aria-label="${t('dismiss')}">×</button></div>`;
  $('#announce button')?.addEventListener('click', () => { sessionStorage.setItem('arh-an', (EN.settings.announcement || {}).text); $('#announce').innerHTML = ''; });
  const cities = (s.branches || []).map(b => String(b.name).replace(/\s*\(.*\)\s*/, '')).join(' · ');
  $('#topbar').innerHTML = `<div class="l"><a href="${tel(s.phone)}">${I('phone')}${h(s.phone)}</a><a href="mailto:${h(s.email)}">${I('mail')}${h(s.email)}</a><span>${I('clock')}${h(s.hours)}</span></div><div class="l"><span>${I('pin')}${h(cities)}</span></div>`;
  $('#nav').innerHTML = NAV.map(([u, k]) => `<a href="${u}" data-nav="${u}">${t(k)}</a>`).join('');
  $('#dnav').innerHTML = NAV.map(([u, k], i) => `<a href="${u}" data-nav="${u}" style="transition-delay:${0.1 + i * 0.05}s">${t(k)}</a>`).join('');
  $('#ctaBtn').textContent = tr('cta.build');
  $('#ctaBtn').style.display = C.builder.enabled ? '' : 'none';
  $('#dfoot').innerHTML = `${C.builder.enabled ? `<a class="btn pri block" href="#/build">${t('cta.build')}</a>` : ''}<a class="btn wa block" href="${waLink()}" target="_blank" rel="noopener">${WA} ${t('cta.wa')}</a><a class="btn ghost block" href="${tel(s.phone)}">${I('phone')} ${h(s.phone)}</a>`;
  $('#burger').innerHTML = I('menu'); $('#burger').setAttribute('aria-label', tr('menu.open'));
  $('#drawerClose').innerHTML = I('close'); $('#drawerClose').setAttribute('aria-label', tr('menu.close'));
  $('#totop').innerHTML = I('up'); $('#totop').setAttribute('aria-label', tr('top'));
  $('.skip').textContent = tr('skip');
  $('#waFab').href = waLink(tr('wa.hello')); $('#waFab').innerHTML = WA;
  $('#vmodal .x').innerHTML = I('close'); $('#vmodal .x').setAttribute('aria-label', tr('v.close'));
  langSwitch();

  const soc = s.social || {};
  $('#footer').innerHTML = `<svg class="skyline" viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#C8A96E" d="M0 120V96h120v-8h40v8h60V70c0-14 18-28 30-34 12 6 30 20 30 34v26h80V60l10-30 10 30v36h90v-14h60v14h80V50c0-24 40-44 70-50 30 6 70 26 70 50v46h80V60l10-30 10 30v36h80v-8h50v8h90V70c0-14 18-28 30-34 12 6 30 20 30 34v26h130v24z"/></svg>
  <div class="wrap"><div class="g">
    <div><div class="flogo"><img id="flogo" alt="AR-RAHMAN HAJ SERVICES (P) LTD."></div><p class="motto2">${h(C.about.mottoEnglish || '')}</p><p>${h(s.address)}</p>
      <div class="soc">${soc.facebook ? `<a href="${url(soc.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${I('fb')}</a>` : ''}${soc.instagram ? `<a href="${url(soc.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${I('ig')}</a>` : ''}${soc.youtube ? `<a href="${url(soc.youtube)}" target="_blank" rel="noopener" aria-label="YouTube">${I('yt')}</a>` : ''}<a href="${waLink()}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA}</a></div></div>
    <div><h4>${t('f.explore')}</h4><ul>${NAV.filter(([u]) => u !== '#/build' || C.builder.enabled).map(([u, k]) => `<li><a href="${u}">${k === 'nav.build' ? t('cta.build') : t(k)}</a></li>`).join('')}</ul></div>
    <div><h4>${t('f.packages')}</h4><ul>${vis(C.umrah.tiers).map(x => `<li><a href="#/umrah">${t('f.umrah', { n: h(x.name) })}</a></li>`).join('')}${vis(C.hajj.packages).map(p => `<li><a href="#/hajj">${t('f.hajj', { n: h(p.name) })}</a></li>`).join('')}</ul></div>
    <div><h4>${t('f.contact')}</h4><ul><li><a href="${tel(s.phone)}">${h(s.phone)}</a></li>${s.phone2 ? `<li><a href="${tel(s.phone2)}">${h(s.phone2)}</a></li>` : ''}<li><a href="${tel(s.landline)}">${h(s.landline)}</a></li><li><a href="mailto:${h(s.email)}">${h(s.email)}</a></li><li>${h(s.hours)}</li></ul></div>
  </div>
  <div class="bot"><span>© ${new Date().getFullYear()} ${h(s.company)} ${t('f.rights')}</span><span>${t('f.note')}</span></div></div>`;
  reverseLogo().then(src => { const f = $('#flogo'); if (f) { if (src) f.src = src; else { f.src = '/img/logo.webp'; f.style.background = '#fff'; } } });
}

/* ---------- reusable blocks ---------- */
const enName = (list, i, sec) => (vis(EN[sec][list])[i] || {}).name || '';
function tierCard(x, i) {
  const pr = x.prices || {};
  const occ = ['quad', 'triple', 'double'].filter(k => pr[k] > 0);
  const first = occ[0] || 'quad';
  const en = enName('tiers', i, 'umrah') + ' Umrah';
  return `<article class="pkg ${x.popular ? 'pop' : ''}" data-rv data-tilt style="--d:${i * 0.12}s" data-tier="${h(x.id)}">
    <div class="img"><img src="${url(x.image)}" alt="" loading="lazy">${x.popular ? `<span class="badge">${t('lbl.mostChosen')}</span>` : ''}<div class="tier"><small>${t('lbl.umrahDays', { n: h(C.umrah.days) })}</small><h3>${h(x.name)}</h3></div></div>
    <div class="body"><p class="tag">${h(x.tagline)}</p>
      <span class="from">${t('lbl.fromPP')}</span>
      <div class="price"><b data-price>${INR(pr[first])}</b><span data-occ>${t('lbl.sharing', { o: h(occName(first)) })}</span></div>
      ${occ.length > 1 ? `<div class="occ" role="group" aria-label="${t('occ.group')}">${occ.map(k => `<button type="button" data-o="${k}" data-v="${pr[k]}" class="${k === first ? 'on' : ''}" aria-pressed="${k === first}">${h(occName(k))}</button>`).join('')}</div>` : ''}
      <div class="hotels"><div>${I('kaaba')}<span><b>${h(x.makkahHotel)}</b><small>${t('lbl.hotelLine', { city: t('lbl.makkah'), dist: h(x.makkahDistance), n: h(C.umrah.makkahNights) })}</small></span></div><div>${I('moon')}<span><b>${h(x.madinahHotel)}</b><small>${t('lbl.hotelLine', { city: t('lbl.madinah'), dist: h(x.madinahDistance), n: h(C.umrah.madinahNights) })}</small></span></div></div>
      <ul class="ticks">${(x.inclusions || []).slice(0, 5).map(v => `<li>${h(v)}</li>`).join('')}</ul>
      <div class="act"><button class="btn pri" data-enquire="${h(en)}" data-title="${h(x.name)} · ${t('nav.umrah')}">${t('cta.enquire')} ${I('arrow', 'arr')}</button>${C.builder.enabled ? `<a class="btn" href="#/build/${h(x.id)}">${t('cta.customise')}</a>` : ''}</div>
    </div></article>`;
}
function bindTierCards(root) {
  $$('.occ', root).forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', g).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    const card = g.closest('.pkg'); const el = $('[data-price]', card);
    tween(el, Number(el.dataset.cur || el.textContent.replace(/\D/g, '')), Number(b.dataset.v), 600);
    $('[data-occ]', card).textContent = tr('lbl.sharing', { o: occName(b.dataset.o) });
  }));
}
function hajjCard(p, i, enIdx = i) {
  const en = enName('packages', enIdx, 'hajj') + ' Hajj';
  const yr = String(p.dates || '').match(/\d{4}/)?.[0] || '';
  return `<article class="hcard ${p.featured ? 'feat2' : ''}" data-rv style="--d:${i * 0.1}s">
    <div class="img"><img src="${url(p.image)}" alt="" loading="lazy"><div class="nm"><small>${t('lbl.hajjYear', { y: yr })}${p.featured ? ' · ' + t('lbl.recommended') : ''}</small><h3>${h(p.name)}</h3></div></div>
    <div class="body"><div class="top"><div class="pr"><span class="from" style="font:600 11px var(--H);letter-spacing:.18em;text-transform:uppercase;color:var(--gold);display:block;margin:0 0 4px">${t('lbl.pp')}</span><b>${INR(p.price)}</b><span>${h(p.priceNote)}</span></div>${p.featured ? `<span class="badge" style="position:static;background:var(--mag);color:#fff;font:700 11px var(--H);letter-spacing:.12em;text-transform:uppercase;padding:7px 13px;border-radius:999px">${t('lbl.mostChosen')}</span>` : ''}</div>
      <div class="meta"><div>${I('cal')}<span><small>${t('lbl.dates')}</small><b>${h(p.dates)}</b> · ${t('lbl.days', { n: h(p.days) })}</span></div><div>${I('plane')}<span><small>${t('lbl.departure')}</small><b>${h(p.departure)}</b></span></div><div>${I('kaaba')}<span><small>${t('lbl.makkah')}</small><b>${h(p.makkah)}</b></span></div><div>${I('moon')}<span><small>${t('lbl.madinah')}</small><b>${h(p.madinah)}</b></span></div><div>${I('tent')}<span><small>${t('lbl.mina')}</small><b>${h(p.mina)}</b></span></div></div>
      <div class="pills">${(p.features || []).map(f => `<span>${h(f)}</span>`).join('')}</div>
      <div class="act"><button class="btn pri" data-enquire="${h(en)}" data-title="${h(p.name)} · ${t('nav.hajj')}">${t('cta.reserve')} ${I('arrow', 'arr')}</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(tr('wa.hajj', { name: p.name, dates: p.dates }))}">${WA} ${t('contact.wa')}</a></div>
    </div></article>`;
}
const ctaBand = () => `<section class="sec" style="padding-top:0"><div class="wrap"><div class="cta" data-rv="zoom"><img src="${url(C.settings.hero.image)}" alt="" loading="lazy"><div><div class="eyebrow" style="color:var(--gold2)">${t('band.eyebrow')}</div><h2>${t('band.title')}</h2><p>${t('band.text')}</p></div><div class="btns">${C.builder.enabled ? `<a class="btn" href="#/build">${t('cta.build')} ${I('arrow', 'arr')}</a>` : ''}<a class="btn wa" href="${waLink()}" target="_blank" rel="noopener">${WA} ${t('cta.wa')}</a><a class="btn ghost" href="${tel(C.settings.phone)}">${I('phone')} ${h(C.settings.phone)}</a></div></div></div></section>`;
const pageHero = (crumb, title, text, img) => `<section class="phero"><img src="${url(img)}" alt="" class="kb"><div class="ornament" data-par=".12">${STAR8}</div><div class="wrap"><div class="crumb"><a href="#/">${t('lbl.home')}</a><span>/</span><span>${h(crumb)}</span></div><h1>${splitWords(title)}</h1>${text ? `<p data-rv style="--d:.4s">${h(text)}</p>` : ''}</div></section>`;

/* ---------- Why Umrah ---------- */
function whySection() {
  const w = C.home.why; if (!w || !(w.reasons || []).length) return '';
  const rs = w.reasons;
  return `<section class="sec why" id="why"><div class="why-orn" data-par=".18">${STAR8}</div><div class="why-orn r" data-par="-.1">${STAR8}</div>
  <div class="wrap"><div class="why-grid">
    <div class="why-l"><div class="why-stick">
      <div class="eyebrow" data-rv>${h(w.eyebrow)}</div>
      <h2 class="h2" data-rv style="--d:.08s">${emph(w.title)}</h2>
      ${w.intro ? `<p class="lead" data-rv style="--d:.16s">${h(w.intro)}</p>` : ''}
      ${w.verseText || w.verseArabic ? `<figure class="verse" data-rv="zoom" style="--d:.2s"><span class="vline" aria-hidden="true"></span>${w.verseArabic ? `<p class="ar" lang="ar" dir="rtl">${h(w.verseArabic)}</p>` : ''}${w.verseText ? `<blockquote>${h(w.verseText)}</blockquote>` : ''}${w.verseRef ? `<figcaption>${h(w.verseRef)}</figcaption>` : ''}</figure>` : ''}
      <div class="why-prog" aria-hidden="true"><b id="whyN">01</b><span>/ ${pad(rs.length)}</span><div class="bar"><i id="whyBar"></i></div></div>
    </div></div>
    <ol class="why-list" id="whyList">${rs.map((r, i) => `<li class="wcard" data-rv data-tilt style="--d:${(i % 2) * 0.08}s"><span class="num">${pad(i + 1)}</span><div class="ib draw">${I(r.icon || 'star', '', true)}</div><div><h3>${h(r.title)}</h3><p>${h(r.text)}</p>${r.source ? `<small class="src"><b>${t('why.source')}</b> ${h(r.source)}</small>` : ''}</div></li>`).join('')}</ol>
  </div>${w.note ? `<p class="why-note" data-rv>${h(w.note)}</p>` : ''}</div></section>`;
}

/* ---------- videos (brothers / sisters) ---------- */
const vidUrl = v => (v && (v['url_' + LANG] || v.url)) || '';
function videoEmbed(u, title) {
  u = String(u || '').trim(); let m;
  const ttl = h(title || 'Video');
  if ((m = u.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)))
    return `<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${ttl}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/)))
    return `<iframe src="https://player.vimeo.com/video/${m[1]}?autoplay=1" title="${ttl}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
  if (/^(https:\/\/|\/uploads\/)[^\s"'<>]+\.(mp4|webm)(\?[^\s"'<>]*)?$/i.test(u)) return `<video src="${h(u)}" controls autoplay playsinline></video>`;
  return '';
}
function videoSection() {
  const v = C.home.videos; if (!v || v.enabled === false) return '';
  const items = (v.items || []).slice(0, 4); if (!items.length) return '';
  return `<section class="sec navy vids" id="videos"><div class="vglow" aria-hidden="true"></div><div class="wrap">${head(v.eyebrow, emph(v.title), v.intro, 'center')}
    <div class="vgrid">${items.map((it, i) => {
      const has = !!videoEmbed(vidUrl(it));
      const inner = `<span class="vimg"><img src="${url(it.poster)}" alt="" loading="lazy"></span><span class="vov"></span>
        <span class="vtag">${h(it.label)}</span>
        <span class="play">${has ? `<span class="ring"></span><span class="ring r2"></span>${PLAY}` : I('clock')}</span>
        <span class="vtxt"><b class="vt">${h(it.title)}</b><span>${h(it.text)}</span><small>${has ? `${t('v.watch')}${it.duration ? ' · ' + h(it.duration) : ''}` : t('v.soon')}</small></span>`;
      return has ? `<button type="button" class="vcard v${i % 2}" data-video="${i}" data-rv="${i % 2 ? 'right' : 'left'}" data-tilt>${inner}</button>`
                 : `<div class="vcard v${i % 2} soon" data-rv="${i % 2 ? 'right' : 'left'}">${inner}</div>`;
    }).join('')}</div></div></section>`;
}
let vLast = null;
function openVideo(i, btn) {
  const it = (C.home.videos.items || [])[i]; if (!it) return;
  const m = $('#vmodal'); vLast = btn;
  $('.vframe', m).innerHTML = videoEmbed(vidUrl(it), it.title);
  $('#vtitle').textContent = it.title || '';
  m.classList.add('open'); document.body.style.overflow = 'hidden';
  setTimeout(() => $('.x', m).focus(), 60);
}
function closeVideo() {
  const m = $('#vmodal'); if (!m.classList.contains('open')) return;
  m.classList.remove('open'); document.body.style.overflow = '';
  setTimeout(() => { $('.vframe', m).innerHTML = ''; }, 300);
  vLast?.focus();
}

/* ---------- pages ---------- */
function pageHome() {
  const s = C.settings, hm = C.home, hero = s.hero || {};
  const hl = hm.highlights || [];
  const marq = [...(hm.features || []).map(f => [f.title, 'star']), ...hl.map(x => [x.title, x.icon]), ...((hm.why || {}).reasons || []).slice(0, 4).map(r => [r.title, r.icon || 'moon'])];
  const tiers = vis(C.umrah.tiers), hp = vis(C.hajj.packages), feat = hp.find(p => p.featured) || hp[0];
  const tst = hm.testimonials || [];
  return `
  <section class="hero" id="hero">
    <div class="bg"><img class="kb" src="${url(hero.image)}" alt="" fetchpriority="high"></div>
    <canvas class="stars" id="stars" aria-hidden="true"></canvas>
    <div class="wrap"><div class="eyebrow" data-rv>${h(hero.eyebrow)}</div>
      <h1>${splitWords(hero.title, .15)} <em>${splitWords(hero.titleAccent, .45)}</em></h1>
      <p data-rv style="--d:.7s">${h(hero.text)}</p>
      <div class="btns" data-rv style="--d:.85s"><a class="btn pri" href="#/umrah">${t('cta.explore')} ${I('arrow', 'arr')}</a>${C.builder.enabled ? `<a class="btn ghost" href="#/build">${t('cta.buildOwn')}</a>` : ''}</div>
    </div>
    ${feat ? `<div class="hero-arch">${archImg(feat.image || hero.image, 'Masjid al-Haram')}</div>` : ''}
    <div class="scroll" aria-hidden="true"></div>
  </section>
  <section class="stats"><div class="wrap"><div class="grid" data-rv>${(s.stats || []).map(st => `<div class="stat"><b><span data-count="${Number(st.value) || 0}">0</span><i>${h(st.suffix)}</i></b><span>${h(st.label)}</span></div>`).join('')}</div></div></section>
  <div class="marquee" aria-hidden="true" style="margin-top:70px"><div class="track">${[0, 1].map(() => marq.map(([x, ic]) => `<span>${I(ic)}${h(x)}</span>`).join('')).join('')}</div></div>
  ${whySection()}
  ${videoSection()}
  ${tiers.length ? `<section class="sec ivory"><div class="wrap">${head(tr('home.umrahEyebrow', { n: C.umrah.days, city: C.umrah.departure }), emph(C.umrah.title), C.umrah.intro, 'split').replace('</div></div>', `</div><a class="btn" href="#/umrah">${t('cta.compare')} ${I('arrow', 'arr')}</a></div>`)}
    <div class="pkgs">${tiers.map(tierCard).join('')}</div></div></section>` : ''}
  <section class="sec"><div class="wrap">${head(tr('home.whyUsEyebrow'), tt('home.whyUsTitle'), tr('home.whyUsLead'))}
    <div class="feat">${(hm.features || []).map((f, i) => `<div class="fcard" data-rv style="--d:${i * 0.12}s" tabindex="0"><img src="${url(f.image)}" alt="" loading="lazy"><div class="c"><div class="n">0${i + 1}</div><h3>${h(f.title)}</h3><p>${h(f.text)}</p></div></div>`).join('')}</div>
    <div class="hl">${hl.map((x, i) => `<div data-rv style="--d:${i * 0.08}s"><div class="ib draw">${I(x.icon, '', true)}</div><b>${h(x.title)}</b><span>${h(x.text)}</span></div>`).join('')}</div>
  </div></section>
  ${(hm.journey || []).length ? `<section class="sec navy pat" id="journeySec"><div class="wrap">${head(tr('home.journeyEyebrow'), tt('home.journeyTitle'), '', 'center')}
    <div class="journey" id="journey"><div class="line"><i></i></div>${hm.journey.map((j, i) => `<div class="jstep"><div class="jimg" data-rv="${i % 2 ? 'left' : 'right'}"><img src="${url(j.image)}" alt="" loading="lazy"></div><div class="jtxt" data-rv="${i % 2 ? 'right' : 'left'}"><small>${t('home.step', { n: pad(i + 1) })}</small><h3>${h(j.title)}</h3><p>${h(j.text)}</p></div><div class="dot">${i + 1}</div></div>`).join('')}</div>
  </div></section>` : ''}
  ${feat ? `<section class="sec ivory"><div class="wrap">${head(C.hajj.title, tt('home.hajjTitle'), C.hajj.intro, 'split').replace('</div></div>', `</div><a class="btn" href="#/hajj">${t('cta.allHajj')} ${I('arrow', 'arr')}</a></div>`)}<div class="hajj">${hajjCard(feat, 0, hp.indexOf(feat))}</div></div></section>` : ''}
  ${(hm.gallery || []).length ? `<section class="sec"><div class="wrap">${head(tr('home.galleryEyebrow'), tt('home.galleryTitle'), '', 'center')}<div class="gal" id="gal">${hm.gallery.slice(0, 8).map((g, i) => `<button data-rv="zoom" style="--d:${(i % 4) * 0.08}s" data-i="${i}" aria-label="${t('home.openPhoto', { c: h(g.caption) })}"><img src="${url(g.image)}" alt="${h(g.caption)}" loading="lazy"><span>${h(g.caption)}</span></button>`).join('')}</div></div></section>` : ''}
  ${tst.length ? `<section class="sec navy pat"><div class="wrap"><div class="quote" data-rv><div class="mark">“</div><div id="qbody"></div>${tst.length > 1 ? `<div class="qdots">${tst.map((_, i) => `<button aria-label="${t('home.testimonial', { n: i + 1 })}" data-q="${i}"></button>`).join('')}</div>` : ''}</div></div></section>` : ''}
  ${(C.faqs || []).length ? `<section class="sec ivory"><div class="wrap">${head(tr('home.faqEyebrow'), tt('home.faqTitle'), '', 'center')}<div class="faq" data-rv>${C.faqs.map((f, i) => `<details ${i === 0 ? 'open' : ''}><summary>${h(f.q)}<i></i></summary><div class="a">${h(f.a)}</div></details>`).join('')}</div></div></section>` : ''}
  <section class="sec ivory" style="padding-top:0">${ctaBand().replace('<section class="sec" style="padding-top:0">', '').replace(/<\/section>$/, '')}</section>`;
}
function pageUmrah() {
  const u = C.umrah, tiers = vis(u.tiers), occ = ['quad', 'triple', 'double'];
  return pageHero(tr('nav.umrah'), u.title, u.intro, tiers[2]?.image || C.settings.hero.image) + `
  <section class="sec ivory"><div class="wrap">
    <div class="shead split" data-rv><div><div class="eyebrow">${t('umrah.nightsLine', { d: h(u.days), m: h(u.makkahNights), n: h(u.madinahNights) })}</div><h2 class="h2">${tt('umrah.chooseTitle')}</h2><p class="lead">${t('umrah.departing', { city: h(u.departure) })} ${u.batches?.length ? t('umrah.batches', { list: u.batches.map(h).join(', ') }) : ''}</p></div></div>
    <div class="pkgs">${tiers.map(tierCard).join('')}</div></div></section>
  <section class="sec"><div class="wrap">${head(tr('umrah.compareEyebrow'), tt('umrah.compareTitle'), '')}
    <div class="tblw" data-rv><table class="cmp"><thead><tr><th></th>${tiers.map(x => `<th class="${x.popular ? 'pop' : ''}">${h(x.name)}</th>`).join('')}</tr></thead><tbody>
      ${occ.map(o => `<tr><th>${t('lbl.sharing', { o: h(occName(o)) })}</th>${tiers.map(x => `<td>${x.prices?.[o] ? `<b>${INR(x.prices[o])}</b>` : '–'}</td>`).join('')}</tr>`).join('')}
      <tr><th>${t('lbl.makkahHotel')}</th>${tiers.map(x => `<td>${h(x.makkahHotel)}<br><small style="color:var(--mid)">${h(x.makkahDistance)}</small></td>`).join('')}</tr>
      <tr><th>${t('lbl.madinahHotel')}</th>${tiers.map(x => `<td>${h(x.madinahHotel)}<br><small style="color:var(--mid)">${h(x.madinahDistance)}</small></td>`).join('')}</tr>
      <tr><th>${t('lbl.included')}</th>${tiers.map(x => `<td><ul class="ticks" style="margin:0">${(x.inclusions || []).map(v => `<li>${h(v)}</li>`).join('')}</ul></td>`).join('')}</tr>
    </tbody></table></div>
    <div class="notes">${(u.exclusions || []).length ? `<div data-rv><b style="color:var(--navy);font-family:var(--H)">${t('lbl.notIncluded')}</b><ul class="ticks" style="margin:10px 0 0">${u.exclusions.map(x => `<li>${h(x)}</li>`).join('')}</ul></div>` : ''}${(u.notes || []).map((n, i) => `<div data-rv style="--d:${(i + 1) * 0.08}s">${h(n)}</div>`).join('')}</div>
  </div></section>` + ctaBand();
}
function pageHajj() {
  const hj = C.hajj, list = vis(hj.packages);
  return pageHero(tr('nav.hajj'), hj.title, hj.intro, list[0]?.image || C.settings.hero.image) + `
  <section class="sec ivory"><div class="wrap">${head(tr('hajj.eyebrow'), tt('hajj.title'), hj.note)}
  <div class="hajj">${list.map((p, i) => hajjCard(p, i)).join('') || `<p class="lead">${t('hajj.none')}</p>`}</div></div></section>` + ctaBand();
}
function pageAbout() {
  const a = C.about, s = C.settings;
  return pageHero(tr('about.crumb'), a.title, a.mottoEnglish, a.image) + `
  <section class="sec"><div class="wrap about"><div>${archImg(a.image, '')}</div>
    <div data-rv><div class="eyebrow">${t('about.story')}</div><h2 class="h2">${emph(a.title)}</h2>${(a.story || []).map(p => `<p class="lead" style="font-size:17px">${h(p)}</p>`).join('')}
      ${a.motto ? `<p class="motto" lang="ta">${h(a.motto)}</p><small>${h(a.mottoEnglish)}</small>` : ''}
      ${a.founder?.name ? `<div class="founder"><div class="ib">${h(EN.about.founder.name.replace(/^(Mawlavi|Mr\.?|Dr\.?)\s*/i, '').split(/[\s.]+/).filter(Boolean).slice(0, 2).map(x => x[0]).join(''))}</div><div><b>${h(a.founder.name)}</b><span>${h(a.founder.role)}</span></div></div>` : ''}
    </div></div></section>
  <section class="stats" style="margin:0 0 -60px"><div class="wrap"><div class="grid" data-rv>${(s.stats || []).map(st => `<div class="stat"><b><span data-count="${Number(st.value) || 0}">0</span><i>${h(st.suffix)}</i></b><span>${h(st.label)}</span></div>`).join('')}</div></div></section>
  <section class="sec ivory" style="padding-top:170px"><div class="wrap">${head(tr('about.servicesEyebrow'), tt('about.servicesTitle'), '', 'center')}<div class="svcs">${(a.services || []).map((v, i) => `<div class="svc" data-rv data-tilt style="--d:${(i % 3) * 0.1}s"><div class="ib draw">${I(v.icon, '', true)}</div><h3>${h(v.title)}</h3><p>${h(v.text)}</p></div>`).join('')}</div></div></section>
  <section class="sec"><div class="wrap">${head(tr('about.visit'), tt('about.offices'), '', 'center')}${branches()}</div></section>` + ctaBand();
}
const branches = () => `<div class="branches">${(C.settings.branches || []).map((b, i) => `<div class="branch" data-rv style="--d:${i * 0.07}s"><b>${h(b.name)}</b><p>${h(b.address)}</p><a href="${tel(String(b.phone).split(/[·,/]/)[0])}">${h(b.phone)}</a></div>`).join('')}</div>`;
function enquiryForm(id, opts = {}) {
  // option values stay in English so the CMS enquiries list is consistent; labels follow the visitor's language
  const tiers = vis(C.umrah.tiers), hp = vis(C.hajj.packages);
  const list = [...tiers.map((x, i) => [enName('tiers', i, 'umrah') + ' Umrah', `${x.name} · ${tr('nav.umrah')}`]), ...hp.map((p, i) => [enName('packages', i, 'hajj') + ' Hajj', `${p.name} · ${tr('nav.hajj')}`]), ['Customised package', tr('form.custom')], ['Other services', tr('form.other')]];
  return `<form class="enq" id="${id}" novalidate>
    <input type="hidden" name="type" value="${h(opts.type || 'contact')}">
    <input type="hidden" name="lang" value="${LANG}">
    <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <div class="fgrid">
      <label class="fld"><input name="name" required maxlength="120" placeholder=" " autocomplete="name"><span>${t('form.name')}</span></label>
      <label class="fld"><input name="phone" required maxlength="40" placeholder=" " inputmode="tel" autocomplete="tel"><span>${t('form.phone')}</span></label>
      <label class="fld"><input name="email" type="email" maxlength="160" placeholder=" " autocomplete="email"><span>${t('form.email')}</span></label>
      <label class="fld"><input name="travellers" maxlength="60" placeholder=" "><span>${t('form.travellers')}</span></label>
      ${opts.hideInterest ? '' : `<label class="fld full"><select name="interest">${list.map(([v, l]) => `<option value="${h(v)}" ${v === opts.interest ? 'selected' : ''}>${h(l)}</option>`).join('')}</select><span>${t('form.interest')}</span></label>`}
      <label class="fld full"><textarea name="message" maxlength="3000" placeholder=" ">${h(opts.message || '')}</textarea><span>${t('form.message')}</span></label>
    </div>
    <button class="btn pri block" style="margin-top:18px" type="submit">${h(opts.button || tr('cta.send'))} ${I('arrow', 'arr')}</button>
    <div class="msg" role="status" aria-live="polite"></div>
  </form>`;
}
function pageContact() {
  const s = C.settings;
  return pageHero(tr('nav.contact'), tr('contact.title'), tr('contact.text'), C.home.journey?.[0]?.image || s.hero.image) + `
  <section class="sec ivory"><div class="wrap contact">
    <div class="cinfo" data-rv="left">
      <a href="${tel(s.phone)}"><span class="ib">${I('phone')}</span><span><small>${t('contact.call')}</small><b>${h(s.phone)}</b>${s.phone2 ? `<br><b>${h(s.phone2)}</b>` : ''}<br><span style="color:var(--mid)">${h(s.landline)}</span></span></a>
      <a href="${waLink()}" target="_blank" rel="noopener"><span class="ib" style="background:#E5F7EC;color:#1FA855">${WA}</span><span><small>${t('contact.wa')}</small><b>${h(s.whatsapp)}</b></span></a>
      <a href="mailto:${h(s.email)}"><span class="ib">${I('mail')}</span><span><small>${t('contact.email')}</small><b>${h(s.email)}</b></span></a>
      <div><span class="ib">${I('pin')}</span><span><small>${t('contact.office')}</small><b>${h(s.address)}</b></span></div>
      <div><span class="ib">${I('clock')}</span><span><small>${t('contact.hours')}</small><b>${h(s.hours)}</b></span></div>
    </div>
    <div class="form" data-rv="right"><div class="eyebrow">${t('contact.formEyebrow')}</div><h3>${t('contact.formTitle')}</h3><p style="color:var(--mid);margin:0">${t('contact.formText')}</p>${enquiryForm('contactForm')}</div>
  </div>
  <div class="wrap"><div class="map" data-rv>${s.mapQuery ? `<iframe title="${t('contact.map')}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&z=15&output=embed"></iframe>` : ''}</div></div></section>
  <section class="sec"><div class="wrap">${head(tr('contact.branchesEyebrow'), tt('contact.branchesTitle'), '', 'center')}${branches()}</div></section>`;
}

/* ================= PACKAGE BUILDER ================= */
const B = { st: null, step: 0 };
const OCC = () => [['quad', tr('occ.quad'), tr('occ.quadSub')], ['triple', tr('occ.triple'), tr('occ.tripleSub')], ['double', tr('occ.double'), tr('occ.doubleSub')]];
const CATS = { flights: '#EC3C7C', visa: '#C8A96E', hotels: '#FFFFFF', transport: '#7FA3E8', ziyarah: '#E4D2A8', meals: '#9ED9B5', extras: '#B8A1E8' };
const STEPS = () => tr('b.steps').split('|');
function bInit(preset) {
  const b = C.builder, en = a => (a || []).filter(x => x.enabled !== false);
  const mk = en(b.makkahHotels), md = en(b.madinahHotels), city = en(b.cities);
  const legReq = b.legs.filter(l => l.type !== 'return'), legRet = b.legs.filter(l => l.type === 'return');
  const firstVeh = leg => (b.vehicles.find(v => leg.prices?.[v.id] != null) || {}).id;
  B.st = {
    city: city[0]?.id, flight: 'connecting', season: b.seasons[0]?.id, month: 0,
    adults: 2, children: 0, infants: 0, room: 'quad',
    mk: (mk.find(x => x.id === preset) || mk[Math.min(1, mk.length - 1)] || {}).id, mkN: b.nights.makkahDefault,
    md: md[0]?.id, mdN: b.nights.madinahDefault,
    legs: Object.fromEntries(legReq.map(l => [l.id, firstVeh(l)])),
    ret: legRet[0]?.id || null, retV: legRet[0] ? firstVeh(legRet[0]) : null,
    ziy: {}, meal: (b.meals.find(m => m.id === 'full') || b.meals[0] || {}).id, extras: {}
  };
  if (preset && C.umrah.tiers.find(x => x.id === preset)) {
    B.st.mkN = C.umrah.makkahNights || B.st.mkN; B.st.mdN = C.umrah.madinahNights || B.st.mdN;
    if (preset === 'premium' && md.find(x => x.id === 'premium')) B.st.md = 'premium';
  }
  B.step = 0;
}
const monthName = () => (C.builder.months || [])[B.st.month] || '';
function vehCost(price, veh, pax) {
  if (price == null || !veh) return null;
  if (veh.perPerson) return { cost: price * pax, n: pax, label: `${pax} × ${INR(price)}` };
  const n = Math.max(1, Math.ceil(pax / (veh.capacity || 1)));
  return { cost: price * n, n, label: n > 1 ? tr('b.vehiclesN', { n }) : '' };
}
function bCalc() {
  const b = C.builder, s = B.st, L = [];
  const pax = s.adults + s.children, all = pax + s.infants;
  const season = b.seasons.find(x => x.id === s.season) || { hotelFactor: 1, flightFactor: 1, name: '' };
  const city = b.cities.find(c => c.id === s.city);
  const add = (cat, label, amt, note = '') => { if (amt > 0 || note) L.push({ cat, label, amt: Math.max(0, amt || 0), note }); };
  if (city) {
    const direct = s.flight === 'direct' && city.direct, fare = direct ? city.direct : city.connecting;
    const fpax = s.adults + s.children * b.childFlightPct + s.infants * b.infantFlightPct;
    add('flights', tr('l.flights', { city: city.name }) + (fare ? ` (${tr(direct ? 'l.direct' : 'l.connecting')})` : ''), fare * season.flightFactor * fpax);
  }
  add('visa', tr('l.visa', { n: all }), b.visa * all);
  const hpax = s.adults + s.children * b.childHotelPct;
  const mk = b.makkahHotels.find(x => x.id === s.mk), md = b.madinahHotels.find(x => x.id === s.md);
  if (mk) add('hotels', tr('l.hotel', { city: tr('lbl.makkah'), name: mk.name, n: s.mkN }), (mk.rates?.[s.room] || 0) * season.hotelFactor * s.mkN * hpax);
  if (md) add('hotels', tr('l.hotel', { city: tr('lbl.madinah'), name: md.name, n: s.mdN }), (md.rates?.[s.room] || 0) * season.hotelFactor * s.mdN * hpax);
  const V = id => b.vehicles.find(v => v.id === id);
  const legLine = (l, v, c) => `${l.name} · ${v.name}${c.label && !v.perPerson ? ' · ' + c.label : ''}`;
  b.legs.filter(l => l.type !== 'return').forEach(l => { const v = V(s.legs[l.id]); const c = v && vehCost(l.prices?.[v.id], v, pax); if (c) add('transport', legLine(l, v, c), c.cost); });
  if (s.ret) { const l = b.legs.find(x => x.id === s.ret), v = V(s.retV); const c = l && v && vehCost(l.prices?.[v.id], v, pax); if (c) add('transport', legLine(l, v, c), c.cost); }
  b.ziyarah.forEach(z => { const vid = s.ziy[z.id]; if (!vid) return; const v = V(vid); const c = v && vehCost(z.prices?.[vid], v, pax); if (c) add('ziyarah', `${z.name} · ${v.name}`, c.cost); });
  const meal = b.meals.find(m => m.id === s.meal);
  if (meal && meal.pricePerDay) add('meals', tr('l.meal', { name: meal.name, n: s.mkN + s.mdN }), meal.pricePerDay * (s.mkN + s.mdN) * hpax);
  b.extras.forEach(e => { if (!s.extras[e.id]) return; add('extras', e.name + (e.unit === 'person' ? ` × ${pax}` : ''), e.unit === 'person' ? e.price * pax : e.price, e.price ? '' : tr('b.free')); });
  add('extras', tr('l.service', { n: pax }), b.serviceFee * pax);
  const raw = L.reduce((a, x) => a + x.amt, 0), r = b.roundTo || 1;
  const total = Math.round(raw / r) * r;
  return { lines: L, total, per: pax ? Math.round(total / pax / r) * r : 0, pax, season };
}
const opt = (type, name, val, checked, inner, extra = '', cls = '') => `<label class="opt ${cls}"><input type="${type}" name="${name}" value="${h(val)}" ${checked ? 'checked' : ''} ${extra}><span class="box">${inner}</span></label>`;
const stepper = (key, val, label, sub) => `<div class="ctr"><span><b>${label}</b><small>${sub}</small></span><span class="stepper"><button type="button" data-step="${key}" data-d="-1" aria-label="${t('b.fewer', { x: label })}">−</button><output data-out="${key}">${val}</output><button type="button" data-step="${key}" data-d="1" aria-label="${t('b.more', { x: label })}">+</button></span></div>`;
const vchips = (name, prices, sel, pax) => C.builder.vehicles.map(v => {
  const p = prices?.[v.id]; const c = vehCost(p, v, pax);
  return `<label class="chip"><input type="radio" name="${name}" value="${h(v.id)}" ${sel === v.id ? 'checked' : ''} ${p == null ? 'disabled' : ''}><span>${h(v.name)}<small>${p == null ? t('b.na') : v.perPerson ? t('b.perPersonShort', { p: INR(p) }) : INR(c.cost) + (c.n > 1 ? ` · ${c.n}×` : '')}</small></span></label>`;
}).join('');
function bPanels() {
  const b = C.builder, s = B.st, pax = s.adults + s.children, en = a => (a || []).filter(x => x.enabled !== false);
  const city = b.cities.find(c => c.id === s.city);
  const nr = (k, v, min, max, label) => `<div class="range"><div class="v"><span>${t('b.nightsOf', { city: label })}</span><b>${t('b.nightsN', { n: `<span data-out="${k}">${v}</span>` })}</b></div><input type="range" name="${k}" min="${min}" max="${max}" value="${v}" aria-label="${t('b.nightsOf', { city: label })}"></div>`;
  const hotel = (name, list, sel) => `<div class="opts wide">${en(list).map(x => opt('radio', name, x.id, sel === x.id, `<span class="ph"><img src="${url(x.image)}" alt="" loading="lazy"></span><span class="t"><b>${h(x.name)}</b><small>${h(x.hotel)} · ${h(x.distance)}</small><span class="p">${t('b.perNight', { p: INR(x.rates?.[s.room]) })}</span></span>`, '', 'img')).join('')}</div>`;
  const legRet = b.legs.filter(l => l.type === 'return');
  return [
    `<h3>${t('s1.title')}</h3><p class="lead">${t('s1.lead')}</p>
     <div class="blk"><h4>${t('b.city')}</h4><div class="opts">${en(b.cities).map(c => opt('radio', 'city', c.id, s.city === c.id, `<b>${h(c.name)}</b><small>${c.connecting ? t('b.returnFlight') : t('b.ownFlight')}</small>${c.connecting ? `<span class="p">${t('b.from', { p: INR(c.connecting) })}</span>` : ''}`)).join('')}</div>
       ${city?.connecting ? `<div style="margin-top:16px" class="opts">${opt('radio', 'flight', 'connecting', s.flight === 'connecting', `<b>${t('b.connecting')}</b><small>${t('b.perAdult', { p: INR(city.connecting) })}</small>`)}${opt('radio', 'flight', 'direct', s.flight === 'direct', `<b>${t('b.direct')}</b><small>${city.direct ? t('b.perAdult', { p: INR(city.direct) }) : t('b.noDirect', { city: h(city.name) })}</small>`, city.direct ? '' : 'disabled')}</div>` : ''}</div>
     <div class="blk"><h4>${t('b.monthSeason')}</h4><label class="fld" style="margin-bottom:14px"><select name="month">${(b.months || []).map((m, i) => `<option value="${i}" ${i === s.month ? 'selected' : ''}>${h(m)}</option>`).join('')}</select><span>${t('b.prefMonth')}</span></label>
       <div class="opts">${b.seasons.map(x => opt('radio', 'season', x.id, s.season === x.id, `<b>${h(x.name)}</b><small>${h(x.hint)}</small>`)).join('')}</div></div>
     <div class="blk"><h4>${t('b.travellers')} <small>${t('b.inTotal', { n: pax + s.infants })}</small></h4>${stepper('adults', s.adults, t('b.adults'), t('b.adultsSub'))}${stepper('children', s.children, t('b.children'), t('b.childrenSub'))}${stepper('infants', s.infants, t('b.infants'), t('b.infantsSub'))}</div>`,

    `<h3>${t('s2.title')}</h3><p class="lead">${t('s2.lead')}</p>
     <div class="blk"><h4>${t('occ.group')}</h4><div class="opts">${OCC().map(([k, n, d]) => opt('radio', 'room', k, s.room === k, `<b>${h(n)}</b><small>${h(d)}</small>`)).join('')}</div></div>
     <div class="blk"><h4>${t('lbl.makkahHotel')}</h4>${hotel('mk', b.makkahHotels, s.mk)}<div style="margin-top:18px">${nr('mkN', s.mkN, b.nights.makkahMin, b.nights.makkahMax, t('lbl.makkah'))}</div></div>
     <div class="blk"><h4>${t('lbl.madinahHotel')}</h4>${hotel('md', b.madinahHotels, s.md)}<div style="margin-top:18px">${nr('mdN', s.mdN, b.nights.madinahMin, b.nights.madinahMax, t('lbl.madinah'))}</div></div>`,

    `<h3>${t('s3.title')}</h3><p class="lead">${t('s3.lead', { n: pax })}</p>
     <div class="blk">${b.legs.filter(l => l.type !== 'return').map(l => `<div class="leg"><b>${h(l.name)}</b><div class="chips">${vchips('leg:' + l.id, l.prices, s.legs[l.id], pax)}</div></div>`).join('')}</div>
     ${legRet.length ? `<div class="blk"><h4>${t('b.returnJourney')}</h4><div class="opts" style="margin-bottom:14px">${legRet.map(l => opt('radio', 'ret', l.id, s.ret === l.id, `<b>${h(l.name)}</b>`)).join('')}</div>${s.ret ? `<div class="chips">${vchips('retV', b.legs.find(l => l.id === s.ret)?.prices, s.retV, pax)}</div>` : ''}</div>` : ''}`,

    `<h3>${t('s4.title')}</h3><p class="lead">${t('s4.lead')}</p>
     ${b.ziyarah.map(z => `<div class="blk"><div class="zrow"><div class="zimg"><img src="${url(z.image)}" alt="" loading="lazy"></div><div><h4 style="margin-bottom:4px">${h(z.name)} <label class="chip"><input type="checkbox" data-ziy="${h(z.id)}" ${s.ziy[z.id] ? 'checked' : ''}><span>${s.ziy[z.id] ? t('b.added') : t('b.add')}</span></label></h4><p style="color:var(--mid);font-size:14px;margin:0">${h(z.desc)}</p></div></div>${s.ziy[z.id] ? `<div class="chips" style="margin-top:16px">${vchips('ziy:' + z.id, z.prices, s.ziy[z.id], pax)}</div>` : ''}</div>`).join('')}`,

    `<h3>${t('s5.title')}</h3><p class="lead">${t('s5.lead')}</p>
     <div class="blk"><h4>${t('b.meals')}</h4><div class="opts">${b.meals.map(m => opt('radio', 'meal', m.id, s.meal === m.id, `<b>${h(m.name)}</b><small>${h(m.desc)}</small><span class="p">${m.pricePerDay ? t('b.perDay', { p: INR(m.pricePerDay) }) : t('b.includedShort')}</span>`)).join('')}</div></div>
     <div class="blk"><h4>${t('b.extras')}</h4><div class="opts wide">${b.extras.map(e => opt('checkbox', 'extra', e.id, !!s.extras[e.id], `<b>${h(e.name)}</b><small>${h(e.desc)}</small><span class="p">${e.price ? (e.unit === 'person' ? t('b.perPersonUnit', { p: INR(e.price) }) : t('b.perBooking', { p: INR(e.price) })) : t('b.free')}</span>`)).join('')}</div></div>`,

    `<h3>${t('s6.title')}</h3><p class="lead">${t('s6.lead')}</p>
     <div class="blk" id="review"></div>`
  ];
}
function pageBuild(preset) {
  if (!C.builder.enabled) return pageHero(tr('b.crumb'), tr('b.offTitle'), tr('b.off'), C.settings.hero.image) + ctaBand();
  bInit(preset);
  return pageHero(tr('b.crumb'), tr('b.title'), tr('b.text'), C.builder.makkahHotels[2]?.image || C.settings.hero.image) + `
  <section class="sec ivory" style="padding-top:60px"><div class="wrap bld">
    <div><div class="steps" id="bsteps" role="tablist">${STEPS().map((x, i) => `<button role="tab" data-go="${i}"><small>0${i + 1}</small>${h(x)}</button>`).join('')}</div>
      <form id="bform"><div id="bpanels"></div></form>
      <div class="bnav"><button class="btn" id="bprev" type="button">${I('chevL')} ${t('cta.back')}</button><button class="btn pri" id="bnext" type="button">${t('cta.next')} ${I('arrow', 'arr')}</button></div>
    </div>
    <aside class="sum" id="bsum" aria-live="polite"><div class="hd"><small>${t('b.estTotal')}</small><div class="tot" id="btot">₹0</div><div class="pp" id="bpp"></div><div class="bar" id="bbar"></div><div class="legend" id="blegend"></div></div><div class="lines" id="blines"></div>
      <div class="ft"><button class="btn pri block" id="bsend" type="button">${t('cta.quote')} ${I('arrow', 'arr')}</button><a class="btn wa block" id="bwa" target="_blank" rel="noopener">${WA} ${t('cta.sendWa')}</a><p>${h(C.builder.disclaimer)}</p></div></aside>
  </div></section>
  <div class="mbar" id="mbar"><span><small>${t('b.estTotal')}</small><b id="mtot">₹0</b></span><button class="btn pri sm" type="button" id="mview">${t('cta.summary')}</button></div>`;
}
function bRender(focusName) {
  $('#bpanels').innerHTML = bPanels().map((p, i) => `<div class="panel ${i === B.step ? 'on' : ''}" role="tabpanel">${p}</div>`).join('');
  $$('#bsteps button').forEach((b, i) => { b.classList.toggle('on', i === B.step); b.classList.toggle('done', i < B.step); b.setAttribute('aria-selected', i === B.step); });
  $('#bprev').style.visibility = B.step ? 'visible' : 'hidden';
  $('#bnext').style.display = B.step === STEPS().length - 1 ? 'none' : '';
  if (focusName) $(`[name="${CSS.escape(focusName)}"]:checked`, $('#bpanels'))?.focus({ preventScroll: true });
  bUpdate();
}
function bText(q) {
  const s = B.st;
  return `Assalamu alaikum, I built an Umrah package on your website:\n` +
    `Travel: ${monthName()} · ${s.adults} adult(s)${s.children ? `, ${s.children} child(ren)` : ''}${s.infants ? `, ${s.infants} infant(s)` : ''} · ${s.room} sharing\n` +
    q.lines.map(l => `• ${l.label}${l.amt ? ' – ' + INR(l.amt) : ''}`).join('\n') + `\nEstimated total: ${INR(q.total)} (≈ ${INR(q.per)} per person)\nPlease confirm availability and the final price.`;
}
function bUpdate() {
  const q = bCalc();
  const el = $('#btot'); tween(el, Number(el.dataset.cur || 0), q.total, 700); tween($('#mtot'), Number($('#mtot').dataset.cur || 0), q.total, 700);
  const trav = q.pax === 1 ? t('b.travellers1') : t('b.travellersN', { n: q.pax });
  $('#bpp').innerHTML = `${t('b.approxPP', { p: `<b>${INR(q.per)}</b>` })} · ${trav}${B.st.infants ? ` ${t('b.infantsN', { n: B.st.infants })}` : ''}${q.season.hotelFactor !== 1 || q.season.flightFactor !== 1 ? `<br><small>${t('b.seasonApplied', { s: h(q.season.name) })}</small>` : ''}`;
  const by = {}; q.lines.forEach(l => by[l.cat] = (by[l.cat] || 0) + l.amt);
  const sum = Object.values(by).reduce((a, b) => a + b, 0) || 1;
  $('#bbar').innerHTML = Object.keys(CATS).filter(k => by[k]).map(k => `<i style="width:${(by[k] / sum * 100).toFixed(2)}%;background:${CATS[k]}" title="${t('cat.' + k)}"></i>`).join('');
  $('#blegend').innerHTML = Object.keys(CATS).filter(k => by[k]).map(k => `<span><i style="background:${CATS[k]}"></i>${t('cat.' + k)}</span>`).join('');
  $('#blines').innerHTML = q.lines.map(l => `<div class="ln"><span>${h(l.label)}</span><span>${l.amt ? INR(l.amt) : h(l.note)}</span></div>`).join('');
  $('#bwa').href = waLink(bText(q));
  const rv = $('#review');
  if (rv) rv.innerHTML = `<table class="cmp" style="box-shadow:none"><tbody>${q.lines.map(l => `<tr><th style="width:auto">${h(l.label)}</th><td style="text-align:right;width:170px;white-space:nowrap">${l.amt ? INR(l.amt) : h(l.note)}</td></tr>`).join('')}<tr><th style="background:var(--navy);color:#fff">${t('b.estTotal')}</th><td style="text-align:right;background:var(--navy);color:#fff"><b style="color:#fff;font-size:22px">${INR(q.total)}</b><br><small>${t('b.approxPP', { p: INR(q.per) })}</small></td></tr></tbody></table>
    <div class="warn">${h(C.builder.disclaimer)} ${t('b.reviewWarn')}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px"><button class="btn pri" type="button" data-sendq>${t('cta.quote')} ${I('arrow', 'arr')}</button><a class="btn wa" target="_blank" rel="noopener" href="${waLink(bText(q))}">${WA} ${t('cta.sendWa')}</a><button class="btn" type="button" data-print>${t('cta.print')}</button></div>`;
  return q;
}
function bBind() {
  const b = C.builder, f = $('#bform'); f.addEventListener('submit', e => e.preventDefault());
  f.addEventListener('change', e => {
    const x = e.target, s = B.st, n = x.name;
    if (n === 'city') { s.city = x.value; const c = b.cities.find(y => y.id === x.value); if (!c?.direct) s.flight = 'connecting'; return bRender('city'); }
    if (n === 'month') { s.month = Number(x.value); return bUpdate(); }
    if (['flight', 'season', 'room', 'mk', 'md', 'meal'].includes(n)) { s[n] = x.value; return n === 'room' ? bRender('room') : bUpdate(); }
    if (n === 'mkN' || n === 'mdN') { s[n] = Number(x.value); return bUpdate(); }
    if (n.startsWith('leg:')) { s.legs[n.slice(4)] = x.value; return bUpdate(); }
    if (n === 'ret') { s.ret = x.value; const l = b.legs.find(y => y.id === x.value); if (l.prices?.[s.retV] == null) s.retV = (b.vehicles.find(v => l.prices?.[v.id] != null) || {}).id; return bRender('ret'); }
    if (n === 'retV') { s.retV = x.value; return bUpdate(); }
    if (n.startsWith('ziy:')) { s.ziy[n.slice(4)] = x.value; return bUpdate(); }
    if (x.dataset.ziy) { const z = b.ziyarah.find(y => y.id === x.dataset.ziy); s.ziy[z.id] = x.checked ? (b.vehicles.find(v => z.prices?.[v.id] != null) || {}).id : null; return bRender(); }
    if (n === 'extra') { s.extras[x.value] = x.checked; return bUpdate(); }
  });
  f.addEventListener('input', e => { const x = e.target; if (x.type === 'range') { B.st[x.name] = Number(x.value); $(`[data-out="${x.name}"]`).textContent = x.value; bUpdate(); } });
  f.addEventListener('click', e => {
    const st = e.target.closest('[data-step]'); if (st) {
      const k = st.dataset.step, lim = { adults: [1, 40], children: [0, 20], infants: [0, 10] }[k];
      B.st[k] = Math.min(lim[1], Math.max(lim[0], B.st[k] + Number(st.dataset.d)));
      if (k === 'infants') B.st.infants = Math.min(B.st.infants, B.st.adults);
      return bRender();
    }
    if (e.target.closest('[data-sendq]')) return openQuote();
    if (e.target.closest('[data-print]')) return window.print();
  });
  $('#bsteps').addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(Number(g.dataset.go)); });
  $('#bnext').addEventListener('click', () => go(B.step + 1));
  $('#bprev').addEventListener('click', () => go(B.step - 1));
  $('#bsend').addEventListener('click', openQuote);
  $('#mview').addEventListener('click', () => $('#bsum').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
  document.body.classList.add('has-mbar');
  function go(i) { B.step = Math.max(0, Math.min(STEPS().length - 1, i)); bRender(); const top = $('#bsteps').getBoundingClientRect().top + scrollY - 110; if (scrollY > top) scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' }); }
  function openQuote() { const q = bCalc(); quoteModal({ type: 'quote', title: tr('cta.quote'), interest: 'Customised package', message: '', button: tr('cta.sendQuote'), quote: { total: q.total, perPerson: q.per, lines: [`Month: ${monthName()}`, `Travellers: ${B.st.adults} adults, ${B.st.children} children, ${B.st.infants} infants`, `Room: ${B.st.room}`, ...q.lines.map(l => `${l.label}: ${l.amt ? INR(l.amt) : l.note}`)] }, travellers: `${q.pax}${B.st.infants ? ' + ' + B.st.infants + ' infant(s)' : ''}`, summary: `${INR(q.total)} · ${tr('b.approxPP', { p: INR(q.per) })}` }); }
  bRender();
}

/* ---------- enquiry forms ---------- */
let QUOTE = null;
function quoteModal(o) {
  QUOTE = o.quote || null;
  const m = $('#qmodal');
  m.innerHTML = `<div class="form"><button class="x" type="button" aria-label="${t('form.close')}">${I('close')}</button><div class="eyebrow">${o.type === 'quote' ? t('form.estimate') : t('form.enquiry')}</div><h3 id="qtitle">${h(o.title)}</h3>${o.summary ? `<p style="color:var(--mag);font:700 18px var(--H);margin:6px 0 0">${h(o.summary)}</p>` : ''}<p style="color:var(--mid);margin:6px 0 0">${t('form.leave')}</p>${enquiryForm('qform', o)}</div>`;
  if (o.travellers) $('#qform [name=travellers]').value = o.travellers;
  m.classList.add('open'); document.body.style.overflow = 'hidden';
  const close = () => { m.classList.remove('open'); document.body.style.overflow = ''; QUOTE = null; };
  $('.x', m).addEventListener('click', close);
  m.addEventListener('click', e => { if (e.target === m) close(); }, { once: true });
  m.onkeydown = e => { if (e.key === 'Escape') close(); };
  bindForm($('#qform'));
  setTimeout(() => $('#qform [name=name]').focus(), 50);
}
function bindForm(f) {
  if (!f) return;
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('.msg', f), btn = $('button[type=submit]', f);
    const d = Object.fromEntries(new FormData(f));
    if (!d.name.trim() || !/^[+\d][\d\s-]{6,}$/.test(d.phone.trim())) { msg.className = 'msg err'; msg.textContent = tr('form.err'); return; }
    if (f.id === 'qform' && QUOTE) d.quote = QUOTE;
    btn.disabled = true;
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 400 ? tr('form.err') : (j.error || tr('form.fail')));
      msg.className = 'msg ok'; msg.textContent = tr('form.ok');
      f.reset(); $$('input,select,textarea,button', f).forEach(x => x.disabled = true);
    } catch (err) {
      msg.className = 'msg err'; msg.textContent = err.message + ' ' + tr('form.call', { phone: C.settings.phone }); btn.disabled = false;
    }
  });
}

/* ---------- animation engine ---------- */
function tween(el, from, to, ms) {
  if (!el) return; el.dataset.cur = to;
  if (reduce || from === to) { el.textContent = INR(to); return; }
  const t0 = performance.now(), ease = k => 1 - Math.pow(1 - k, 3);
  cancelAnimationFrame(el._raf);
  const step = now => { const k = Math.min(1, (now - t0) / ms); el.textContent = INR(from + (to - from) * ease(k)); if (k < 1) el._raf = requestAnimationFrame(step); };
  el._raf = requestAnimationFrame(step);
}
function countUp(el) {
  const to = Number(el.dataset.count), t0 = performance.now(), ms = 1800, year = to > 1900 && to < 2100;
  if (reduce) { el.textContent = year ? to : to.toLocaleString('en-IN'); return; }
  const from = year ? to - 60 : 0;
  const step = now => { const k = Math.min(1, (now - t0) / ms), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))); el.textContent = year ? v : v.toLocaleString('en-IN'); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
let io;
function animate(root) {
  io?.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(c => { if (!c.dataset.done) { c.dataset.done = 1; countUp(c); } });
    io.unobserve(e.target);
  }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
  $$('[data-rv], .phero h1, .hero h1, .archf, .shead', root).forEach(el => io.observe(el));
  if (reduce) $$('[data-rv]', root).forEach(el => el.classList.add('in'));
}
/* 3D tilt + light that follows the pointer (mouse / trackpad only) */
function tilt(root) {
  if (reduce || !fine) return;
  $$('[data-tilt]', root).forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      el.classList.add('tilting');
    });
    el.addEventListener('pointerleave', () => el.classList.remove('tilting'));
  });
}
function stars() {
  const cv = $('#stars'); if (!cv || reduce) return;
  const x = cv.getContext('2d'); let W, H, pts, raf;
  const size = () => { const r = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); pts = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H * .8, r: Math.random() * 1.4 + .3, p: Math.random() * 6.28, s: Math.random() * .015 + .004, v: Math.random() * .12 + .02 })); };
  size(); addEventListener('resize', size);
  const draw = () => {
    if (!document.body.contains(cv)) { cancelAnimationFrame(raf); removeEventListener('resize', size); return; }
    x.clearRect(0, 0, W, H);
    for (const p of pts) { p.p += p.s; p.y -= p.v; if (p.y < -5) { p.y = H * .8; p.x = Math.random() * W; } const a = (Math.sin(p.p) + 1) / 2 * .8; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.28); x.fillStyle = `rgba(228,210,168,${a})`; x.fill(); }
    raf = requestAnimationFrame(draw);
  };
  draw();
}
function gallery() {
  const g = $('#gal'); if (!g) return;
  const items = C.home.gallery.slice(0, 8), lb = $('#lb'); let i = 0, last;
  const show = k => { i = (k + items.length) % items.length; $('img', lb).src = url(items[i].image).replace(/&amp;/g, '&'); $('img', lb).alt = items[i].caption; $('p', lb).textContent = items[i].caption; };
  $('.x', lb).innerHTML = I('close'); $('.pv', lb).innerHTML = I('chevL'); $('.nx', lb).innerHTML = I('chevR');
  g.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; last = b; show(Number(b.dataset.i)); lb.classList.add('open'); $('.x', lb).focus(); });
  const close = () => { lb.classList.remove('open'); last?.focus(); };
  $('.x', lb).onclick = close; $('.pv', lb).onclick = () => show(i - 1); $('.nx', lb).onclick = () => show(i + 1);
  lb.onclick = e => { if (e.target === lb) close(); };
  lb.onkeydown = e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); };
}
let tTimer;
function testimonials() {
  clearInterval(tTimer);
  const box = $('#qbody'); if (!box) return;
  const list = C.home.testimonials; let i = 0;
  const show = k => { i = k % list.length; box.style.opacity = 0; setTimeout(() => { box.innerHTML = `<blockquote>${h(list[i].quote)}</blockquote><div class="who">${h(list[i].name)}<small>${h(list[i].role)}</small></div>`; box.style.opacity = 1; }, 250); $$('.qdots button').forEach((b, j) => b.classList.toggle('on', j === i)); };
  box.style.transition = 'opacity .25s';
  show(0);
  if (list.length > 1) { $('.qdots').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (b) { clearInterval(tTimer); show(Number(b.dataset.q)); } }); if (!reduce) tTimer = setInterval(() => { if (!document.body.contains(box)) return clearInterval(tTimer); show(i + 1); }, 7000); }
}
function onScroll() {
  const y = scrollY, d = document.documentElement;
  $('#progress').style.transform = `scaleX(${y / Math.max(1, d.scrollHeight - innerHeight)})`;
  $('#hdr').classList.toggle('scrolled', y > 30);
  $('#totop').classList.toggle('show', y > 900);
  if (reduce) return;
  const bg = $('.hero .bg'); if (bg && y < innerHeight * 1.2) bg.style.transform = `translateY(${y * 0.3}px)`;
  const j = $('#journey'); if (j) { const r = j.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)); $('.line', j).style.setProperty('--p', p.toFixed(3)); }
  // Why Umrah: highlight the reason nearest the middle of the screen
  const wl = $('#whyList');
  if (wl) {
    const cards = $$('.wcard', wl), mid = innerHeight * 0.5; let best = 0, bd = 1e9;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(), dd = Math.abs(r.top + r.height / 2 - mid); if (dd < bd) { bd = dd; best = i; } });
    cards.forEach((c, i) => c.classList.toggle('act', i === best));
    const n = $('#whyN'); if (n) n.textContent = pad(best + 1);
    $('#whyBar')?.style.setProperty('--p', ((best + 1) / cards.length).toFixed(3));
  }
  $$('[data-par]').forEach(el => {
    const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const off = (r.top + r.height / 2 - innerHeight / 2) * Number(el.dataset.par);
    el.style.transform = `translateY(${off.toFixed(1)}px) rotate(${(off * 0.08).toFixed(1)}deg)`;
  });
}

/* ---------- router ---------- */
const ROUTES = { '': ['nav.home', pageHome], umrah: ['nav.umrah', pageUmrah], hajj: ['nav.hajj', pageHajj], build: ['cta.build', pageBuild], about: ['nav.about', pageAbout], contact: ['nav.contact', pageContact] };
function route(keepScroll) {
  const parts = location.hash.startsWith('#/') ? location.hash.slice(2).split('/') : [''];
  const key = ROUTES[parts[0]] ? parts[0] : null;
  const app = $('#app');
  document.body.classList.remove('has-mbar');
  if (key === null) { app.innerHTML = `<section class="err-page"><div class="wrap"><div class="eyebrow">404</div><h1 class="h2">${t('nf.title')}</h1><p class="lead" style="margin:0 auto 26px">${t('nf.text')}</p><a class="btn pri" href="#/">${t('cta.home')}</a></div></section>`; return; }
  const [title, fn] = ROUTES[key];
  app.innerHTML = fn(parts[1]);
  document.title = (key ? tr(title) + ' · ' : '') + 'AR-Rahman Haj Services' + (key ? '' : ' – Hajj, Umrah & Ziyarah');
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.getAttribute('data-nav') === '#/' + key || (key === '' && a.getAttribute('data-nav') === '#/')));
  closeDrawer();
  if (!keepScroll) scrollTo(0, 0);
  animate(app); tilt(app); bindTierCards(app); stars(); gallery(); testimonials();
  $$('form.enq', app).forEach(bindForm);
  if (key === 'build' && C.builder.enabled) bBind();
  onScroll();
  if (B._first && !keepScroll) app.focus({ preventScroll: true }); B._first = true;
}
function closeDrawer() { $('#drawer').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); if (!$('#vmodal').classList.contains('open')) document.body.style.overflow = ''; }

/* ---------- boot ---------- */
document.addEventListener('click', e => {
  const en = e.target.closest('[data-enquire]');
  if (en) return quoteModal({ type: /Hajj/.test(en.dataset.enquire) ? 'hajj' : 'package', title: en.dataset.title || en.dataset.enquire, interest: en.dataset.enquire, button: tr('cta.send') });
  const lg = e.target.closest('[data-lang]');
  if (lg && lg.dataset.lang !== LANG) return setLang(lg.dataset.lang, true);
  const vd = e.target.closest('[data-video]');
  if (vd) return openVideo(Number(vd.dataset.video), vd);
});
$('#vmodal').addEventListener('click', e => { if (e.target.id === 'vmodal' || e.target.closest('.x')) closeVideo(); });
$('#vmodal').addEventListener('keydown', e => { if (e.key === 'Escape') closeVideo(); });
$('#burger').addEventListener('click', () => { $('#drawer').classList.add('open'); $('#burger').setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; setTimeout(() => $('#drawerClose').focus(), 100); });
$('#drawerClose').addEventListener('click', closeDrawer);
$('#drawer').addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
$('#totop').addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
addEventListener('hashchange', () => { if (!location.hash || location.hash.startsWith('#/')) route(); });

LANG = initialLang();
document.documentElement.lang = LANG;
fetch('/api/content', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(data => {
  RAW = data; EN = localize(RAW, 'en');
  setLang(LANG);
  setTimeout(() => $('#loader').classList.add('done'), reduce ? 0 : 900);
}).catch(err => {
  console.error(err);
  $('#loader').classList.add('done');
  $('#app').innerHTML = `<section class="err-page"><div class="wrap"><h1 class="h2">${t('err.load')}</h1><p class="lead" style="margin:0 auto">${t('err.loadText', { phone: '044-2538 0022' })}</p></div></section>`;
});
})();
