/*!
 * OpenBot v3.1 - Web Panel
 * GitHub: OpenGitCode/OpenBot
 * (c) 2026 OpenGit
 * GPL-3.0 License
 */

import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { logger } from '../core/logger.js';

class WebPanel {
  constructor(db, client) {
    this.db = db;
    this.client = client;
    this.app = express();
    this.setupRoutes();
  }

  setupRoutes() {
    // Middleware
    // Security patch: helmet to set various HTTP headers for security
    this.app.use(helmet({
      contentSecurityPolicy: false, // Disabling CSP to allow inline scripts in the dashboard
    }));

    // Security patch: rate limiting to prevent DDoS and brute-force attacks
    const limiter = rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
      message: 'Too many requests from this IP, please try again after 15 minutes'
    });

    // Apply the rate limiting middleware to all requests
    this.app.use(limiter);

    this.app.use(express.json());
    this.app.use(express.static('public'));

    // API Routes
    this.app.get('/api/status', (req, res) => {
      res.json({
        status: 'online',
        version: '3.1.0',
        botName: 'OpenBot',
        creator: 'OpenGit',
        uptime: process.uptime(),
        timestamp: new Date()
      });
    });

    this.app.get('/api/stats', async (req, res) => {
      try {
        const leaderboard = await this.db.getLeaderboard(1000);
        const totalBalance = leaderboard.reduce((sum, user) => sum + user.balance, 0);
        const avgBalance = leaderboard.length > 0 ? Math.floor(totalBalance / leaderboard.length) : 0;

        res.json({
          totalUsers: leaderboard.length,
          totalBalance,
          avgBalance,
          topUser: leaderboard[0] || null,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error(`API Error: ${error.message}`);
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/leaderboard/:type?', async (req, res) => {
      try {
        const type = req.params.type || 'balance';
        const limit = Math.min(parseInt(req.query.limit) || 50, 1000);
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const offset = (page - 1) * limit;
        
        // Validate sorting type
        const allowedTypes = ['balance', 'experience', 'level', 'reputation'];
        if (!allowedTypes.includes(type)) {
          return res.status(400).json({ error: 'Invalid leaderboard type' });
        }
        
        const leaderboard = await this.db.getLeaderboard(limit, type);
        const safeLeaderboard = leaderboard.map(u => ({
          ...u,
          id: u.id ? u.id.substring(0, 4) + '***' + u.id.substring(u.id.indexOf('@')) : u.id
        }));
        res.json({
          type,
          page,
          limit,
          data: safeLeaderboard,
          timestamp: new Date()
        });
      } catch (error) {
        logger.error(`API Error: ${error.message}`);
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/user/:id', async (req, res) => {
      try {
        const userId = req.params.id;
        if (!userId || userId.length < 5) {
          return res.status(400).json({ error: 'Invalid user ID' });
        }
        
        const user = await this.db.getUser(userId);
        const rank = await this.db.getUserRank(userId);

        if (!user) {
          return res.status(404).json({ error: 'User not found' });
        }

        res.json({ ...user, rank, timestamp: new Date() });
      } catch (error) {
        logger.error(`API Error: ${error.message}`);
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/groups', async (req, res) => {
      try {
        if (!this.client) return res.json([]);
        const chats = await this.client.getChats();
        const groups = chats.filter(c => c.isGroup).map(g => ({ id: g.id._serialized, name: g.name }));
        res.json(groups);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/group/:id/leaderboard', async (req, res) => {
      try {
        if (!this.client) return res.json([]);
        const chat = await this.client.getChatById(req.params.id);
        if (!chat || !chat.isGroup) return res.status(404).json({ error: 'Group not found' });
        
        const participants = chat.participants.map(p => p.id._serialized);
        const leaderboard = await this.db.getLeaderboard(2000, req.query.type || 'balance');
        const groupLeaderboard = leaderboard.filter(u => participants.includes(u.id)).map(u => ({
          ...u,
          id: u.id ? u.id.substring(0, 4) + '***' + u.id.substring(u.id.indexOf('@')) : u.id
        }));
        
        res.json({ data: groupLeaderboard.slice(0, 50) });
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // Main page
    this.app.get('/', (req, res) => {
      res.send(this.getDashboardHTML());
    });

    // Error handling
    this.app.use((err, req, res, next) => {
      logger.error(`Express error: ${err.message}`);
      res.status(500).json({ error: 'Internal server error' });
    });
  }

  getDashboardHTML() {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OpenBot v3.1 - Dashboard</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    :root {
      --primary: #667eea;
      --secondary: #764ba2;
      --success: #4caf50;
      --danger: #f44336;
      --bg: #0f172a;
      --card: #1e293b;
      --text: #e2e8f0;
      --border: #334155;
    }

    body {
      font-family: 'Outfit', sans-serif;
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      padding: 20px;
    }

    .container {
      max-width: 1400px;
      margin: 0 auto;
    }

    header {
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      border-radius: 12px;
      padding: 40px;
      margin-bottom: 40px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      text-align: center;
    }

    header h1 {
      font-size: 3em;
      margin-bottom: 10px;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
    }

    header p {
      font-size: 1.1em;
      opacity: 0.95;
    }

    .info-line {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 15px;
      font-size: 0.95em;
    }

    .online-badge {
      display: inline-block;
      width: 12px;
      height: 12px;
      background: var(--success);
      border-radius: 50%;
      margin-right: 8px;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 25px;
      margin-bottom: 40px;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 30px;
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
    }

    .card:hover {
      border-color: var(--primary);
      transform: translateY(-5px);
      box-shadow: 0 20px 40px rgba(102, 126, 234, 0.1);
    }

    .card h3 {
      color: var(--primary);
      margin-bottom: 20px;
      font-size: 1.1em;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .stat-value {
      font-size: 2.5em;
      color: var(--secondary);
      font-weight: bold;
      margin: 15px 0;
    }

    .stat-label {
      font-size: 0.85em;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .leaderboard-section {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 40px;
      backdrop-filter: blur(10px);
    }

    .leaderboard-section h2 {
      color: var(--primary);
      margin-bottom: 30px;
      font-size: 1.8em;
    }

    .filters {
      display: flex;
      gap: 15px;
      margin-bottom: 25px;
      flex-wrap: wrap;
    }

    .filter-btn {
      padding: 10px 20px;
      background: var(--bg);
      border: 2px solid var(--border);
      color: var(--text);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.95em;
      font-weight: 500;
    }

    .filter-btn:hover,
    .filter-btn.active {
      border-color: var(--primary);
      background: var(--primary);
      color: white;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }

    th {
      background: rgba(102, 126, 234, 0.1);
      padding: 15px;
      text-align: left;
      border-bottom: 2px solid var(--primary);
      color: var(--primary);
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.9em;
      letter-spacing: 0.5px;
    }

    td {
      padding: 15px;
      border-bottom: 1px solid var(--border);
    }

    tbody tr {
      transition: all 0.2s ease;
    }

    tbody tr:hover {
      background: rgba(102, 126, 234, 0.05);
    }

    tbody tr:nth-child(1) td:first-child::before {
      content: '🥇';
      margin-right: 8px;
    }

    tbody tr:nth-child(2) td:first-child::before {
      content: '🥈';
      margin-right: 8px;
    }

    tbody tr:nth-child(3) td:first-child::before {
      content: '🥉';
      margin-right: 8px;
    }

    tbody tr:nth-child(n+4) td:first-child::before {
      content: '•';
      margin-right: 8px;
    }

    .loading {
      text-align: center;
      padding: 60px 20px;
      color: #64748b;
      font-size: 1.1em;
    }

    .error {
      background: rgba(244, 67, 54, 0.1);
      color: #f87171;
      padding: 15px;
      border-radius: 8px;
      margin: 20px 0;
      border: 1px solid rgba(244, 67, 54, 0.3);
    }

    footer {
      text-align: center;
      color: #64748b;
      padding: 40px 20px;
      margin-top: 60px;
      border-top: 1px solid var(--border);
      font-size: 0.9em;
    }

    footer a {
      color: var(--primary);
      text-decoration: none;
      transition: opacity 0.3s ease;
    }

    footer a:hover {
      opacity: 0.8;
    }

    .search-box {
      margin-bottom: 20px;
    }

    .search-box input {
      width: 100%;
      padding: 12px 16px;
      background: var(--bg);
      border: 2px solid var(--border);
      color: var(--text);
      border-radius: 8px;
      font-size: 1em;
      transition: all 0.3s ease;
    }

    .search-box input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .pagination {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin-top: 30px;
    }

    .pagination button {
      padding: 8px 15px;
      background: var(--bg);
      border: 2px solid var(--border);
      color: var(--text);
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .pagination button:hover,
    .pagination button.active {
      border-color: var(--primary);
      background: var(--primary);
      color: white;
    }

    @media (max-width: 768px) {
      .grid {
        grid-template-columns: 1fr;
      }

      header {
        padding: 25px;
      }

      header h1 {
        font-size: 2em;
      }

      .info-line {
        flex-direction: column;
        gap: 10px;
      }

      table {
        font-size: 0.9em;
      }

      th, td {
        padding: 10px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>⚡ OpenBot v3.1</h1>
      <p>Advanced WhatsApp Bot with economy, games and more</p>
      <div class="info-line">
        <span><span class="online-badge"></span> Status: Online</span>
        <span>👤 Creator: <strong>OpenGit</strong></span>
        <span>📦 Version: <strong>3.1.0</strong></span>
      </div>
    </header>

    <div class="grid">
      <div class="card">
        <h3>👥 Total Users</h3>
        <div class="stat-value" id="totalUsers">-</div>
        <div class="stat-label">Registered users</div>
      </div>
      <div class="card">
        <h3>💰 Total Balance</h3>
        <div class="stat-value" id="totalBalance">-</div>
        <div class="stat-label">In circulation</div>
      </div>
      <div class="card">
        <h3>📊 Average Balance</h3>
        <div class="stat-value" id="avgBalance">-</div>
        <div class="stat-label">Per user</div>
      </div>
      <div class="card">
        <h3>🏆 Top User</h3>
        <div class="stat-value" id="topUser">-</div>
        <div class="stat-label" id="topUserBalance">-</div>
      </div>
    </div>

    <div class="leaderboard-section">
      <h2>🏆 Leaderboard</h2>
      
      <div class="search-box" style="display: flex; gap: 15px; margin-bottom: 20px;">
        <input type="text" id="searchUser" placeholder="🔍 Search user by ID..." style="flex: 1;">
        <select id="groupSelect" style="padding: 12px 16px; background: var(--bg); border: 2px solid var(--border); color: var(--text); border-radius: 8px; font-size: 1em; cursor: pointer; min-width: 200px;">
          <option value="global">🌍 Global (All)</option>
        </select>
      </div>

      <div class="filters">
        <button class="filter-btn active" data-type="balance">💰 Balance</button>
        <button class="filter-btn" data-type="experience">⭐ Experience</button>
        <button class="filter-btn" data-type="level">📈 Level</button>
        <button class="filter-btn" data-type="reputation">👍 Reputation</button>
      </div>

      <table id="leaderboardTable">
        <thead>
          <tr>
            <th style="width: 10%">Rank</th>
            <th style="width: 35%">User</th>
            <th style="width: 15%">Value</th>
            <th style="width: 15%">Level</th>
            <th style="width: 25%">Reputation</th>
          </tr>
        </thead>
        <tbody id="leaderboardBody">
          <tr>
            <td colspan="5" class="loading">⏳ Loading data...</td>
          </tr>
        </tbody>
      </table>

      <div class="pagination" id="pagination"></div>
    </div>

    <footer>
      <p>OpenBot v3.1 • GPL-3.0 License • <a href="https://github.com/OpenGitCode/OpenBot" target="_blank">github.com/OpenGitCode/OpenBot</a></p>
    </footer>
  </div>

  <script>
    let currentType = 'balance';
    let currentPage = 1;
    const itemsPerPage = 50;

    async function loadStats() {
      try {
        const response = await fetch('/api/stats');
        const data = await response.json();

        document.getElementById('totalUsers').textContent = data.totalUsers.toLocaleString('en-US');
        document.getElementById('totalBalance').textContent = '$' + data.totalBalance.toLocaleString('en-US');
        document.getElementById('avgBalance').textContent = '$' + data.avgBalance.toLocaleString('en-US');
        
        if (data.topUser) {
          document.getElementById('topUser').textContent = data.topUser.username || data.topUser.id.split('@')[0];
          document.getElementById('topUserBalance').textContent = '$' + data.topUser.balance.toLocaleString('en-US');
        }
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    }

    async function loadGroups() {
      try {
        const response = await fetch('/api/groups');
        const groups = await response.json();
        const select = document.getElementById('groupSelect');
        groups.forEach(g => {
          const option = document.createElement('option');
          option.value = g.id;
          option.textContent = g.name || 'Unnamed group';
          select.appendChild(option);
        });
      } catch (error) {
        console.error('Error loading groups:', error);
      }
    }

    async function loadLeaderboard(page = 1) {
      try {
        currentPage = page;
        const groupId = document.getElementById('groupSelect').value;
        const endpoint = groupId === 'global' 
          ? \`/api/leaderboard/\${currentType}?limit=\${itemsPerPage}&page=\${page}\`
          : \`/api/group/\${groupId}/leaderboard?type=\${currentType}\`;

        const response = await fetch(endpoint);
        const result = await response.json();
        const data = result.data || [];

        const tbody = document.getElementById('leaderboardBody');
        tbody.innerHTML = '';

        if (data.length === 0) {
          tbody.innerHTML = '<tr><td colspan="5" class="loading">No data available</td></tr>';
          return;
        }

        data.forEach((user, index) => {
          const row = tbody.insertRow();
          const value = currentType === 'balance' ? '$' + user[currentType].toLocaleString('en-US') : user[currentType];

          const escapeHtml = (unsafe) => {
            return (unsafe || '').toString()
                 .replace(/&/g, "&amp;")
                 .replace(/</g, "&lt;")
                 .replace(/>/g, "&gt;")
                 .replace(/"/g, "&quot;")
                 .replace(/'/g, "&#039;");
          };

          const safeUsername = escapeHtml(user.username || user.id.split('@')[0]);
          const safeId = escapeHtml(user.id.split('@')[0]);

          row.innerHTML = \`
            <td>#\${(page - 1) * itemsPerPage + index + 1}</td>
            <td><strong>\${safeUsername}</strong> <br><small style="color:#64748b">\${safeId}</small></td>
            <td><strong>\${value}</strong></td>
            <td>Lvl \${user.level}</td>
            <td>⭐ \${user.reputation}</td>
          \`;
        });
      } catch (error) {
        console.error('Error loading leaderboard:', error);
        document.getElementById('leaderboardBody').innerHTML = 
          '<tr><td colspan="5" class="error">Error loading data</td></tr>';
      }
    }

    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentType = this.dataset.type;
        currentPage = 1;
        loadLeaderboard(1);
      });
    });

    document.getElementById('groupSelect').addEventListener('change', () => {
      currentPage = 1;
      loadLeaderboard(1);
    });

    // Cargar datos iniciales
    loadStats();
    loadGroups();
    loadLeaderboard(1);

    // Actualizar cada 30 segundos
    setInterval(loadStats, 30000);
    setInterval(() => loadLeaderboard(currentPage), 30000);
  </script>
</body>
</html>
    `;
  }

  start(port) {
    this.app.listen(port, () => {
      logger.success(`🌐 Web panel available at http://localhost:${port}`);
    });
  }
}

export default WebPanel;
