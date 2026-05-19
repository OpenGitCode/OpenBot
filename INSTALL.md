# 📦 Complete Installation Guide - OpenBot v3.1

Step-by-step instructions to install and run OpenBot.

---

## 📋 Prerequisites

### Operating System
- Windows 10/11
- macOS 10.15+
- Linux (Ubuntu, Debian, CentOS, etc.)

### Required Software
- **Node.js**: version 18.0.0 or higher
  - [Download Node.js](https://nodejs.org/)
- **npm**: usually included with Node.js
- **Git**: to clone the project (optional)

### Verify Installation

```bash
# Verify Node.js
node --version
# Should output: v18.x.x or higher

# Verify npm
npm --version
# Should output: 8.x.x or higher
```

---

## 🚀 Step-by-Step Installation

### **STEP 1: Get the Code**

#### Option A: Using Git (Recommended)

```bash
git clone https://github.com/OpenGitCode/OpenBot.git
cd OpenBot
```

#### Option B: Download ZIP

1. Go to: https://github.com/OpenGitCode/OpenBot
2. Click **Code** → **Download ZIP**
3. Unzip the folder
4. Open terminal in the unzipped folder

### **STEP 2: Install Dependencies**

```bash
# Windows, macOS, Linux
npm install
```

This will download and install all necessary libraries.

**Estimated time**: 3-5 minutes

### **STEP 3: Configure Environment Variables**

```bash
# Copy example file
cp .env.example .env

# Edit with your favorite editor
# Windows: notepad .env
# macOS: nano .env
# Linux: nano .env
```

**In the `.env` file, update this:**

```env
# Your full WhatsApp number
# Format: COUNTRY_CODE + NUMBER (without + or -)
# Example for Argentina: 5491234567890@c.us
# Example for Spain: 34912345678@c.us
# Example for Mexico: 5255123456789@c.us

OWNER_ID=5491234567890@c.us
```

**How to get your number?**

1. Open WhatsApp
2. Go to your profile
3. Look at your number (example: +54 9 1234-567890)
4. Remove the `+`, spaces and dashes: `5491234567890`
5. Add your country code if it doesn't have it

### **STEP 4: Run the Bot**

#### Option A: Development Mode (With auto-reload)

```bash
npm run dev
```

#### Option B: Production Mode

```bash
npm start
```

### **STEP 5: Authenticate with WhatsApp**

When you run the bot, you will see this:

```
🚀 Starting OpenBot v3.1...
✅ Database initialized
✅ Web panel started
📱 Scan this QR code with WhatsApp:

████████████████████
████████████████████
████████████████████
████████████████████
```

**Authentication steps:**

1. **Open WhatsApp on your phone**
2. **Go to Settings**
3. **Linked Devices** (or "Connected Devices")
4. **Link a Device**
5. **Use your camera to scan the QR code** shown in the terminal
6. **Wait for it to connect** (15-30 seconds)

When you see this, you are ready!

```
✅ OpenBot v3.1 is ready!
🎯 Account: +54 9 1234-567890
🔗 Web panel: http://localhost:3000
```

---

## 🌐 Access Web Panel

Once running, you can access the web panel:

```
Open your browser: http://localhost:3000
```

You will see:
- 📊 Real-time statistics
- 🏆 Leaderboard
- 💰 Total user balance
- 📈 Charts

---

## ⚙️ Advanced Configuration

### Available Environment Variables

```env
# WHATSAPP
BOT_NAME=OpenBot                # Bot name
BOT_VERSION=3.1.0               # Version
BOT_PREFIX=!                    # Command prefix
OWNER_ID=...                    # Your number

# WEB SERVER
PORT=3000                       # Port (change if busy)
NODE_ENV=production             # production or development

# DATABASE
DB_PATH=./data                  # DB Location

# DEBUG
DEBUG=false                     # true for more logs

# ECONOMY
DAILY_REWARD=1000               # Daily reward
WORK_COOLDOWN=300               # 5 minutes
CRIME_COOLDOWN=600              # 10 minutes
MINING_COOLDOWN=900             # 15 minutes
TRANSFER_TAX=0.05               # 5% tax

# LIMITS
MAX_BET=100000                  # Max bet
MAX_LEADERBOARD=1000            # Users in ranking
```

---

## 🔧 Troubleshooting

### ❌ Error: "Cannot connect to WhatsApp"

**Solution:**
```bash
# 1. Close all browsers with WhatsApp Web
# 2. Stop the bot (Ctrl+C)
# 3. Delete the session folder
rm -rf .wwebjs_auth
# 4. Restart
npm start
```

### ❌ Error: "Port 3000 is already in use"

**Solution:**
```bash
# Change port in .env
PORT=3001

# Or kill process using the port
# Linux/macOS:
lsof -ti:3000 | xargs kill -9

# Windows:
netstat -ano | findstr :3000
taskkill /PID XXXX /F
```

### ❌ Error: "Node Modules not found"

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules
npm cache clean --force
npm install
```

### ❌ "QR does not appear"

**Solution:**
```bash
# Install Chromium/Chrome
# Windows: Installed automatically
# macOS: brew install chromium
# Linux: sudo apt-get install chromium-browser

# Then run:
npm start
```

### ❌ "Error: Invalid OWNER_ID"

**Solution:**
- Verify your number is in the correct format
- Must include country code
- Must not have `+`, spaces or dashes
- Correct example: `5491234567890@c.us`

---

## 📱 Test the Bot

### Send first message

1. **Open a personal chat in WhatsApp**
2. **Type**: `!help`
3. **Send the message**
4. **You should receive the list of commands**

### First commands

```
!help           # View all commands
!ping           # Verify it works
!profile        # View your profile
!daily          # Daily reward
!balance        # Your balance
!leaderboard    # Top 10 users
```

---

## 🐛 Logs and Debugging

### View real-time logs

When you run the bot, you will see logs like:

```
✅ OpenBot v3.1 is ready!
🎯 Account: Your Name
📌 Version: 3.1.0
🎮 7 Games available
👤 Creator: OpenGit
```

### Enable debug mode

In `.env`:
```env
DEBUG=true
```

This will show more detailed logs.

---

## 📝 Automatically Generated Files

The bot creates these files automatically:

```
OpenBot/
├── data/
│   └── openbot.db           # SQLite Database
├── logs/
│   └── openbot.log          # Log file
└── .wwebjs_auth/
    └── ...                  # WhatsApp session files
```

---

## 🔒 Security

### ⚠️ Important

1. **Do not share your `.env` file** (contains sensitive data)
2. **Do not publish `.wwebjs_auth`** on GitHub (personal session)
3. **Keep passwords secure** if integrating with external DB
4. **Use personal numbers**, not commercial ones

### .gitignore

The project includes `.gitignore` that protects:
- `.env` (sensitive variables)
- `.wwebjs_auth/` (session)
- `data/` (local database)
- `logs/` (history)

---

## 🚀 Run on Server

### Using PM2 (Recommended for production)

```bash
# Install PM2 globally
npm install -g pm2

# Run bot with PM2
pm2 start index.js --name "OpenBot"

# View status
pm2 status

# View logs
pm2 logs OpenBot

# Restart
pm2 restart OpenBot

# Stop
pm2 stop OpenBot
```

### Using Screen (Simple alternative)

```bash
# Create session
screen -S openbot

# Run
npm start

# Disconnect: Ctrl+A then D
# Reconnect: screen -r openbot
# Terminate: screen -S openbot -X quit
```

---

## 🐳 Docker (Advanced)

Create `Dockerfile`:

```dockerfile
FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t openbot .
docker run -d --name openbot openbot
```

---

## 📞 Get Help

If something fails:

1. **Read the logs** (look at the error messages)
2. **Verify OWNER_ID** (most common problem)
3. **Check Node.js** (`node --version`)
4. **Reinstall dependencies** (`npm install`)
5. **Open issue** on GitHub

---

## ✅ Final Checklist

- [ ] Node.js >=18.0.0 installed
- [ ] npm installed correctly
- [ ] Code downloaded/cloned
- [ ] `npm install` completed
- [ ] `.env` configured with your OWNER_ID
- [ ] Port 3000 available
- [ ] Bot runs without errors
- [ ] QR appears in terminal
- [ ] QR scanned correctly
- [ ] `!help` message works
- [ ] Web panel accessible at localhost:3000

---

**Done! 🎉 OpenBot should be running.**

For more help, see `README.md` or `TROUBLESHOOTING.md`
