# 🚀 Deployment Guide: Railway (Single Service)

The backend (Node.js) serves the React frontend as static files — **one Railway service, one URL**.

---

## STEP 1 — Push Code to GitHub

Run these commands in your terminal (open it in the `Assessment` folder):

```bash
git add .
git commit -m "Railway deployment ready"
git push origin main
```

---

## STEP 2 — Create a PostgreSQL Database on Railway

1. Go to [railway.app](https://railway.app) and log in.
2. Click **"New Project"**.
3. Select **"Provision PostgreSQL"**.
4. Railway creates a free PostgreSQL database. Click on it.
5. Go to the **"Variables"** tab.
6. Find the variable called **`DATABASE_URL`** — you will link this in Step 4.

---

## STEP 3 — Create the App Service on Railway

1. Inside the same Railway project, click **"New"** → **"GitHub Repo"**.
2. Select your **`Assignment`** repository.
3. Railway will detect the `railway.json` file automatically and start building.

---

## STEP 4 — Add Environment Variables to the App Service

1. Click on your new App service (not the PostgreSQL one).
2. Go to the **"Variables"** tab.
3. Click **"+ New Variable"** and add:

   | Variable Name | Value |
   |---|---|
   | `DATABASE_URL` | Click **"Add Reference"** → select `DATABASE_URL` from PostgreSQL |
   | `JWT_SECRET` | `taskManager_SuperSecret_2024_xYz789!` |

4. Railway will automatically redeploy after saving variables.

---

## STEP 5 — Wait for Deployment & Get Your URL

1. Click the **"Deployments"** tab on your App service.
2. Wait for the build to show ✅ **"Success"**.
3. Click **"Settings"** → **"Networking"** → click **"Generate Domain"**.
4. Copy your URL — it will look like:
   ```
   https://assignment-production-xxxx.up.railway.app
   ```

---

## STEP 6 — Test It

Open your browser and visit:

- `https://your-railway-url.up.railway.app` → Should show the **Login page**
- `https://your-railway-url.up.railway.app/health` → Should show `{"status":"ok"}`

**Register a user → Login → Create a Project → Create a Task** ✅

---

## Troubleshooting

| Problem | Solution |
|---|---|
| Build fails | Check the Railway build logs — most common is missing `DATABASE_URL` |
| White/blank page | Check browser console for JS errors |
| "Cannot connect to database" | Make sure `DATABASE_URL` is linked from the PostgreSQL service (Step 4) |
| Login fails with 500 error | Make sure `JWT_SECRET` is set in Variables |
| Page refresh gives 404 | This should NOT happen — the catch-all route in `index.js` handles this |
