/*!
 * OpenBot v3.1 - Games Engine
 * GitHub: OpenGitCode/OpenBot
 * (c) 2026 OpenGit
 * GPL-3.0 License
 */

import { logger } from './logger.js';

class GamesEngine {
  constructor(db) {
    this.db = db;
    this.games = {
      coinflip: { chance: 0.5, multiplier: 1, name: 'Coin Flip' },
      dice: { chance: 1/6, multiplier: 5, name: 'Dice' },
      roulette: { chance: 1/37, multiplier: 35, name: 'Roulette' },
      higherlow: { chance: 0.5, multiplier: 2, name: 'Higher/Lower' },
      slots: { chance: 0.046, multiplier: 10, name: 'Slots' },
      blackjack: { chance: 0.45, multiplier: 1.5, name: 'Blackjack' },
      lottery: { chance: 0.01, multiplier: 50, name: 'Lottery' }
    };
  }

  async coinflip(userId, bet, choice = 'heads') {
    try {
      if (isNaN(bet) || bet <= 0) return { success: false, message: '❌ Invalid bet amount' };
      const user = await this.db.getUser(userId);
      if (!user || user.balance < bet) return { success: false, message: '❌ Not enough balance' };

      const flip = Math.random() < 0.5 ? 'heads' : 'tails';
      const won = flip === choice.toLowerCase();

      if (won) {
        await this.db.addBalance(userId, bet);
        return { success: true, won: true, result: flip === 'heads' ? '🪙 HEADS' : '🪙 TAILS', winnings: bet, newBalance: user.balance + bet };
      } else {
        await this.db.removeBalance(userId, bet);
        return { success: true, won: false, result: flip === 'heads' ? '🪙 HEADS' : '🪙 TAILS', loss: bet, newBalance: user.balance - bet };
      }
    } catch (error) {
      logger.error(`Error in coinflip: ${error.message}`);
      return { success: false, message: 'Game error' };
    }
  }

  async dice(userId, bet, prediction = null) {
    try {
      if (isNaN(bet) || bet <= 0) return { success: false, message: '❌ Invalid bet amount' };
      const user = await this.db.getUser(userId);
      if (!user || user.balance < bet) return { success: false, message: '❌ Not enough balance' };

      const roll = Math.floor(Math.random() * 6) + 1;
      
      // If no prediction, it's a simple roll where you win if it's 4, 5, or 6
      const won = prediction ? roll === parseInt(prediction) : roll >= 4;

      if (won) {
        const multiplier = prediction ? 5 : 1.5;
        const winnings = Math.floor(bet * multiplier);
        await this.db.addBalance(userId, winnings);
        return { success: true, won: true, roll: roll, winnings, newBalance: user.balance + winnings };
      } else {
        await this.db.removeBalance(userId, bet);
        return { success: true, won: false, roll: roll, loss: bet, newBalance: user.balance - bet };
      }
    } catch (error) {
      logger.error(`Error in dice: ${error.message}`);
      return { success: false, message: 'Game error' };
    }
  }

  async roulette(userId, bet, prediction) {
    try {
      if (isNaN(bet) || bet <= 0) return { success: false, message: '❌ Invalid bet amount' };
      const user = await this.db.getUser(userId);
      if (!user || user.balance < bet) return { success: false, message: '❌ Not enough balance' };

      const spin = Math.floor(Math.random() * 37);
      const won = spin === parseInt(prediction);

      if (won) {
        const winnings = Math.floor(bet * 35);
        await this.db.addBalance(userId, winnings);
        return { success: true, won: true, spin: `🎡 ${spin}`, winnings, newBalance: user.balance + winnings };
      } else {
        await this.db.removeBalance(userId, bet);
        return { success: true, won: false, spin: `🎡 ${spin}`, loss: bet, newBalance: user.balance - bet };
      }
    } catch (error) {
      logger.error(`Error in roulette: ${error.message}`);
      return { success: false, message: 'Game error' };
    }
  }

  async higherlow(userId, bet, guess) {
    try {
      if (isNaN(bet) || bet <= 0) return { success: false, message: '❌ Invalid bet amount' };
      const user = await this.db.getUser(userId);
      if (!user || user.balance < bet) return { success: false, message: '❌ Not enough balance' };

      const card = Math.floor(Math.random() * 13) + 1;
      const isHigh = card >= 7;
      const won = (guess.toLowerCase() === 'high' && isHigh) || (guess.toLowerCase() === 'low' && !isHigh);

      if (won) {
        const winnings = Math.floor(bet * 2);
        await this.db.addBalance(userId, winnings);
        return { success: true, won: true, card: `🃏 ${card}`, winnings, newBalance: user.balance + winnings };
      } else {
        await this.db.removeBalance(userId, bet);
        return { success: true, won: false, card: `🃏 ${card}`, loss: bet, newBalance: user.balance - bet };
      }
    } catch (error) {
      logger.error(`Error in higherlow: ${error.message}`);
      return { success: false, message: 'Game error' };
    }
  }

