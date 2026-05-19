/*!
 * OpenBot v3.1
 * https://github.com/OpenGitCode/OpenBot/
 * (c) 2026 OpenGit
 * Released under GPL-3.0 License
 */

# 🚀 DEPLOYMENT - RUN OPENBOT IN THE CLOUD

OpenBot 3.1 works on any free or paid platform.

---

## ☁️ OPTION 1: REPLIT (EASIEST - FREE)

### Step 1: Go to Replit
- Open https://replit.com
- Click "Sign up"
- Create an account with GitHub (recommended)

### Step 2: Import from GitHub
```
"Import from GitHub" 
→ https://github.com/OpenGitCode/OpenBot
```

### Step 3: Configure
Replit will open the project automatically.

In the "Secrets" tab, add:
```
OWNER_ID = 5491234567890@c.us
```

### Step 4: Start
Click "Run" and wait.

**Pros:**
- ✅ Completely free
- ✅ Runs 24/7 (with free plan there are limits)
- ✅ No terminal needed
- ✅ Visual interface

**Cons:**
- ⚠️ Free plan has uptime limits
- ⚠️ Database resets every so often

---

## 🟢 OPTION 2: RAILWAY (RECOMMENDED - FREE)

### Step 1: Go to Railway
- Open https://railway.app
- Click "Start Project"
- "Deploy from GitHub" (connect your account)

### Step 2: Select repo
- Select: `OpenGitCode/OpenBot`
- Confirm

### Step 3: Configure variables
In "Variables", add:
```
OWNER_ID=5491234567890@c.us
NODE_ENV=production
```

### Step 4: Automatic deploy
Railway will automatically:
- ✅ Download the code
- ✅ Run `npm install`
- ✅ Start with `npm start`

**Pros:**
- ✅ Free ($5 monthly credit)
- ✅ 24/7 Uptime
- ✅ Data persistence
- ✅ Very fast

**Cons:**
- ⚠️ Requires verification

---

## 🟦 OPTION 3: HEROKU (WAS FREE, NOW PAID)

### Step 1: Install Heroku CLI
```bash
npm install -g heroku
```

### Step 2: Login
```bash
heroku login
```

### Step 3: Create app
```bash
heroku create your-openbot-app
```

### Step 4: Configure variables
```bash
heroku config:set OWNER_ID=5491234567890@c.us
heroku config:set NODE_ENV=production
```

### Step 5: Deploy
```bash
git push heroku main
```

**Note:** Heroku is no longer free. Consider Railway instead.

---

## 🐳 OPTION 4: DOCKER (ADVANCED)

If you want to use Docker, create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --break-system-packages

COPY . .

ENV NODE_ENV=production
EXPOSE 3000

CMD ["npm", "start"]
```

Then:
```bash
docker build -t openbot .
docker run -e OWNER_ID=5491234567890@c.us openbot
```

---

## 📊 OPTION 5: VPS (TOTAL CONTROL)

If you have a VPS (DigitalOcean, Linode, AWS):

### Step 1: SSH to the server
```bash
ssh root@your-ip
```

### Step 2: Install Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Step 3: Clone OpenBot
```bash
cd /var/www
git clone https://github.com/OpenGitCode/OpenBot.git
cd OpenBot
```

### Step 4: Install dependencies
```bash
npm install --break-system-packages
```

### Step 5: Configure
```bash
nano .env
# Edit OWNER_ID
```

### Step 6: Use PM2 (keep active)
```bash
npm install -g pm2
pm2 start index.js --name openbot
pm2 startup
pm2 save
```

### Step 7: Nginx (reverse proxy - optional)
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
    }
}
```

---

## 🔄 UPDATE CODE IN PRODUCTION

If it is already deployed and you want to update:

### Railway/Heroku:
```bash
git push heroku main
# (Auto-deployment)
```

### VPS:
```bash
cd /var/www/OpenBot
git pull origin main
npm install
pm2 restart openbot
```

### Replit:
- Click "Pull from GitHub"
- It will automatically update

---

## 💾 DATABASE BACKUP

The DB is in `./data/openbot.db`

### Download DB (Railway):
```bash
railway run cat data/openbot.db > backup.db
```

### Restore:
```bash
railway run cp backup.db data/openbot.db
```

---

## 📈 MONITORING

### View logs (Railway):
Dashboard → "Logs"

### View logs (VPS):
```bash
pm2 logs openbot
```

### View logs (Replit):
Console on the right side

---

## 🆚 COMPARISON

| Platform | Price | Uptime | Ease of Use | Persistence |
|----------|--------|--------|-----------|--------------|
| **Replit** | Free | ⚠️ Limited | ⭐⭐⭐⭐⭐ | ❌ |
| **Railway** | $5/month | ✅ 24/7 | ⭐⭐⭐⭐⭐ | ✅ |
| **Heroku** | $7/month | ✅ 24/7 | ⭐⭐⭐⭐ | ✅ |
| **Docker** | Variable | ✅ 24/7 | ⭐⭐ | ✅ |
| **VPS** | $5-20/month | ✅ 24/7 | ⭐⭐ | ✅ |

**My recommendation:** Railway (best price-ease ratio)

---

## 🎯 SUMMARY

1. **To test:** Replit or local
2. **For production:** Railway (best price)
3. **For total control:** VPS

**All methods work PERFECTLY with OpenBot 3.1** ✅

---

Made with ❤️ by **OpenGit**
