# 🚀 Quick Deployment Guide: Secure IoT Companion (SQLite Edition)

I have optimized your application to use **SQLite**. This means you **don't need an external database** (like Aiven or TiDB) anymore. The database lives right inside your backend, making deployment 100% free and very easy.

## 1. Prerequisites
- A **GitHub** account.
- A **Render** account (for Backend).
- A **Vercel** account (for Frontend).

---

## 2. Backend Deployment (Render)
1.  Connect your GitHub repository to **Render**.
2.  Select **"New > Web Service"**.
3.  Set the **Root Directory** to `backend`.
4.  Set the **Runtime** to `Docker` (it will automatically use the `backend/Dockerfile` I created).
5.  Add these **Environment Variables**:
    - `JWT_SECRET`: (e.g., `my_secret_key_123`) — *This secures your login system.*
    - `NODE_ENV`: `production`
6.  **Deploy**. Take note of your backend URL (e.g., `https://my-backend.onrender.com`).

---

## 3. Frontend Deployment (Vercel)
1.  Connect your repository to **Vercel**.
2.  Set the **Root Directory** to the main folder (root).
3.  Add this **Environment Variable**:
    - `VITE_API_URL`: (Paste your Render URL from Step 2, e.g., `https://my-backend.onrender.com`).
4.  **Deploy**.

---

## 4. Verification
- Open your Vercel URL.
- Go to `/auth` and register a new account.
- You should now see the dashboard and be able to add devices.

> [!NOTE]
> **Data Persistence**: On Render's free tier, the SQLite database will reset whenever the server restarts (e.g., when you push new code). For a small project or demo, this is usually perfectly fine. If you need permanent data storage, you can add a "Render Disk" in your service settings.

---

### 🛠️ One-Click Fixes?
I have already updated all your code (`db.js`, `init_db.js`, `seed.js`) to work with this new setup. Just push the code to GitHub and follow these steps!