  async slots(userId, bet) {
    try {
      if (isNaN(bet) || bet <= 0) return { success: false, message: '❌ Invalid bet amount' };
      const user = await this.db.getUser(userId);
      if (!user || user.balance < bet) return { success: false, message: '❌ Not enough balance' };

      const symbols = ['🍎', '🍊', '🍋', '🍌', '🍓', '⭐'];
      const reel1 = symbols[Math.floor(Math.random() * symbols.length)];
      const reel2 = symbols[Math.floor(Math.random() * symbols.length)];
      const reel3 = symbols[Math.floor(Math.random() * symbols.length)];

      const won = reel1 === reel2 && reel2 === reel3;

      if (won) {
        const winnings = Math.floor(bet * 10);
        await this.db.addBalance(userId, winnings);
        return { success: true, won: true, reels: `${reel1} ${reel2} ${reel3}`, winnings, newBalance: user.balance + winnings };
      } else {
        await this.db.removeBalance(userId, bet);
        return { success: true, won: false, reels: `${reel1} ${reel2} ${reel3}`, loss: bet, newBalance: user.balance - bet };
      }
    } catch (error) {
      logger.error(`Error in slots: ${error.message}`);
      return { success: false, message: 'Game error' };
    }
  }

  async blackjack(userId, bet) {
    try {
      if (isNaN(bet) || bet <= 0) return { success: false, message: '❌ Invalid bet amount' };
      const user = await this.db.getUser(userId);
      if (!user || user.balance < bet) return { success: false, message: '❌ Not enough balance' };

      const getCardValue = (card) => {
        if (card === 'A') return 11;
        if (['K', 'Q', 'J'].includes(card)) return 10;
        return parseInt(card);
      };

      const getRandomCard = () => {
        const cards = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        return cards[Math.floor(Math.random() * cards.length)];
      };

      const playerCard1 = getRandomCard();
      const playerCard2 = getRandomCard();
      const dealerCard1 = getRandomCard();

      const playerValue = getCardValue(playerCard1) + getCardValue(playerCard2);
      const dealerValue = getCardValue(dealerCard1);

      let won = false;

      if (playerValue > 21) {
        won = false;
      } else if (playerValue === 21) {
        won = true;
      } else if (dealerValue > 21) {
        won = true;
      } else if (playerValue > dealerValue) {
        won = true;
      }

      if (won) {
        const winnings = Math.floor(bet * 1.5);
        await this.db.addBalance(userId, winnings);
        return { success: true, won: true, playerCards: `${playerCard1} ${playerCard2}`, playerValue, dealerCard: dealerCard1, dealerValue, winnings, newBalance: user.balance + winnings };
      } else {
        await this.db.removeBalance(userId, bet);
        return { success: true, won: false, playerCards: `${playerCard1} ${playerCard2}`, playerValue, dealerCard: dealerCard1, dealerValue, loss: bet, newBalance: user.balance - bet };
      }
    } catch (error) {
      logger.error(`Error in blackjack: ${error.message}`);
      return { success: false, message: 'Game error' };
    }
  }

  async lottery(userId, bet, numbers = []) {
    try {
      if (isNaN(bet) || bet <= 0) return { success: false, message: '❌ Invalid bet amount' };
      const user = await this.db.getUser(userId);
      if (!user || user.balance < bet) return { success: false, message: '❌ Not enough balance' };

      const winningNumbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 49) + 1);
      const matched = numbers.filter(n => winningNumbers.includes(n)).length;

      if (matched === 6) {
        const winnings = Math.floor(bet * 50);
        await this.db.addBalance(userId, winnings);
        return { success: true, won: true, matched: 6, winnings, newBalance: user.balance + winnings };
      } else {
        await this.db.removeBalance(userId, bet);
        return { success: true, won: false, matched, loss: bet, newBalance: user.balance - bet };
      }
    } catch (error) {
      logger.error(`Error in lottery: ${error.message}`);
      return { success: false, message: 'Game error' };
    }
  }

  getGamesList() {
    return this.games;
  }
}

export default GamesEngine;
