/*!
 * OpenBot v3.0 - Advanced Systems
 * Mining, Trading, Missions and more
 * GitHub: OpenGitCode/OpenBot
 * (c) 2026 OpenGit
 * GPL-3.0 License
 */

import { logger } from './logger.js';

class AdvancedSystems {
  constructor(db, economy) {
    this.db = db;
    this.economy = economy;
    
    // Mining System
    this.ores = {
      coal: { reward: 100, time: 30, difficulty: 1, emoji: '⬛' },
      copper: { reward: 200, time: 45, difficulty: 2, emoji: '🟧' },
      silver: { reward: 400, time: 60, difficulty: 3, emoji: '⚪' },
      gold: { reward: 800, time: 90, difficulty: 4, emoji: '🟨' },
      diamond: { reward: 2000, time: 120, difficulty: 5, emoji: '💎' }
    };

    // Trading System
    this.stocks = {
      TECH: { volatility: 0.15, basePrice: 100, emoji: '💻' },
      GOLD: { volatility: 0.08, basePrice: 1000, emoji: '🏆' },
      ENERGY: { volatility: 0.12, basePrice: 50, emoji: '⚡' },
      CRYPTO: { volatility: 0.25, basePrice: 500, emoji: '₿' }
    };

    // Mission System
    this.missions = {
      daily_login: { reward: 500, description: 'Daily Login', emoji: '📅' },
      win_5_games: { reward: 2000, description: 'Win 5 games', emoji: '🎮' },
      earn_10k: { reward: 5000, description: 'Earn 10k working', emoji: '💼' },
      reach_level_10: { reward: 10000, description: 'Reach level 10', emoji: '📈' },
      transfer_money: { reward: 1000, description: 'Transfer 1k+', emoji: '💸' }
    };
  }

