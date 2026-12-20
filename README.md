# AR-Rahman Haj Services – website + CMS

The website and its content manager in one Node.js app. There's nothing to install: it needs only Node.js 18 or later.

```
node server.js
```

* Website: http://localhost:3000
* CMS: http://localhost:3000/admin

## First sign-in

On first start, the server creates a random admin password and writes it to `data/FIRST-LOGIN.txt`. Sign in, change the password under **Account**, then delete that file.
To choose the password yourself on a new install, start the server with the `ADMIN_PASSWORD` environment variable set.

## What the CMS controls

| CMS section | What it changes on the site |
|---|---|
| Umrah packages | Economy / Deluxe / Premium prices (quad, triple, double), hotels, inclusions, show/hide, "Most chosen", add or remove tiers |
| Hajj packages | Every Hajj package: price, dates, hotels, Mina zone, features |
| Package builder | All rates in the "Customise" builder: departure cities and fares, seasons (price multipliers), Makkah/Madinah hotel categories and per-night rates, vehicles, transfer prices per vehicle, ziyarah prices per vehicle, meals, extras, visa, service fee, child/infant percentages, nights allowed, months |
| Home page | Hero, numbers, "Why Umrah matters" (verse, reasons with references), the brothers / sisters videos (YouTube, Vimeo or uploaded MP4, optionally a different video per language), feature cards, journey, gallery, testimonials, FAQs |
| Translations | Tamil and Hindi text for every page, side by side with the English, with a "not translated yet" filter. Turn each language on or off. Blank = English is shown |
| About / Contact & settings | Story, services, phone numbers, WhatsApp, email, address, branches, announcement bar, social links |
| Enquiries | Every enquiry and quote request sent from the website, with status, notes and CSV export |
| Backups | A copy is saved on every publish (the last 30 are kept); you can restore any of them in one click, and export or import everything |

Changes go live when you press **Save & publish**. Images can be uploaded straight from the CMS (JPG/PNG/WebP, resized automatically). Videos can be uploaded as MP4/WebM up to 200 MB; for longer videos, upload to YouTube and paste the link.

## Languages

Visitors pick English, தமிழ் or हिन्दी at the top of every page; the choice is remembered. Menus, buttons and builder labels are translated in `public/js/i18n.js`; page content is translated in **CMS → Translations**. Translations are linked to each item's ID, so if you change an ID, re-enter that item's translations. Have a native speaker review the Tamil and Hindi text, and an Alim review the "Why Umrah" content and references, before going live.

## Files

```
server.js            web server + API (no dependencies)
seed/content.json    starting content, copied to data/ on first run
public/              website (index.html, css/, js/, img/) and admin/ (CMS)
data/                live content, enquiries, backups, admin login – back this folder up
public/uploads/      images and videos uploaded through the CMS – back this up too
public/js/i18n.js    menu / button labels in English, Tamil and Hindi
```

## Going live

1. Put the folder on a server with Node.js 18+ (any VPS, or a host that runs Node apps).
2. Run it with a process manager, e.g. `pm2 start server.js --name arrahman`.
3. Put HTTPS in front of it (nginx, Caddy or the host's proxy) and set these environment variables:
   * `COOKIE_SECURE=1` – CMS cookie only sent over HTTPS
   * `TRUST_PROXY=1` – use the real visitor IP for rate limiting (only when behind a proxy)
   * `HOST=0.0.0.0` – only if the proxy is on another machine (the default only listens locally)
   * `PORT` – default 3000
4. Back up `data/` and `public/uploads/` regularly.

## Security notes

* The CMS password is stored as a salted scrypt hash. Sessions use a signed HttpOnly, SameSite=Strict cookie that lasts 8 hours, and changing the password signs everyone out.
* Login is rate-limited (6 tries / 15 min per IP); enquiries are limited to 8 per hour per IP, with a spam honeypot.
* Uploads are checked by file signature (JPG/PNG/WebP only, max 6 MB).
* A strict Content-Security-Policy is sent on every response.
