/*!
 * OpenBot v3.1
 * https://github.com/OpenGitCode/OpenBot/
 * (c) 2026 OpenGit
 * Released under GPL-3.0 License
 */

# 🚀 OPENBOT 3.1 - LOCAL & GITHUB INSTALLATION

## How does it work?

**OpenBot 3.1 is 100% ready to:**
- ✅ Clone from GitHub and use immediately
- ✅ Use on your local machine without complications
- ✅ Push your changes and it will work the same

**DOES NOT require:**
- ❌ Route changes
- ❌ Special configurations per platform
- ❌ Complex environment variables

---

## 📥 OPTION 1: USE FROM GITHUB

### Step 1: Clone
```bash
git clone https://github.com/OpenGitCode/OpenBot.git
cd OpenBot
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Configure
Edit `.env` and replace your number:
```env
OWNER_ID=5491234567890@c.us
```

### Step 4: Start
```bash
npm start
```

Scan the QR code and you're done! ✅

---

## 💻 OPTION 2: USE LOCALLY (Without GitHub)

### Step 1: Download files
Download all OpenBot files to a folder:
```
your_folder/
├── index.js
├── package.json
├── .env
├── .gitignore
├── core/
│   ├── db.js
│   ├── economy.js
│   ├── games.js
│   ├── commands.js
│   ├── utils.js
│   └── logger.js
└── panel/
    └── server.js
```

### Step 2: Open terminal
In the OpenBot folder:
```bash
# Windows
Shift + Right click → "Open PowerShell here"

# Mac/Linux
cd /path/to/your_folder
```

### Step 3: Install dependencies
```bash
npm install
```

### Step 4: Configure
Open `.env` with your favorite editor (Notepad, VSCode, etc):
```env
OWNER_ID=5491234567890@c.us
```
Replace with your WhatsApp number.

### Step 5: Start
```bash
npm start
```

Scan the QR code and it works! ✅

---

## 🔄 OPTION 3: UPLOAD YOUR CHANGES TO GITHUB

If you cloned from GitHub and want to contribute:

### Step 1: Create your branch
```bash
git checkout -b feature/my-improvement
```

### Step 2: Make your changes
Modify the files you need.

### Step 3: Commit
```bash
git add .
git commit -m "Add new feature"
```

### Step 4: Push
```bash
git push origin feature/my-improvement
```

### Step 5: Pull Request
Go to GitHub and open a PR. Done! 🎉

---

## 🔧 TROUBLESHOOTING

### "npm not found"
Install Node.js from: https://nodejs.org/

### "QR code does not work"
```bash
rm -rf .wwebjs_auth
npm start
```

### "Port 3000 in use"
Edit `.env`:
```env
PORT=3001
```

### "Modules error"
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## 📁 Folder Structure

```
OpenBot/
├── .wwebjs_auth/          (Generated on start)
├── data/                  (Generated on start)
│   └── openbot.db       (SQLite Database)
├── core/
│   ├── logger.js
│   ├── db.js
│   ├── economy.js
│   ├── games.js
│   ├── commands.js
│   └── utils.js
├── panel/
│   └── server.js
├── index.js
├── package.json
├── .env                   (⚠️ EDIT THIS)
├── .gitignore
└── README.md
```

---

## ✅ How to know it works?

When you start it, you should see:

```
✅ Database initialized successfully
ℹ️ Starting OpenBot 3.1...
ℹ️ Scan this QR code with WhatsApp:
[QR CODE HERE]
✅ OpenBot 3.1 is ready!
✅ Account: Your Name
✅ Web panel available at http://localhost:3000
```

Then:
1. Open https://web.whatsapp.com in your browser
2. Scan the QR code
3. In any group or private chat, type: `!help`
4. The bot should respond with the list of commands

That's it! 🎉

---

## 🌐 WEB PANEL

Once running, open: **http://localhost:3000**

You will see:
- 📊 Real-time statistics
- 🏆 Top 10 users
- 💰 Total balance
- 📈 Charts

---

## 📞 SUPPORT

If something does not work:

1. Read **INSTALL.md**
2. Read **README.md**
3. Open an issue on GitHub: https://github.com/OpenGitCode/OpenBot/issues

---

## 🎯 SUMMARY

| Option | Command | Time |
|--------|---------|--------|
| **GitHub** | `git clone && npm install && npm start` | 5 min |
| **Local** | Download + npm install && npm start | 5 min |
| **Modify** | Edit files + git push | ∞ |

**They all work EXACTLY the same.** ✅

---

**OpenBot 3.1** - Built to be simple, powerful and professional ⚡

Made with ❤️ by **OpenGit**