  // ========== MINING ==========
  async mine(userId, oreType) {
    try {
      const ore = this.ores[oreType];
      if (!ore) return { success: false, message: '⛏️ Invalid ore type' };

      const user = await this.db.getUser(userId);
      if (!user) return { success: false, message: 'User not found' };

      // Cooldown 15 minutes
      const lastMine = user.lastMine ? new Date(user.lastMine).getTime() : 0;
      const cooldown = 900000;
      const timePassed = Date.now() - lastMine;
      
      if (timePassed < cooldown && lastMine !== 0) {
        const waitTime = Math.ceil((cooldown - timePassed) / 60000);
        return {
          success: false,
          message: `⏱️ Come back in ${waitTime} minutes`
        };
      }

      const successChance = Math.max(0.5, 1 - (ore.difficulty * 0.1));
      const success = Math.random() < successChance;

      if (success) {
        const variance = 0.9 + Math.random() * 0.2;
        const reward = Math.floor(ore.reward * variance);
        
        await this.db.addBalance(userId, reward);
        await this.db.addExperience(userId, ore.difficulty * 15);
        
        const stmt = this.db.db.prepare('UPDATE users SET lastMine = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run(userId);

        return {
          success: true,
          message: `${ore.emoji} Success! You earned **$${reward}** of ${oreType}`
        };
      } else {
        return {
          success: false,
          message: `${ore.emoji} ❌ Mining failed. Try again later.`
        };
      }
    } catch (error) {
      logger.error(`Error in mine: ${error.message}`);
      return { success: false, message: 'Mining error' };
    }
  }

  // ========== TRADING ==========
  async buyStock(userId, stock, shares = 1) {
    try {
      if (isNaN(shares) || shares <= 0) return { success: false, message: '❌ Invalid shares amount' };
      const stockData = this.stocks[stock];
      if (!stockData) return { success: false, message: '📊 Stock not found' };

      const user = await this.db.getUser(userId);
      if (!user) return { success: false, message: 'User not found' };

      const priceVariation = 0.8 + Math.random() * 0.4;
      const pricePerShare = Math.floor(stockData.basePrice * priceVariation);
      const totalCost = pricePerShare * shares;

      if (user.balance < totalCost) {
        return { success: false, message: `💰 You need $${totalCost} to buy ${shares} shares` };
      }

      await this.db.removeBalance(userId, totalCost);
      await this.db.addItem(userId, `stock_${stock}`, shares);

      return {
        success: true,
        message: `📈 Purchased ${shares} shares of *${stock}* at $${pricePerShare}/share (Total: $${totalCost})`
      };
    } catch (error) {
      logger.error(`Error in buyStock: ${error.message}`);
      return { success: false, message: 'Buy stock error' };
    }
  }

  async sellStock(userId, stock, shares = 1) {
    try {
      if (isNaN(shares) || shares <= 0) return { success: false, message: '❌ Invalid shares amount' };
      const stockData = this.stocks[stock];
      if (!stockData) return { success: false, message: '📊 Stock not found' };

      const inventory = await this.db.getInventory(userId);
      const hasStock = inventory.find(item => item.itemId === `stock_${stock}`);

      if (!hasStock || hasStock.quantity < shares) {
        return { success: false, message: `📊 Not enough shares of ${stock}` };
      }

      const priceVariation = 0.8 + Math.random() * 0.4;
      const pricePerShare = Math.floor(stockData.basePrice * priceVariation);
      const totalRevenue = pricePerShare * shares;

      await this.db.removeItem(userId, `stock_${stock}`, shares);
      await this.db.addBalance(userId, totalRevenue);

      return {
        success: true,
        message: `💰 Sold ${shares} shares of *${stock}* at $${pricePerShare}/share (Total: $${totalRevenue})`
      };
    } catch (error) {
      logger.error(`Error in sellStock: ${error.message}`);
      return { success: false, message: 'Sell stock error' };
    }
  }

  // ========== MISSIONS ==========
  async getMissions(userId) {
    try {
      const user = await this.db.getUser(userId);
      if (!user) return [];

      const missionsList = [];
      
      if (!user.lastDaily || (Date.now() - new Date(user.lastDaily).getTime()) > 86400000) {
        missionsList.push({
          id: 'daily_login',
          ...this.missions.daily_login,
          completed: false
        });
      }

      missionsList.push({
        id: 'win_5_games',
        ...this.missions.win_5_games,
        completed: false,
        progress: `${user.gamesWon || 0}/5`
      });

      return missionsList;
    } catch (error) {
      logger.error(`Error in getMissions: ${error.message}`);
      return [];
    }
  }

  async completeMission(userId, missionId) {
    try {
      const mission = this.missions[missionId];
      if (!mission) return { success: false, message: '❌ Mission not found' };

      const user = await this.db.getUser(userId);
      if (!user) return { success: false, message: 'User not found' };

      const stmt = this.db.db.prepare(
        'INSERT INTO events (userId, eventType, data) VALUES (?, ?, ?)'
      );
      stmt.run(userId, 'mission_completed', JSON.stringify({ missionId, reward: mission.reward }));

      await this.db.addBalance(userId, mission.reward);
      await this.db.addExperience(userId, 50);

      return {
        success: true,
        message: `✅ Mission completed! You earned **$${mission.reward}**`
      };
    } catch (error) {
      logger.error(`Error in completeMission: ${error.message}`);
      return { success: false, message: 'Mission completion error' };
    }
  }

  // ========== UTILITIES ==========
  getOresList() {
    return Object.entries(this.ores)
      .map(([id, ore]) => `${ore.emoji} *${id}* - $${ore.reward} | Difficulty: ${ore.difficulty}`)
      .join('\n');
  }

  getStocksList() {
    return Object.entries(this.stocks)
      .map(([symbol, data]) => `${data.emoji} *${symbol}* - $${data.basePrice} | Vol: ${Math.round(data.volatility * 100)}%`)
      .join('\n');
  }

  getMissionsList() {
    return Object.entries(this.missions)
      .map(([id, mission]) => `${mission.emoji} *${id}* - $${mission.reward} | ${mission.description}`)
      .join('\n');
  }
}

export default AdvancedSystems;
