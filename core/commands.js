/*!
 * OpenBot v3.1
 * GitHub: OpenGitCode/OpenBot
 * (c) 2026 OpenGit
 * GPL-3.0 License
 */

import { logger } from './logger.js';

class CommandHandler {
  constructor(db, economy, games, utils, advanced) {
    this.db = db;
    this.economy = economy;
    this.games = games;
    this.utils = utils;
    this.advanced = advanced;
    this.cooldowns = new Map();
  }

  isCooldown(userId, command) {
    const key = `${userId}:${command}`;
    const now = Date.now();
    if (this.cooldowns.has(key)) {
      const lastUse = this.cooldowns.get(key);
      if (now - lastUse < 2000) return true;
    }
    return false;
  }

  setCooldown(userId, command) {
    const key = `${userId}:${command}`;
    this.cooldowns.set(key, Date.now());
  }

  async execute(message, client, config) {
    try {
      const args = message.body.slice(config.prefix.length).trim().split(/\s+/);
      const command = args[0].toLowerCase();
      const params = args.slice(1);
      
      // REAL ID including server (@c.us, @lid, etc.)
      const senderId = message.author || message.from;

      if (this.isCooldown(senderId, command)) {
        return message.reply('⏰ *Wait 2 seconds*');
      }

      const user = await this.db.getUser(senderId);
      if (user && user.banned === 1) {
        return message.reply('⛔ *You are banned from using this bot.*');
      }

      this.setCooldown(senderId, command);

      // ==================== ECONOMY ====================
      if (command === 'balance' || command === 'bal') {
        message.reply(`💰 Your current balance is: *$-${user.balance.toLocaleString('en-US')}*`);
      }

      else if (command === 'daily') {
        const result = await this.economy.daily(senderId);
        message.reply(result.message);
      }

      else if (command === 'work') {
        const job = params[0];
        if (!job) {
          const list = this.economy.getJobsList();
          return message.reply(`👨‍🌾 *Available Jobs:*\n${list}\n\nUsage: !work [job]`);
        }
        const result = await this.economy.work(senderId, job);
        message.reply(result.message);
      }

      else if (command === 'transfer') {
        let targetId;
        let amountStr;
        if (message.hasQuotedMsg) {
          const quoted = await message.getQuotedMessage();
          targetId = quoted.author || quoted.from;
          amountStr = params[0];
        } else {
          targetId = params[0]?.replace(/[^0-9]/g, '') + (params[0]?.includes('@lid') ? '@lid' : '@c.us');
          amountStr = params[1];
        }
        const amount = parseInt(amountStr);
        if (!targetId || isNaN(amount) || amount <= 0 || amount > Number.MAX_SAFE_INTEGER) return message.reply('❌ *Usage:* !transfer [@user] [amount] or reply to a message. Amount must be a valid positive integer.');
        const result = await this.economy.transfer(senderId, targetId, amount);
        message.reply(result.message);
      }

      else if (command === 'leaderboard' || command === 'lb') {
        const lb = await this.db.getGlobalLeaderboard(10);
        let text = '🏆 *GLOBAL LEADERBOARD*\n━━━━━━━━━━━━━━\n';
        lb.forEach((u, index) => {
          text += `${index + 1}. *${u.username || 'User'}* - $${u.balance.toLocaleString()}\n`;
        });
        message.reply(text);
      }

      // ==================== GAMES ====================
      else if (command === 'coinflip' || command === 'cf') {
        const bet = parseInt(params[0]) || 100;
        if (bet > Number.MAX_SAFE_INTEGER) return message.reply('❌ *Invalid bet amount*');
        const choice = params[1]?.toLowerCase() || 'heads';
        const result = await this.games.coinflip(senderId, bet, choice);
        if (!result.success) return message.reply(result.message);
        message.reply(`${result.won ? '✅' : '❌'} It landed on *${result.result}*\n${result.won ? 'You won!' : 'You lost'}`);
      }

      else if (command === 'dice') {
        const bet = parseInt(params[0]) || 100;
        if (bet > Number.MAX_SAFE_INTEGER) return message.reply('❌ *Invalid bet amount*');
        const result = await this.games.dice(senderId, bet);
        if (!result.success) return message.reply(result.message);
        message.reply(`🎲 ${result.won ? '✅' : '❌'} Rolled: *${result.roll}*\n${result.won ? 'You won!' : 'You lost'}`);
      }

      else if (command === 'roulette') {
        const bet = parseInt(params[0]) || 100;
        if (bet > Number.MAX_SAFE_INTEGER) return message.reply('❌ *Invalid bet amount*');
        const number = parseInt(params[1]) || 0;
        const result = await this.games.roulette(senderId, bet, number);
        if (!result.success) return message.reply(result.message);
        message.reply(`${result.spin}\n${result.won ? '✅' : '❌'} ${result.won ? 'Winner!' : 'Loser'}`);
      }

      else if (command === 'slots') {
        const bet = parseInt(params[0]) || 100;
        if (bet > Number.MAX_SAFE_INTEGER) return message.reply('❌ *Invalid bet amount*');
        const result = await this.games.slots(senderId, bet);
        if (!result.success) return message.reply(result.message);
        message.reply(`${result.reels}\n${result.won ? '🎉 *JACKPOT!*' : '❌ *Try again*'}`);
      }

      else if (command === 'blackjack' || command === 'bj') {
        const bet = parseInt(params[0]) || 100;
        if (bet > Number.MAX_SAFE_INTEGER) return message.reply('❌ *Invalid bet amount*');
        const result = await this.games.blackjack(senderId, bet);
        if (!result.success) return message.reply(result.message);
        message.reply(`🃏 Cards: ${result.playerCards} (${result.playerValue})\nDealer: ${result.dealerCard}\n${result.won ? '✅ *YOU WON!*' : '❌ *YOU LOST*'}`);
      }

      else if (command === 'higherlow' || command === 'hl') {
        const bet = parseInt(params[0]) || 100;
        if (bet > Number.MAX_SAFE_INTEGER) return message.reply('❌ *Invalid bet amount*');
        const guess = params[1]?.toLowerCase() || 'high';
        const result = await this.games.higherlow(senderId, bet, guess);
        if (!result.success) return message.reply(result.message);
        message.reply(`${result.card}\n${result.won ? '✅ *Correct!*' : '❌ *Wrong*'}`);
      }

      // ==================== MINING ====================
      else if (command === 'mine') {
        const oreType = params[0] || 'coal';
        const result = await this.advanced.mine(senderId, oreType);
        message.reply(result.message);
      }

      else if (command === 'ores') {
        const list = this.advanced.getOresList();
        message.reply(`⛏️ *AVAILABLE ORES:*\n${list}`);
      }

      // ==================== TRADING ====================
      else if (command === 'stocks') {
        const list = this.advanced.getStocksList();
        message.reply(`📈 *STOCK MARKET:*\n${list}`);
      }

      else if (command === 'buy') {
        const stock = params[0]?.toUpperCase();
        const amount = parseInt(params[1]) || 1;
        const result = await this.advanced.buyStock(senderId, stock, amount);
        message.reply(result.message);
      }

      else if (command === 'sell') {
        const stock = params[0]?.toUpperCase();
        const amount = parseInt(params[1]) || 1;
        const result = await this.advanced.sellStock(senderId, stock, amount);
        message.reply(result.message);
      }

      // ==================== MISSIONS ====================
      else if (command === 'missions') {
        const list = await this.advanced.getMissions(senderId);
        if (list.length === 0) return message.reply('✨ *All missions completed!*');
        let text = '🎯 *AVAILABLE MISSIONS:*\n';
        list.forEach(m => {
          text += `${m.emoji} *${m.id}* - $${m.reward}\n└ ${m.description}\n`;
        });
        message.reply(text);
      }

      // ==================== UTILITY ====================
      else if (command === 'help') {
        message.reply(`
🚀 *OpenBot*
📌 *Version:* ${config.version}

💰 *ECONOMY*
▫️ !balance, !daily, !work, !transfer, !leaderboard

🎮 *GAMES*
▫️ !coinflip, !dice, !roulette, !slots, !blackjack, !higherlow

⛏️ *ADVANCED*
▫️ !mine, !ores, !buy, !sell, !stocks

🎯 *PROGRESS*
▫️ !missions, !rank

🛠️ *GENERAL*
▫️ !sticker (reply to photo)
▫️ !setmeta [text]
▫️ !git, !ping, !profile

> https://github.com/OpenGitCode/OpenBot
        `);
      }

      else if (command === 'git') {
        message.reply(`
🐙 *OpenBot GitHub*
Repo: https://github.com/OpenGitCode/OpenBot
Version: ${config.version}
License: GPL-3.0
        `);
      }

      else if (command === 'ping') {
        message.reply('🏓 *Pong!*');
      }

      else if (command === 'rank') {
        const rank = await this.db.getUserRank(senderId);
        message.reply(`🏅 *Your rank is #${rank}*`);
      }

      else if (command === 'profile') {
        const rank = await this.db.getUserRank(senderId);
        message.reply(`
👤 *USER PROFILE*
━━━━━━━━━━━━━━
📛 *Name:* ${user.username || 'Not registered'}
🆔 *ID:* ${senderId.split('@')[0]}
💰 *Balance:* $${user.balance.toLocaleString('en-US')}
🏦 *Bank:* $${user.bank.toLocaleString('en-US')}
📈 *Level:* ${user.level}
⭐ *Experience:* ${user.experience}
🏅 *Rank:* #${rank}
        `);
      }

      else if (command === 'setmeta') {
        const text = params.join(' ').substring(0, 50);
        if (!text) return message.reply('❌ *Usage:* !setmeta [Text]');
        await this.db.setStickerMeta(senderId, text);
        message.reply(`✅ *Metadata updated successfully.*`);
      }

      else if (command === 's' || command === 'sticker') {
        let mediaMessage = message;
        if (!message.hasMedia && message.hasQuotedMsg) {
          mediaMessage = await message.getQuotedMessage();
        }
        if (!mediaMessage.hasMedia) return message.reply('❌ *Reply to a photo or video.*');
        try {
          const media = await mediaMessage.downloadMedia();
          const meta = user?.stickerMeta || 'Made By: OpenBot';
          await client.sendMessage(message.from, media, {
            sendMediaAsSticker: true,
            stickerAuthor: meta,
            stickerName: 'OpenBot'
          });
        } catch (e) {
          message.reply('❌ *Error creating sticker.*');
        }
      }

    } catch (error) {
      logger.error(`Error: ${error.message}`);
    }
  }
}

export default CommandHandler;
