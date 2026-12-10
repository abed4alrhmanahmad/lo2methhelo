# Lo2met Helo — Backend & Admin

Node.js + Express REST API backing the existing React (Vite) storefront, using the
existing Neon PostgreSQL database. It serves public content, accepts public
submissions (orders, contact messages, newsletter), and powers the `/admin` dashboard.

## Stack
- Express 4, `pg` (connection pooling)
- Zod validation, Helmet, CORS, cookie-based sessions
- Argon2id password hashing (`@node-rs/argon2`), Multer for image uploads

## Project layout
```
backend/
  migrations/001_init.sql     # additive schema (CREATE ... IF NOT EXISTS)
  scripts/seed.js             # seeds existing frontend content + copies images
  scripts/create-admin.js     # bootstrap/update an admin user
  src/
    config/env.js             # env loading + validation
    db/pool.js  db/migrate.js # pool + migration runner
    auth/                     # password hashing + sessions
    middleware/               # auth guard + central error handler
    repositories/             # data-access layer
    routes/                   # auth, public, admin
    app.js  index.js          # app wiring + server
  uploads/                    # product/category images (served at /images)
```

## Environment variables
Copy `.env.example` → `.env` (never commit `.env`):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon **pooled** connection string (project `misty-hill-09113554`, branch `production`, db `neondb`) |
| `PORT` | API port (default 4000) |
| `NODE_ENV` | `development` / `production` |
| `SESSION_SECRET` | ≥32-char random string; signs/hardens session tokens |
| `SESSION_TTL_DAYS` | Session lifetime (default 7) |
| `CORS_ORIGIN` | Allowed browser origin(s), comma-separated (dev: `http://localhost:5173`) |
| `COOKIE_SECURE` | `true` only over HTTPS (production) |
| `PUBLIC_BASE_URL` | Optional; usually empty (images are same-origin / proxied) |

## Run locally
```bash
# 1. Backend
cd backend
npm install
cp .env.example .env            # fill in DATABASE_URL + SESSION_SECRET
npm run migrate                 # create tables (idempotent)
npm run seed                    # load existing content + copy images (idempotent)
npm run create-admin --         # bootstrap first admin (see below)
npm run dev                     # http://localhost:4000

# 2. Frontend (separate terminal, from repo root)
npm install
npm run dev                     # http://localhost:5173  (proxies /api + /images to :4000)
```
Public site: http://localhost:5173 · Admin: http://localhost:5173/admin

## Bootstrap the first admin
```bash
node scripts/create-admin.js --email you@example.com --name "Your Name" --password "a-strong-pass"
# omit --password to have a strong one generated and printed once
```
Passwords are argon2id-hashed; nothing is stored in the repo. Re-running with an
existing email updates that admin's password/name.

## Migrations
- `npm run migrate` applies every file in `migrations/` in order. Files are additive
  (`CREATE TABLE IF NOT EXISTS`, etc.) and safe to re-run.
- Add new changes as `migrations/002_*.sql`, `003_*.sql`, … — never edit old files.

## Production build & start (single server)
```bash
# from repo root — build the frontend
npm run build                   # outputs ../dist
# then run backend in production; it serves ../dist + /api + /images
cd backend
NODE_ENV=production COOKIE_SECURE=true node src/index.js
```
Health check: `GET /api/health` → `{ status: ok, db: up }`.

## Images / file handling
- Existing images were copied into `backend/uploads/` and are served at `/images/<file>`.
- Admin uploads go to `backend/uploads/user/` (jpg/png/webp/gif, ≤2 MB) and are
  stored as `/images/user/<file>` URLs. `uploads/user/` is git-ignored.
- **Render note:** Render's filesystem is ephemeral — uploaded files are lost on
  redeploy/restart. Seed images (committed) survive; **admin-uploaded** images do not.
  For durable uploads in production, move `uploads/user` to object storage
  (e.g. Cloudinary free tier / S3). Not added yet — pending your decision.

## Customer accounts (separate from admin)
Customers are a **distinct identity** from admins: own tables (`customers`,
`customer_sessions`, `customer_addresses`, `password_reset_tokens`), own cookie
(`lh_customer_session`) and own middleware (`requireCustomer`). A customer session
can never satisfy admin auth, and vice-versa. Endpoints live under `/api/customer/*`.
Orders gain a nullable `customer_id` (migration `003`); guest orders keep it `NULL`
and guest checkout is unchanged. A logged-in customer's order is linked from the
**session**, never from the request body.

### Password reset — email NOT configured
The reset flow is fully implemented server-side (single-use, DB-clock expiry,
only a hash stored, all sessions invalidated on reset). **No email provider is
configured**, so nothing is actually emailed:
- In **development** (`NODE_ENV` != production) `POST /api/customer/auth/forgot-password`
  returns a `devToken` in the response so the flow is testable. The reset page accepts it.
- In **production** the token is **never** returned or logged. To activate real emails,
  add a mailer (e.g. Nodemailer + SMTP, or a provider) and send the reset link
  `"<frontend>/reset-password?token=<raw token>"` from the forgot-password handler.
  This introduces an external service — **not added; awaiting your approval.**

## Deployment to Render (when you choose to)
Two services from this one repo:
- **Web service (backend)** — root `backend/`, build `npm install`, start
  `node src/index.js`, env vars as above (`COOKIE_SECURE=true`, `CORS_ORIGIN` =
  your frontend origin). Run `npm run migrate` + `npm run seed` once.
- **Static site (frontend)** — build `npm install && npm run build`, publish `dist/`.
  Point the API at the backend via `VITE_API_URL`, or serve `dist/` from the backend
  (production mode already does this) and deploy a single web service.

> No Render service, DNS, or GitHub deployment settings were created or changed.
