/*!
 * OpenBot v3.0
 * https://github.com/OpenGitCode/OpenBot
 * (c) 2026 OpenGit
 * Released under GPL-3.0 License
 */

import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import { logger } from './core/logger.js';
import DatabaseManager from './core/db.js';
import CommandHandler from './core/commands.js';
import EconomySystem from './core/economy.js';
import GamesEngine from './core/games.js';
import UtilityManager from './core/utils.js';
import AdvancedSystems from './core/advanced_systems.js';
import WebPanel from './panel/server.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

class OpenBot {
  constructor() {
    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: './.wwebjs_auth'
      }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      }
    });

    this.db = new DatabaseManager();
    this.economy = new EconomySystem(this.db);
    this.games = new GamesEngine(this.db);
    this.utils = new UtilityManager();
    this.advanced = new AdvancedSystems(this.db, this.economy);
    this.commands = new CommandHandler(this.db, this.economy, this.games, this.utils, this.advanced);
    this.webPanel = new WebPanel(this.db, this.client);
    
    this.config = {
      prefix: process.env.BOT_PREFIX || '!',
      ownerID: process.env.OWNER_ID || '1234567890@c.us',
      botName: 'OpenBot',
      version: '3.0.0',
      creator: 'OpenGit',
      startTime: Date.now()
    };

    this.setupEvents();
  }

  setupEvents() {
    this.client.on('qr', (qr) => {
      logger.info('📱 Escanea este código QR con WhatsApp:');
      // Intento de renderizar QR en terminal, si falla se muestra el texto
      import('qrcode-terminal').then(qrc => {
        qrc.generate(qr, { small: true });
      }).catch(() => {
        logger.warn('⚠️ Si el QR se ve roto, copia el siguiente texto y genéralo en https://es.qr-code-generator.com/ (opción Texto):');
        console.log('\n' + qr + '\n');
      });
    });

    this.client.on('ready', () => {
      logger.success('✅ ✅ OpenBot v3.0.0 está listo!');
      logger.info(`🎯 Cuenta: ${this.client.info.pushname}`);
      logger.success(`🔗 Panel web: http://localhost:${process.env.PORT || 3000}`);
      logger.success(`📌 Versión: ${this.config.version}`);
      logger.success(`🎮 7 Juegos disponibles`);
      logger.success(`👤 Creador: ${this.config.creator}`);
    });

    this.client.on('message', (message) => this.handleMessage(message));
    
    this.client.on('disconnected', (reason) => {
      logger.error(`❌ Desconectado: ${reason}`);
      process.exit(1);
    });
  }

  async handleMessage(message) {
    try {
      const senderId = message.author || message.from;
      const contact = await message.getContact();
      await this.db.updateUserActivity(senderId, contact.pushname || contact.name);

      const content = message.body.trim();
      if (content.startsWith(this.config.prefix)) {
        await this.commands.execute(message, this.client, this.config);
      }

      await this.handlePassiveFeatures(message);

    } catch (error) {
      logger.error(`Error en handleMessage: ${error.message}`);
    }
  }

  async handleMessageAck(message, ack) {
    if (ack === 3) {
      logger.debug(`✓ Mensaje leído: ${message.id._serialized}`);
    }
  }

  async handlePassiveFeatures(message) {
    // Aquí irían filtros de spam, antilink, etc.
  }

  async start() {
    try {
      logger.info(`🚀 Iniciando OpenBot v${this.config.version}...`);
      await this.db.init();
      logger.success('✅ Base de datos inicializada');
      
      this.webPanel.start(process.env.PORT || 3000);
      logger.success('✅ Panel web iniciado');
      
      await this.client.initialize();
    } catch (error) {
      logger.error(`❌ Error al iniciar: ${error.message}`);
      process.exit(1);
    }
  }

  async shutdown() {
    logger.warn('⏹️ Apagando OpenBot...');
    await this.client.destroy();
    process.exit(0);
  }
}

const bot = new OpenBot();
bot.start();

// Manejo de cierre limpio
process.on('SIGINT', () => bot.shutdown());
process.on('SIGTERM', () => bot.shutdown());

export default OpenBot;
