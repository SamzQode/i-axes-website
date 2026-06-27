# Bits3 Website

Official marketing site for [bits3.com](https://bits3.com): static HTML frontend, Express API, MongoDB, and Hostinger Node.js hosting.

| | |
|--|--|
| **Project name** | Bits3 Website |
| **Local folder** | `/Users/samz/Bits-website` |
| **GitHub** | [bits3-tech/Bits-website](https://github.com/bits3-tech/Bits-website) |
| **Deploy target** | Hostinger Node.js Web App → bits3.com |

## Stack

- HTML, CSS, vanilla JavaScript
- Node.js + Express
- MongoDB Atlas (contact submissions + admin users)

## Local development

1. Copy `env.example` to `.env` and set:
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `ADMIN_JWT_SECRET` — a long random secret
2. Install dependencies:

```bash
npm install
```

3. Start the server:

```bash
npm run dev
```

4. Open:
   - Website: `http://localhost:4174`
   - Admin setup: `http://localhost:4174/admin/setup`
   - Admin dashboard: `http://localhost:4174/admin`

## Hostinger Node.js deployment

| Setting | Value |
|--------|--------|
| Install | `npm ci` |
| Build | `npm run build` |
| Start | `npm run start -- -p $PORT` |
| Node.js | 20 |

### Required environment variables

- `MONGODB_URI`
- `ADMIN_JWT_SECRET`
- `NODE_ENV=production`

## Admin workflow

1. Visit `/admin/setup` once to create the first admin user
2. Sign in at `/admin/login`
3. Review contact submissions at `/admin`
4. Manage images at `/admin` → **Media** tab

## Media management

Upload and replace site images from the admin **Media** tab.

| Layer | How it works |
|-------|----------------|
| **Upload** | Admin UI → choose placement → upload image |
| **Storage** | Files saved on Hostinger in `uploads/` (served at `/uploads/...`) |
| **Database** | MongoDB stores slot key, URL, alt text, file metadata |
| **Frontend** | Homepage loads images from `GET /api/media` via `media.js` |

### Managed placements

- Header logo, hero logo, hero keycap image
- Contact section logo
- All 8 portfolio card images

Use **Reset to default** in admin to revert a slot to the original bundled asset.

### Hostinger note

Uploaded files live in the `uploads/` folder on the server. If you redeploy from GitHub, that folder persists on Node.js hosting, but back up important uploads periodically.

## Project structure

```text
index.html, about.html, styles.css, script.js
assets/, services/, portfolio/
server.js
routes/api.js
lib/
media.js
admin/
uploads/
```
