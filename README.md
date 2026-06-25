# Bits3 Website

Static marketing website for [bits3.com](https://bits3.com) with MongoDB-backed contact form submissions and an admin dashboard.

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

## Project structure

```text
index.html, about.html, styles.css, script.js
assets/, services/, portfolio/
server.js
routes/api.js
lib/
admin/
```
