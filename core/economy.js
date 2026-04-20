/*!
 * OpenBot v3.0
 * https://github.com/OpenGitCode/OpenBot
 * (c) 2026 OpenGit
 * Released under GPL-3.0 License
 */

import { logger } from './logger.js';

class EconomySystem {
  constructor(db) {
    this.db = db;
    
    // Job Configuration
    this.jobs = {
      farmer: { earnings: 150, time: 30, difficulty: 1, emoji: '👨‍🌾' },
      miner: { earnings: 300, time: 60, difficulty: 2, emoji: '⛏️' },
      builder: { earnings: 400, time: 90, difficulty: 3, emoji: '👷' },
      hacker: { earnings: 600, time: 120, difficulty: 4, emoji: '💻' },
      trader: { earnings: 800, time: 180, difficulty: 5, emoji: '📈' }
    };

    // Crimes
    this.crimes = {
      pickpocket: { earnings: 50, risk: 20, time: 10, emoji: '🎭' },
      robbery: { earnings: 300, risk: 60, time: 30, emoji: '🔫' },
      fraud: { earnings: 500, risk: 50, time: 60, emoji: '💳' },
      heist: { earnings: 2000, risk: 85, time: 120, emoji: '💎' }
    };

    // Shop items
    this.shop = {
      lootbox_common: { price: 500, rarity: 'common', emoji: '📦', rewards: { coins: [100, 300] } },
      lootbox_rare: { price: 2000, rarity: 'rare', emoji: '🎁', rewards: { coins: [500, 1500] } },
      lootbox_legendary: { price: 10000, rarity: 'legendary', emoji: '👑', rewards: { coins: [3000, 8000] } },
      pet_dog: { price: 5000, rarity: 'pet', emoji: '🐕', rewards: {} },
      pet_cat: { price: 3000, rarity: 'pet', emoji: '🐱', rewards: {} },
      multiplier_2x: { price: 15000, rarity: 'boost', emoji: '⚡', rewards: {} }
    };

    // Fines
    this.fines = {
      warning: 0,
      mute: 0,
      kick: 0,
      ban: 0
    };
  }

  // ========== JOBS ==========
  async work(userId, jobType) {
    try {
      const job = this.jobs[jobType];
      if (!job) return { success: false, message: 'Invalid job type' };

      const user = await this.db.getUser(userId);
      if (!user) return { success: false, message: 'User not found' };

      // Check cooldown (5 minutes)
      if (user.lastWork) {
        const cooldown = 300000;
        const timePassed = Date.now() - new Date(user.lastWork).getTime();
        if (timePassed < cooldown) {
          return { 
            success: false, 
            message: `⏱️ Wait ${Math.ceil((cooldown - timePassed) / 1000)} seconds` 
          };
        }
      }

      const variance = 0.8 + Math.random() * 0.4;
      const earnings = Math.floor(job.earnings * variance);

      await this.db.addBalance(userId, earnings);
      await this.db.addExperience(userId, job.difficulty * 10);

      const stmt = this.db.db.prepare('UPDATE users SET lastWork = CURRENT_TIMESTAMP WHERE id = ?');
      stmt.run(userId);

      return {
        success: true,
        earnings,
        message: `${job.emoji} You completed your work as ${jobType} and earned **$${earnings}**`
      };
    } catch (error) {
      logger.error(`Error in work: ${error.message}`);
      return { success: false, message: 'Error executing work' };
    }
  }

