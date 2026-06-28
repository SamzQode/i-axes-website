# i-Axes Website

Corporate website for **i-Axes**, built with the same stack and deployment model as [Bits3 Website](https://github.com/bits3-tech/Bits-website): static HTML/CSS/vanilla JS frontend, Express backend, MongoDB Atlas, and Hostinger Node.js Web App hosting.

Content is based on [Synergy MITS](https://synergymits.com/) and can be edited from the built-in admin CMS without touching code.

## Stack

- **Frontend:** Static HTML, CSS, vanilla JS
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas (`innovation.axis.info@gmail.com`)
- **Hosting:** Hostinger Node.js Web App (`innovation.axis.info@gmail.com`)
- **Admin CMS:** Text content, custom pages, media slots, contact submissions

## Local development

```bash
cd "/Users/samz/i-Axes Website"
cp env.example .env
# Edit .env with your MongoDB URI and ADMIN_JWT_SECRET
npm install
npm run dev
```

Open:

- Site: http://localhost:4175
- Admin setup: http://localhost:4175/admin/setup
- Admin login: http://localhost:4175/admin/login

## Admin CMS

| Tab | What you can edit |
|-----|-------------------|
| **Content** | All homepage, about page, navigation, footer, and contact text |
| **Pages** | Create new pages at `/p/your-slug`, optionally show in navigation |
| **Media** | Replace logo, hero image, and section images |
| **Submissions** | Read contact form messages |

### Add a new page

1. Go to **Admin → Pages**
2. Click **New page**
3. Set slug (e.g. `careers`), title, body, and optional nav settings
4. Save — page is live at `/p/careers`

## Environment variables

| Variable | Required | Notes |
|----------|----------|-------|
| `MONGODB_URI` | Yes | Atlas cluster for `innovation.axis.info@gmail.com` |
| `ADMIN_JWT_SECRET` | Yes | Long random string for admin sessions |
| `PORT` | No | Defaults to `4175` locally; Hostinger sets `$PORT` |
| `NODE_ENV` | Production | Set to `production` on Hostinger |
| `UPLOAD_DIR` | No | Optional persistent upload path on server |

## Hostinger deployment

| Setting | Value |
|---------|--------|
| Type | Node.js Web App |
| GitHub org | `bits3-tech` (same as Bits3 Website) |
| Install | `npm ci` |
| Build | `npm run build` |
| Start | `npm run start -- -p $PORT` |
| Node.js | 20 |

**Env vars on Hostinger:** `MONGODB_URI`, `ADMIN_JWT_SECRET`, `NODE_ENV=production`

Use GitHub for code changes — Hostinger File Manager edits are overwritten on redeploy.

## Project structure

```text
/Users/samz/i-Axes Website/
├── index.html, about.html, page.html
├── styles.css, script.js, content.js, media.js
├── assets/                 # Default logo and images
├── server.js
├── routes/api.js
├── lib/
│   ├── contentDefaults.js  # Default Synergy MITS text
│   ├── contentService.js
│   ├── mediaService.js
│   └── models/
├── admin/                  # CMS dashboard
└── uploads/                # Uploaded media (gitignored)
```

## Logo

The default logo is stored in `assets/logo-light.png` and `assets/logo-dark.png`. Replace it through **Admin → Media**, or swap the files in `assets/`.

## GitHub setup

Create a new repository under `bits3-tech` (for example `i-Axes-Website`), then:

```bash
cd "/Users/samz/i-Axes Website"
git remote set-url origin git@github.com:bits3-tech/i-Axes-Website.git
git push -u origin main
```

Connect that repo to the Hostinger Node.js Web App on the `innovation.axis.info@gmail.com` account.
