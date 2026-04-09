# 🪷 Unique Sanskrit Classes — Full Platform

**One folder. One server. One deploy.**
Frontend + Backend + Database all working together.

---

## 📁 What's inside

```
usc-platform/
├── public/
│   └── index.html        ← your entire website (frontend)
├── models/               ← 14 MongoDB collections
├── controllers/          ← all business logic
├── routes/               ← all API endpoints
├── config/               ← DB + Cloudinary setup
├── middlewares/          ← auth + error handling
├── utils/                ← email, admin seeder
├── server.js             ← starts everything
├── package.json
└── .env.example          ← copy this to .env
```

---

## ⚡ Run locally (5 steps)

```bash
# 1. Enter the folder
cd usc-platform

# 2. Install packages
npm install

# 3. Set up environment
cp .env.example .env
# Open .env and fill in MONGO_URI, JWT_SECRET, CLOUDINARY_*, etc.

# 4. Create the admin account (run once only)
npm run seed

# 5. Start the server
npm start
```

Open http://localhost:5000 → your website is live!

---

## 🚀 Deploy to Render (free, 5 minutes)

### Step 1 — Push to GitHub
```bash
# In the usc-platform folder:
git init
git add .
git commit -m "Unique Sanskrit Classes v1"
git remote add origin https://github.com/YOUR_USERNAME/usc-platform.git
git push -u origin main
```

### Step 2 — Create Render account
Go to → **render.com** → Sign up free

### Step 3 — Create a Web Service
1. Click **New +** → **Web Service**
2. Connect your GitHub repo
3. Fill in these settings:

| Setting | Value |
|---|---|
| Name | `usc-platform` |
| Region | Singapore (closest to India) |
| Branch | `main` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

### Step 4 — Add environment variables
In Render dashboard → **Environment** → add these:

```
NODE_ENV          = production
MONGO_URI         = (paste from MongoDB Atlas)
JWT_SECRET        = (any long random string)
JWT_EXPIRES_IN    = 7d
ADMIN_NAME        = Sukanti Kar
ADMIN_EMAIL       = sukanti@uniquesanskrit.in
ADMIN_PASSWORD    = YourStrongPassword@123
CLOUDINARY_CLOUD_NAME = (from cloudinary.com)
CLOUDINARY_API_KEY    = (from cloudinary.com)
CLOUDINARY_API_SECRET = (from cloudinary.com)
```

### Step 5 — Deploy
Click **Deploy Web Service**. Wait 2-3 minutes.

Your site is live at: **https://usc-platform.onrender.com**

### Step 6 — Seed the admin (one time only)
In Render dashboard → your service → **Shell** tab → run:
```bash
npm run seed
```

---

## 🗄️ MongoDB Atlas Setup (free)

1. Go to **mongodb.com/atlas** → Create free account
2. Create a **free cluster** (M0 — Shared, 512MB free)
3. Under **Security** → **Database Access** → Add user with password
4. Under **Security** → **Network Access** → Add IP `0.0.0.0/0` (allow all)
5. Click **Connect** → **Drivers** → copy the connection string
6. Replace `<password>` with your DB user password
7. Paste into your `.env` as `MONGO_URI`

---

## ☁️ Cloudinary Setup (free, for PDF uploads)

1. Go to **cloudinary.com** → Create free account
2. Dashboard shows your Cloud Name, API Key, API Secret
3. Copy all three into your `.env`

---

## 📧 Gmail Email Setup (optional, for demo alerts)

1. Enable 2-Step Verification on your Gmail
2. Go to **myaccount.google.com** → Security → **App Passwords**
3. Generate a password for "Mail"
4. Use the 16-character code as `EMAIL_PASS` in `.env`

---

## 🧪 Test it works

After deploying, open your Render URL and:

1. **Homepage loads** → frontend is working ✅
2. **Book Demo form** → submits without error ✅  
3. **Login as admin** → with email/password from .env ✅
4. **Admin dashboard** → shows live data from MongoDB ✅
5. **Health check** → `https://your-app.onrender.com/health` returns JSON ✅

---

## ⚠️ Important notes

- **Free Render tier sleeps after 15 minutes of inactivity.** First request after sleep takes ~30 seconds. Upgrade to paid ($7/month) for always-on.
- **Never commit `.env`** — it's in `.gitignore` already.
- **Change the admin password** after first login.
- **MongoDB Atlas free tier** = 512MB storage, enough for thousands of students.

---

*Built for Unique Sanskrit Classes · Sukanti Kar · Balasore, Odisha*