  // ========== CRIMES ==========
  async crime(userId, crimeType) {
    try {
      const crime = this.crimes[crimeType];
      if (!crime) return { success: false, message: 'Invalid crime type' };

      const user = await this.db.getUser(userId);
      if (!user) return { success: false, message: 'User not found' };

      // Cooldown 10 minutes
      if (user.lastCrime) {
        const cooldown = 600000;
        const timePassed = Date.now() - new Date(user.lastCrime).getTime();
        if (timePassed < cooldown) {
          return { 
            success: false, 
            message: `⏱️ Wait ${Math.ceil((cooldown - timePassed) / 1000)} seconds` 
          };
        }
      }

      const success = Math.random() * 100 > crime.risk;

      if (success) {
        const earnings = crime.earnings;
        await this.db.addBalance(userId, earnings);
        await this.db.addExperience(userId, 20);

        const stmt = this.db.db.prepare('UPDATE users SET lastCrime = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run(userId);

        return {
          success: true,
          earnings,
          message: `${crime.emoji} Success! You earned **$${earnings}** 💰`
        };
      } else {
        const fine = Math.floor(crime.earnings * 0.5);
        await this.db.removeBalance(userId, fine);
        
        const stmt = this.db.db.prepare('UPDATE users SET warnings = warnings + 1, lastCrime = CURRENT_TIMESTAMP WHERE id = ?');
        stmt.run(userId);

        return {
          success: false,
          message: `😰 You failed! You paid **$${fine}** as a fine and received a warning`
        };
      }
    } catch (error) {
      logger.error(`Error in crime: ${error.message}`);
      return { success: false, message: 'Error executing crime' };
    }
  }

  // ========== DAILY REWARD ==========
  async daily(userId) {
    try {
      const user = await this.db.getUser(userId);
      if (!user) {
        await this.db.createUser(userId);
        return this.daily(userId);
      }

      if (user.lastDaily) {
        const cooldown = 86400000; // 24 hours
        const timePassed = Date.now() - new Date(user.lastDaily).getTime();
        if (timePassed < cooldown) {
          const hoursLeft = Math.ceil((cooldown - timePassed) / 3600000);
          return { 
            success: false, 
            message: `⏰ Come back in ${hoursLeft} hours` 
          };
        }
      }

      const dailyReward = 1000;
      await this.db.addBalance(userId, dailyReward);

      const stmt = this.db.db.prepare('UPDATE users SET lastDaily = CURRENT_TIMESTAMP WHERE id = ?');
      stmt.run(userId);

      return {
        success: true,
        earnings: dailyReward,
        message: `🎁 Daily reward! You received **$${dailyReward}**`
      };
    } catch (error) {
      logger.error(`Error in daily: ${error.message}`);
      return { success: false, message: 'Error claiming daily reward' };
    }
  }

  // ========== BALANCE & BANK ==========
  async getBalance(userId) {
    try {
      const user = await this.db.getUser(userId);
      return user ? user.balance : 0;
    } catch (error) {
      logger.error(`Error getting balance: ${error.message}`);
      return 0;
    }
  }

  async deposit(userId, amount) {
    try {
      const user = await this.db.getUser(userId);
      if (!user || user.balance < amount) {
        return { success: false, message: 'Not enough balance' };
      }

      await this.db.removeBalance(userId, amount);
      
      const stmt = this.db.db.prepare('UPDATE users SET bank = bank + ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
      stmt.run(amount, userId);

      return { success: true, message: `💳 Deposited **$${amount}** into the bank` };
    } catch (error) {
      logger.error(`Error depositing: ${error.message}`);
      return { success: false, message: 'Transaction error' };
    }
  }

  async withdraw(userId, amount) {
    try {
      const user = await this.db.getUser(userId);
      if (!user || user.bank < amount) {
        return { success: false, message: 'Not enough bank balance' };
      }

      await this.db.addBalance(userId, amount);
      
      const stmt = this.db.db.prepare('UPDATE users SET bank = bank - ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
      stmt.run(amount, userId);

      return { success: true, message: `🏧 Withdrew **$${amount}** from the bank` };
    } catch (error) {
      logger.error(`Error withdrawing: ${error.message}`);
      return { success: false, message: 'Transaction error' };
    }
  }

  // ========== TRANSFER ==========
  async transfer(fromId, toId, amount) {
    try {
      if (amount <= 0) return { success: false, message: 'Invalid amount' };
      if (fromId === toId) return { success: false, message: 'Cannot transfer to yourself' };

      const from = await this.db.getUser(fromId);
      const to = await this.db.getUser(toId);

      if (!from || !to) return { success: false, message: 'User not found' };
      if (from.balance < amount) return { success: false, message: 'Not enough balance' };

      const tax = Math.floor(amount * 0.05);
      const netAmount = amount - tax;

      await this.db.removeBalance(fromId, amount);
      await this.db.addBalance(toId, netAmount);

      return {
        success: true,
        message: `✅ Transferred **$${amount}** (Tax: $${tax})`,
        details: { sent: amount, tax, received: netAmount }
      };
    } catch (error) {
      logger.error(`Error transferring: ${error.message}`);
      return { success: false, message: 'Transaction error' };
    }
  }

  // ========== SHOP ==========
  async buyItem(userId, itemId) {
    try {
      const item = this.shop[itemId];
      if (!item) return { success: false, message: 'Item not found' };

      const user = await this.db.getUser(userId);
      if (!user || user.balance < item.price) {
        return { success: false, message: `Not enough balance ($${item.price})` };
      }

      await this.db.removeBalance(userId, item.price);
      await this.db.addItem(userId, itemId);

      return {
        success: true,
        message: `${item.emoji} Purchased **${itemId}** for **$${item.price}**`
      };
    } catch (error) {
      logger.error(`Error buying item: ${error.message}`);
      return { success: false, message: 'Purchase error' };
    }
  }

  getShopList() {
    const list = Object.entries(this.shop).map(([id, item]) => {
      return `${item.emoji} **${id}** - $${item.price} (${item.rarity})`;
    });
    return list.join('\n');
  }

  getJobsList() {
    const list = Object.entries(this.jobs).map(([id, job]) => {
      return `${job.emoji} **${id}** - $${job.earnings} | Difficulty: ${job.difficulty}`;
    });
    return list.join('\n');
  }

  getCrimesList() {
    const list = Object.entries(this.crimes).map(([id, crime]) => {
      return `${crime.emoji} **${id}** - $${crime.earnings} | Risk: ${crime.risk}%`;
    });
    return list.join('\n');
  }
}

export default EconomySystem;
