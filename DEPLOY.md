# 🚀 Deployment Guide

This guide walks you through deploying the LMS to a live demo using **free-tier** services.

## Recommended Stack

| Service | Platform | Purpose | Cost |
|---------|----------|---------|------|
| Frontend | [Vercel](https://vercel.com) | Next.js hosting | Free |
| Backend | [Render](https://render.com) | NestJS API (Docker) | Free |
| Database | [Neon](https://neon.tech) | PostgreSQL | Free |
| Cache/Queue | [Upstash](https://upstash.com) | Redis | Free |

---

## 1️⃣ Push Code to GitHub

### Step 1: Create a GitHub Repository
1. Go to [github.com/new](https://github.com/new)
2. Name it `lms-platform` (or whatever you prefer)
3. **Do NOT** initialize with README, .gitignore, or license (we already have those)
4. Copy the remote URL (e.g., `https://github.com/YOUR_princetonenos/lms-platform.git`)

### Step 2: Link Local Repo to GitHub

```bash
cd "learn online"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/lms-platform.git
git push -u origin main
```

---

## 2️⃣ Set Up PostgreSQL (Neon)

1. Sign up at [neon.tech](https://neon.tech) (free, no credit card)
2. Create a new project named `lms`
3. Copy the **connection string** (looks like:
   `postgresql://user:password@ep-xxx.us-east-1.aws.neon.tech/lms?sslmode=require`)
4. Save it — you'll need it for the backend

---

## 3️⃣ Set Up Redis (Upstash)

1. Sign up at [upstash.com](https://upstash.com)
2. Create a new Redis database
3. Copy the **Redis URL** (looks like: `rediss://default:password@xxx.upstash.io:6379`)
4. Save it — you'll need it for the backend

---

## 4️⃣ Deploy Backend (Render)

### Option A: Blueprint (One-Click)

1. In your repo root, create a `render.yaml` file:

```yaml
services:
  - type: web
    name: lms-backend
    runtime: docker
    dockerfilePath: ./backend/Dockerfile
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 3001
      - key: API_PREFIX
        value: /api/v1
      - key: DATABASE_URL
        sync: false      # Set manually in Render dashboard
      - key: REDIS_URL
        sync: false      # Set manually in Render dashboard
      - key: JWT_SECRET
        generateValue: true
      - key: JWT_REFRESH_SECRET
        generateValue: true
      - key: JWT_ACCESS_EXPIRATION
        value: 15m
      - key: JWT_REFRESH_EXPIRATION
        value: 7d
      - key: JWT_REFRESH_MAX_AGE
        value: 30
      - key: FRONTEND_URL
        sync: false      # Set after frontend is deployed
      - key: SMTP_HOST
        value: smtp.gmail.com
      - key: SMTP_PORT
        value: 587
      - key: SMTP_USER
        sync: false
      - key: SMTP_PASS
        sync: false
      - key: SMTP_FROM
        value: LMS Platform <noreply@example.com>
      - key: THROTTLE_TTL
        value: 60
      - key: THROTTLE_LIMIT
        value: 300
    healthCheckPath: /api/v1/health
```

2. Go to [dashboard.render.com/blueprints](https://dashboard.render.com/blueprints)
3. Click **New Blueprint Instance**
4. Connect your GitHub repo
5. Render will create the web service automatically

### Option B: Manual (More Control)

1. Go to [dashboard.render.com](https://dashboard.render.com)
2. Click **New +** → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Name**: `lms-backend`
   - **Runtime**: `Docker`
   - **Root Directory**: `backend`
   - **Dockerfile Path**: `./Dockerfile`
5. Set environment variables (copy from `.env.example`):
   - `DATABASE_URL` → from Neon
   - `REDIS_URL` → from Upstash
   - `JWT_SECRET` → generate a strong random string (256-bit)
   - `FRONTEND_URL` → we'll set this after deploying frontend
6. Click **Create Web Service**

> ⚠️ **Important**: Render free tier web services spin down after 15 min of inactivity. First request after idle may take 30-60 seconds (cold start).

### Step 3: Run Migrations

Once the backend is deployed and healthy, run migrations via Render Shell:

1. In Render dashboard, go to your web service
2. Click **Shell** tab
3. Run:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

Or add a deploy hook to `render.yaml` if using Blueprint.

Copy your backend's **live URL** (e.g., `https://lms-backend.onrender.com`). You'll need it for the frontend.

---

## 5️⃣ Deploy Frontend (Vercel)

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repo
3. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL` → `https://lms-backend.onrender.com/api/v1`
5. Click **Deploy**

> ⚠️ **Important**: `NEXT_PUBLIC_` variables are baked in at build time. If you ever change the backend URL, you must redeploy the frontend.

### Step 2: Configure Backend CORS

1. Copy your Vercel frontend URL (e.g., `https://lms-frontend.vercel.app`)
2. Go to Render dashboard → your backend service → **Environment**
3. Add/update:
   - `FRONTEND_URL` → `https://lms-frontend.vercel.app`
4. Click **Manual Deploy** → **Deploy Latest Version**

---

## 6️⃣ Verify Live Demo

| URL | Should Show |
|-----|-------------|
| `https://lms-backend.onrender.com/api/v1/health` | `{"status":"ok","timestamp":"..."}` |
| `https://lms-backend.onrender.com/docs` | Swagger API Docs (if `NODE_ENV` != production) |
| `https://lms-frontend.vercel.app` | LMS Landing Page |
| `https://lms-frontend.vercel.app/login` | Login Page |

Login with demo credentials from `README.md`.

---

## 📋 Environment Variables Cheat Sheet

### Backend (Render)

| Variable | Value Source |
|----------|--------------|
| `DATABASE_URL` | Neon connection string |
| `REDIS_URL` | Upstash Redis URL |
| `JWT_SECRET` | Random 64-char hex string |
| `JWT_REFRESH_SECRET` | Different random 64-char hex string |
| `FRONTEND_URL` | Vercel frontend URL |
| `SMTP_USER` | Your Gmail / SendGrid email |
| `SMTP_PASS` | Your email app password |

### Frontend (Vercel)

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_API_URL` | `https://YOUR_BACKEND.onrender.com/api/v1` |
| `NEXT_PUBLIC_SOCKET_URL` | `https://YOUR_BACKEND.onrender.com` |

---

## 🔒 Production Security Checklist

Before sharing publicly:

- [ ] Change all default passwords in `prisma/seed.ts`
- [ ] Replace `JWT_SECRET` with cryptographically secure random strings
- [ ] Add `ENCRYPTION_KEY` (256-bit random hex)
- [ ] Configure real SMTP credentials (Gmail app password / SendGrid)
- [ ] Set `NODE_ENV=production` on backend
- [ ] Remove Swagger docs exposure if desired (`NODE_ENV=production` hides them)
- [ ] Enable Render's "Auto-Deploy" only for `main` branch
- [ ] Add Vercel domain to backend `FRONTEND_URL` CORS whitelist

---

## 🛠 Troubleshooting

### "Connection refused" errors
- Backend not running → Check Render dashboard logs
- CORS blocked → Verify `FRONTEND_URL` matches exact Vercel URL

### "Invalid database URL"
- Neon URL format: `postgresql://...?sslmode=require`
- Render requires `sslmode=require` for external DBs

### Frontend 404 on refresh
- Vercel handles Next.js routing correctly by default
- If issues occur, add `vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`

### Socket.IO not connecting
- Ensure `NEXT_PUBLIC_SOCKET_URL` is set to backend root (no `/api/v1`)
- Check WebSocket is supported on Render free tier (it is)

---

## 💡 Alternative Platforms

| Platform | Pros | Cons |
|----------|------|------|
| **Railway** | Easy monorepo, automatic deploys | Paid only now |
| **Fly.io** | Generous free tier, fast | More complex setup |
| **Supabase** | DB + Auth + Edge Functions | Limited NestJS hosting |
| **Hetzner/VPS** | Cheap, full control | Manual DevOps required |

---

Happy deploying! 🎉
