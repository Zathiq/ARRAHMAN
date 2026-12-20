# Deploying the AR-Rahman website (host with a disk)

The site is one Node.js program (`server.js`, no packages to install). It needs a **persistent disk** because the CMS saves content, enquiries, backups and uploaded images/videos as files.

Recommended: **Render** (Starter plan + 5 GB disk, about US$8–9 a month, Singapore region). An alternative on your own VPS is at the end.

---

## Before you start

1. **Real photos:** some home-page photos are still loaded from the old site (`www.arrahmanhajservice.com/extraimages/…`). If the domain is moved to the new site, those photos will disappear. Copy them into the project first (see "Photos from the old site" below).
2. Have ready: a GitHub account, a Render account, and access to the domain's DNS settings (wherever arrahmanhajservice.com is registered).

## 1. Put the code on GitHub

From the `website` folder:

```
git init
git add .
git commit -m "AR-Rahman website + CMS"
```

Create an **empty private repository** on github.com (e.g. `arrahman-website`), then:

```
git remote add origin https://github.com/<your-account>/arrahman-website.git
git branch -M main
git push -u origin main
```

`data/` and `public/uploads/` are deliberately not uploaded (see `.gitignore`) – they live on the server's disk.

## 2. Create the service on Render

1. Render dashboard → **New → Blueprint** → connect GitHub → choose the repository.
2. Render reads `render.yaml` and shows one web service with a 5 GB disk.
3. It asks for **ADMIN_PASSWORD** – type a strong password (at least 12 characters). This becomes the CMS password on the first start.
4. Press **Apply**. The first deploy takes 2–3 minutes.
5. Open `https://arrahman-website.onrender.com` (the exact address is shown on the service page) and `…/admin` to sign in as **admin** with that password.

> `ADMIN_PASSWORD` is only used the very first time. After that, change the password in **CMS → Account**.

## 3. Connect the domain

1. Render → the service → **Settings → Custom Domains** → add `www.arrahmanhajservice.com` and `arrahmanhajservice.com`.
2. Render shows the DNS records to create. At your domain registrar add exactly those (usually a **CNAME** for `www` pointing to `…onrender.com`, and an **A** record for the bare domain).
3. Wait for DNS (minutes to a few hours). Render issues the HTTPS certificate automatically.
4. **Email:** do not touch the MX records – email for `info@arrahmanhajservice.com` keeps working.

## 4. After going live

- Sign in to the CMS, change the password, check prices, upload the videos, and send yourself a test enquiry.
- Google: submit the new site in Google Search Console.
- **Backups:** the CMS keeps the last 30 content versions on the disk. Also turn on Render's disk snapshots (taken daily) and, once a month, use **CMS → Backups → Download content**.

## Updating the website later

Change the code, then `git commit` and `git push`. Render redeploys automatically (about a minute of downtime, because a service with a disk runs as a single instance). Content edited in the CMS is **not** affected by redeploys – it lives on the disk.

## Settings reference

| Variable | Value on the server | Meaning |
|---|---|---|
| `HOST` | `0.0.0.0` | accept outside connections |
| `PORT` | set by the host | |
| `DATA_DIR` | `/var/data` | content, enquiries, backups, login |
| `UPLOADS_DIR` | `/var/data/uploads` | images and videos uploaded in the CMS |
| `COOKIE_SECURE` | `1` | login cookie only over HTTPS (+ HSTS) |
| `TRUST_PROXY` | `1` | read the visitor's address from the host's proxy (for rate limits) |
| `ADMIN_USER` / `ADMIN_PASSWORD` | your choice | first CMS login (first start only) |

Health check: `GET /api/health` → `{"ok":true}`.

## Photos from the old site

These are referenced from `www.arrahmanhajservice.com` and must be copied before the domain moves:
`extraimages/4, 5, 6, 9, 12, 13, 14.jpg`, `accommodation.jpg`, `airline-travel.jpg`, `guidence.jpg`, `indianfood.jpg`, `images/gallery/DSC_0043.jpg`, `images/gallery/M1 (9).jpg`.

Either put them in `public/img/old/` and update `seed/content.json` before the first deploy, or after going live upload each one through the CMS image fields.

---

## Alternative: your own VPS (Ubuntu)

```
# Node 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo useradd -r -m -d /srv/arrahman arrahman
sudo -u arrahman git clone https://github.com/<your-account>/arrahman-website.git /srv/arrahman/app
```

`/etc/systemd/system/arrahman.service`:

```
[Service]
User=arrahman
WorkingDirectory=/srv/arrahman/app
Environment=PORT=3000 HOST=127.0.0.1 DATA_DIR=/srv/arrahman/data UPLOADS_DIR=/srv/arrahman/data/uploads COOKIE_SECURE=1 TRUST_PROXY=1 ADMIN_PASSWORD=change-me-first
ExecStart=/usr/bin/node server.js
Restart=always
[Install]
WantedBy=multi-user.target
```

`sudo systemctl enable --now arrahman`, then put **Caddy** in front for HTTPS (`/etc/caddy/Caddyfile`):

```
arrahmanhajservice.com, www.arrahmanhajservice.com {
  reverse_proxy 127.0.0.1:3000
  request_body { max_size 210MB }
}
```

Back up `/srv/arrahman/data` regularly.
