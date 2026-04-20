/*!
 * OpenBot v3.0
 * https://github.com/OpenGitCode/OpenBot/
 * (c) 2026 OpenGit
 * Released under GPL-3.0 License
 */

import { logger } from './logger.js';
import axios from 'axios';

class UtilityManager {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 3600000; // 1 hour
  }

  // ========== TEXT UTILITIES ==========
  formatNumber(num) {
    return new Intl.NumberFormat('en-US').format(num);
  }

  formatCurrency(amount) {
    return `$${this.formatNumber(amount)}`;
  }

  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  generateId() {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // ========== PROGRESS BAR ==========
  createProgressBar(current, max, length = 20) {
    const percentage = Math.min(current / max, 1);
    const filled = Math.floor(length * percentage);
    const empty = length - filled;

    const bar = '█'.repeat(filled) + '░'.repeat(empty);
    const percent = Math.round(percentage * 100);

    return `[${bar}] ${percent}%`;
  }

  // ========== EMBED/CARD HELPERS ==========
  createUserCard(user) {
    const levelExp = user.level * 1000;
    const expProgress = user.experience % levelExp;
    const progressBar = this.createProgressBar(expProgress, levelExp, 15);

    return `
╔════════════════════════════════════╗
║ *${user.username || user.id}*
║ 💰 Balance: $${this.formatNumber(user.balance)}
║ 🏦 Bank: $${this.formatNumber(user.bank)}
║ 📊 Level: ${user.level}
║ ⭐ Experience: ${this.formatNumber(user.experience)}
║ ${progressBar}
║ 🏅 Reputation: ${user.reputation}
║ ⚠️  Warnings: ${user.warnings}
╚════════════════════════════════════╝
    `;
  }

  // ========== TIME UTILITIES ==========
  getTimeUntilDaily(lastDaily) {
    if (!lastDaily) return 'Available now';

    const now = Date.now();
    const next = new Date(lastDaily).getTime() + 86400000;
    const diff = next - now;

    if (diff <= 0) return 'Available now';

    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);

    return `${hours}h ${minutes}m`;
  }

  secondsToTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    const parts = [];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (secs > 0) parts.push(`${secs}s`);

    return parts.join(' ') || '0s';
  }

  // ========== VALIDATION ==========
  isValidUserId(id) {
    return /^\d+(@c\.us|@lid)$/.test(id);
  }

  isValidNumber(num) {
    return !isNaN(num) && isFinite(num);
  }
}

export default UtilityManager;
