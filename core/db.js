/*!
 * OpenBot v3.1
 * https://github.com/OpenGitCode/OpenBot
 * (c) 2026 OpenGit
 * Released under GPL-3.0 License
 */

import Database from 'better-sqlite3';
import { logger } from './logger.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '../data');
const dbPath = path.join(dataDir, 'openbot.db');

class DatabaseManager {
  constructor() {
    this.db = null;
  }

  async init() {
    try {
      // Create data folder if it doesn't exist
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
        logger.info(`'data' folder created at: ${dataDir}`);
      }

      this.db = new Database(dbPath, { fileMustExist: false });
      this.db.pragma('journal_mode = WAL');
      this.db.pragma('synchronous = NORMAL');
      
      await this.createTables();

      // Automatic migrations
      const columns = [
        { table: 'users', column: 'stickerMeta', type: "TEXT DEFAULT 'Made By: OpenBot'" },
        { table: 'users', column: 'lastMine', type: 'DATETIME' },
        { table: 'users', column: 'bank', type: 'BIGINT DEFAULT 0' }
      ];

      for (const col of columns) {
        try {
          this.db.prepare(`ALTER TABLE ${col.table} ADD COLUMN ${col.column} ${col.type}`).run();
        } catch (e) {
          // Column already exists
        }
      }

      logger.success('Database initialized successfully');
    } catch (error) {
      logger.error(`Error initializing DB: ${error.message}`);
      throw error;
    }
  }

  async createTables() {
    const tables = [
      // Users Table (username is NOT unique to avoid pushname collisions)
      `CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT,
        balance BIGINT DEFAULT 0,
        bank BIGINT DEFAULT 0,
        level INTEGER DEFAULT 1,
        experience BIGINT DEFAULT 0,
        reputation INTEGER DEFAULT 0,
        lastDaily DATETIME,
        lastWork DATETIME,
        lastCrime DATETIME,
        lastMine DATETIME,
        warnings INTEGER DEFAULT 0,
        muted INTEGER DEFAULT 0,
        banned INTEGER DEFAULT 0,
        stickerMeta TEXT DEFAULT 'Made By: OpenBot',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,

      // Group Settings
      `CREATE TABLE IF NOT EXISTS group_settings (
        groupId TEXT PRIMARY KEY,
        onlyAdmin INTEGER DEFAULT 0
      )`,

      // Inventory
      `CREATE TABLE IF NOT EXISTS inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        itemId TEXT NOT NULL,
        quantity INTEGER DEFAULT 1,
        acquiredAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(userId) REFERENCES users(id),
        UNIQUE(userId, itemId)
      )`,

      // Transactions
      `CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        fromId TEXT,
        toId TEXT,
        amount BIGINT,
        type TEXT,
        description TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(fromId) REFERENCES users(id),
        FOREIGN KEY(toId) REFERENCES users(id)
      )`,

      // Events
      `CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT,
        eventType TEXT,
        data JSON,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(userId) REFERENCES users(id)
      )`
    ];

    for (const table of tables) {
      try {
        this.db.exec(table);
      } catch (error) {
        logger.error(`Error creating table: ${error.message}`);
      }
    }
  }

  // ========== USER ==========
  async getUser(userId) {
    try {
      const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?');
      let user = stmt.get(userId);
      if (!user) {
        return this.createUser(userId);
      }
      return user;
    } catch (error) {
      logger.error(`Error getting user: ${error.message}`);
      return null;
    }
  }

  async createUser(userId, username = null) {
    try {
      const stmt = this.db.prepare(
        'INSERT OR IGNORE INTO users (id, username) VALUES (?, ?)'
      );
      stmt.run(userId, username || `User_${userId.slice(0, 5)}`);
      return this.db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    } catch (error) {
      logger.error(`Error creating user: ${error.message}`);
      return null;
    }
  }

  async updateUserActivity(userId, username = null) {
    try {
      if (username) {
        const stmt = this.db.prepare('UPDATE users SET username = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run(username, userId);
      } else {
        const stmt = this.db.prepare('UPDATE users SET updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run(userId);
      }
    } catch (error) {
      logger.error(`Error updating activity: ${error.message}`);
    }
  }

  // ========== ECONOMY ==========
  async addBalance(userId, amount) {
    try {
      const stmt = this.db.prepare('UPDATE users SET balance = balance + ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
      stmt.run(amount, userId);
      return true;
    } catch (error) {
      logger.error(`Error adding balance: ${error.message}`);
      return false;
    }
  }

  async removeBalance(userId, amount) {
    try {
      const stmt = this.db.prepare('UPDATE users SET balance = balance - ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
      stmt.run(amount, userId);
      return true;
    } catch (error) {
      logger.error(`Error removing balance: ${error.message}`);
      return false;
    }
  }

  async addExperience(userId, exp) {
    try {
      const stmt = this.db.prepare('UPDATE users SET experience = experience + ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
      stmt.run(exp, userId);
      
      // Auto level up (rough estimation)
      const user = await this.getUser(userId);
      const newLevel = Math.floor(Math.sqrt(user.experience / 100)) + 1;
      if (newLevel > user.level) {
        this.db.prepare('UPDATE users SET level = ? WHERE id = ?').run(newLevel, userId);
      }
      return true;
    } catch (error) {
      logger.error(`Error adding experience: ${error.message}`);
      return false;
    }
  }

  async getInventory(userId) {
    try {
      const stmt = this.db.prepare('SELECT * FROM inventory WHERE userId = ?');
      return stmt.all(userId);
    } catch (error) {
      logger.error(`Error getting inventory: ${error.message}`);
      return [];
    }
  }

  async addItem(userId, itemId, quantity = 1) {
    try {
      const stmt = this.db.prepare(`
        INSERT INTO inventory (userId, itemId, quantity) 
        VALUES (?, ?, ?) 
        ON CONFLICT(userId, itemId) DO UPDATE SET quantity = quantity + ?
      `);
      stmt.run(userId, itemId, quantity, quantity);
      return true;
    } catch (error) {
      logger.error(`Error adding item: ${error.message}`);
      return false;
    }
  }

  async removeItem(userId, itemId, quantity = 1) {
    try {
      const stmt = this.db.prepare('UPDATE inventory SET quantity = quantity - ? WHERE userId = ? AND itemId = ?');
      stmt.run(quantity, userId, itemId);
      return true;
    } catch (error) {
      logger.error(`Error removing item: ${error.message}`);
      return false;
    }
  }

  // ========== GLOBAL ==========
  async getGlobalLeaderboard(limit = 10) {
    try {
      const stmt = this.db.prepare('SELECT username, balance FROM users ORDER BY balance DESC LIMIT ?');
      return stmt.all(limit);
    } catch (error) {
      logger.error(`Error getting leaderboard: ${error.message}`);
      return [];
    }
  }

  async getLeaderboard(limit = 50, type = 'balance') {
    try {
      const allowedTypes = ['balance', 'experience', 'level', 'reputation'];
      const orderBy = allowedTypes.includes(type) ? type : 'balance';
      const stmt = this.db.prepare(`SELECT * FROM users ORDER BY ${orderBy} DESC LIMIT ?`);
      return stmt.all(limit);
    } catch (error) {
      logger.error(`Error getting extended leaderboard: ${error.message}`);
      return [];
    }
  }

  async getUserRank(userId) {
    try {
      const stmt = this.db.prepare('SELECT COUNT(*) as rank FROM users WHERE balance > (SELECT balance FROM users WHERE id = ?)');
      const result = stmt.get(userId);
      return result ? result.rank + 1 : 0;
    } catch (error) {
      logger.error(`Error getting rank: ${error.message}`);
      return 0;
    }
  }

  // ========== MISC ==========
  async setStickerMeta(userId, meta) {
    try {
      const stmt = this.db.prepare('UPDATE users SET stickerMeta = ? WHERE id = ?');
      stmt.run(meta, userId);
      return true;
    } catch (error) {
      logger.error(`Error setting sticker meta: ${error.message}`);
      return false;
    }
  }

  async banUser(userId) {
    try {
      const stmt = this.db.prepare('UPDATE users SET banned = 1 WHERE id = ?');
      stmt.run(userId);
      return true;
    } catch (error) {
      logger.error(`Error banning user: ${error.message}`);
      return false;
    }
  }

  async unbanUser(userId) {
    try {
      const stmt = this.db.prepare('UPDATE users SET banned = 0 WHERE id = ?');
      stmt.run(userId);
      return true;
    } catch (error) {
      logger.error(`Error unbanning user: ${error.message}`);
      return false;
    }
  }
}

export default DatabaseManager;
