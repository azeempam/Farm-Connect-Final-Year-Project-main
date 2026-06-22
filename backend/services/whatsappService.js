/**
 * ═══════════════════════════════════════════════════════════════
 * WHATSAPP SERVICE
 * ═══════════════════════════════════════════════════════════════
 * 
 * Handles WhatsApp message sending using whatsapp-web.js
 * Integrates with the rest of the application
 * 
 * Features:
 * - QR code login
 * - Session persistence
 * - Automatic message sending
 * - Error handling
 */

import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import QRCode from 'qrcode-terminal';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let client = null;
let isReady = false;
let messageQueue = [];
let readyPromise = null;
let readyResolver = null;

class WhatsAppService {
  /**
   * Initialize WhatsApp client
   */
  static async initialize() {
    if (client) return client;

    console.log('🔄 Initializing WhatsApp client...');
    isReady = false;
    readyPromise = new Promise((resolve) => {
      readyResolver = resolve;
    });

    client = new Client({
      authStrategy: new LocalAuth({
        clientId: 'farmconnect-client',
        dataPath: path.join(__dirname, '../.wwebjs_auth')
      }),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      }
    });

    // QR Code event
    client.on('qr', (qr) => {
      console.log('\n');
      console.log('╔════════════════════════════════════════════════════════╗');
      console.log('║         SCAN THIS QR CODE WITH YOUR PHONE             ║');
      console.log('║    WhatsApp will connect in a few moments...           ║');
      console.log('╚════════════════════════════════════════════════════════╝');
      console.log('\n');
      QRCode.generate(qr, { small: true });
      console.log('\n');
    });

    // Ready event
    client.on('ready', async () => {
      isReady = true;
      console.log('✅ WhatsApp client is ready!');
      console.log('📱 Successfully connected to WhatsApp');
      if (readyResolver) {
        readyResolver(true);
        readyResolver = null;
      }

      // Flush queue
      if (messageQueue.length > 0) {
        console.log(`🔁 Flushing ${messageQueue.length} queued WhatsApp message(s)`);
        const queued = [...messageQueue];
        messageQueue = [];
        for (const q of queued) {
          try {
            await WhatsAppService._sendRawMessage(q.chatId, q.message, q.meta);
            console.log(`✅ Queued message delivered to ${q.chatId}`);
          } catch (err) {
            console.error(`❌ Failed to deliver queued message to ${q.chatId}:`, err.message);
          }
        }
      }
    });

    // Authentication failed
    client.on('auth_failure', (msg) => {
      console.error('❌ Authentication failure:', msg);
      isReady = false;
    });

    // Client disconnected
    client.on('disconnected', (reason) => {
      console.warn('⚠️  WhatsApp client disconnected:', reason);
      isReady = false;
    });

    // Client authenticated
    client.on('authenticated', () => {
      console.log('🔐 WhatsApp authenticated successfully.');
    });

    // Loading screen state
    client.on('loading_screen', (percent, message) => {
      console.log(`⏳ WhatsApp loading screen: ${percent}% - ${message}`);
    });

    // Message received (for logging)
    client.on('message', (message) => {
      console.log(`📨 Received message from ${message.from}: ${message.body}`);
    });

    await client.initialize();

    // Log if the client is still waiting for ready state
    readyPromise.then((wasReady) => {
      if (!wasReady) {
        console.warn('⚠️ WhatsApp initialization completed but client never became ready.');
      }
    });

    return client;
  }

  /**
   * Check if WhatsApp is ready
   */
  static isReady() {
    return isReady && client !== null;
  }

  /**
   * Send WhatsApp message
   * @param {String} phoneNumber - Phone number in format: 94XXXXXXXXX
   * @param {String} message - Message text
   * @returns {Promise<Boolean>}
   */
  static async sendMessage(phoneNumber, message) {
    // Backwards-compatible entrypoint that expects a normalized phone number (94XXXXXXXXX)
    const original = phoneNumber;
    try {
      const formatted = WhatsAppService._normalizePhone(original);
      const chatId = `${formatted}@c.us`;

      const meta = { originalPhone: original, formattedPhone: formatted, chatId };

      if (!WhatsAppService.isReady()) {
        console.warn('⚠️  WhatsApp client not ready. Queuing message.');
        messageQueue.push({ chatId, message, meta });
        console.log('📥 Queued message:', { original, formatted, chatId, message });
        return true; // queued for delivery once the client is ready
      }

      const ok = await WhatsAppService._sendRawMessage(chatId, message, meta);
      return ok;
    } catch (error) {
      console.error(`❌ Error preparing WhatsApp message for ${original}:`, error.message);
      return false;
    }
  }

  /**
   * Internal: perform the raw send and add detailed logging
   */
  static async _sendRawMessage(chatId, message, meta = {}) {
    try {
      console.log('📤 Sending WhatsApp message');
      console.log(' - Original phone :', meta.originalPhone || 'N/A');
      console.log(' - Formatted phone:', meta.formattedPhone || chatId.replace('@c.us',''));
      console.log(' - Chat ID        :', chatId);
      console.log(' - Message        :', message);

      const sent = await client.sendMessage(chatId, message);

      console.log('✅ WhatsApp send response for', chatId, sent ? 'OK' : sent);
      return true;
    } catch (error) {
      console.error('❌ WhatsApp send failed for', chatId, error.message);
      throw error;
    }
  }

  /**
   * Normalize Sri Lankan phone numbers to 94XXXXXXXXX
   * Examples:
   *  0771234567 -> 94771234567
   *  0712345678 -> 94712345678
   *  +94771234567 -> 94771234567
   */
  static _normalizePhone(input) {
    if (!input) throw new Error('Phone number is empty');
    let s = String(input).trim();

    // Remove spaces, dashes, parentheses
    s = s.replace(/[\s+\-()]/g, '');

    // If starts with +, remove +
    if (s.startsWith('+')) s = s.slice(1);

    // If starts with 0 and length 10 (e.g., 0771234567) => replace leading 0 with 94
    if (/^0\d{9}$/.test(s)) {
      return '94' + s.slice(1);
    }

    // If starts with 94 and has 11 digits already
    if (/^94\d{9}$/.test(s)) {
      return s;
    }

    // If starts with country code without leading zero (e.g., 9477...) attempt to accept
    if (/^\d{11}$/.test(s) && s.startsWith('94')) {
      return s;
    }

    // As a fallback, try to strip non-digits and ensure last 9 digits appended to 94
    const digits = s.replace(/\D/g, '');
    if (digits.length === 9) return '94' + digits;
    if (digits.length === 10 && digits.startsWith('0')) return '94' + digits.slice(1);

    throw new Error(`Unable to normalize phone number: ${input}`);
  }

  /**
   * Exported helper expected by application code
   */
  static async sendWhatsAppMessage(phone, message) {
    return WhatsAppService.sendMessage(phone, message);
  }

  /**
   * Send welcome message to new user
   * @param {String} phoneNumber - User phone number
   * @param {String} username - Username
   */
  static async sendWelcomeMessage(phoneNumber, username) {
    const message = `🎉 Welcome to FarmConnect, ${username}!\n\nYou have successfully registered on our platform.\n\n✅ You can now:\n• Book agricultural machines\n• Sell your paddy\n• Buy rice from the marketplace\n\n📱 Keep this number for future communications on the platform.\n\nHappy farming! �`;

    return WhatsAppService.sendMessage(phoneNumber, message);
  }

  /**
   * Send login success message
   * @param {String} phoneNumber - User phone number
   * @param {String} username - Username
   */
  static async sendLoginMessage(phoneNumber, username) {
    const message = `👋 Welcome back, ${username}!\n\nYou have successfully logged in to FarmConnect.\n\n⏰ Time: ${new Date().toLocaleString()}\n\nIf this was not you, please secure your account immediately.`;

    return WhatsAppService.sendMessage(phoneNumber, message);
  }

  /**
   * Send booking confirmation
   * @param {String} phoneNumber - User phone number
   * @param {Object} bookingData - Booking information
   */
  static async sendBookingConfirmation(phoneNumber, bookingData) {
    const message = `✅ Booking Confirmation\n\n🚜 Machine: ${bookingData.machineType}\n📅 Date: ${bookingData.bookingDate}\n⏱️ Duration: ${bookingData.duration} hours\n💰 Cost: Rs. ${bookingData.cost}\n📍 Location: ${bookingData.location}\n\nBooking ID: #${bookingData.bookingId}\nStatus: ${bookingData.status}\n\nThank you for using FarmConnect! 🙏`;

    return WhatsAppService.sendMessage(phoneNumber, message);
  }

  /**
   * Send selling request confirmation
   * @param {String} phoneNumber - User phone number
   * @param {Object} sellingData - Selling request information
   */
  static async sendSellingConfirmation(phoneNumber, sellingData) {
    const message = `✅ Selling Request Submitted\n\n🌾 Quantity: ${sellingData.quantity} kg\n� Paddy Type: ${sellingData.paddyType}\n💰 Expected Price: Rs. ${sellingData.expectedPrice}\n📝 Request ID: #${sellingData.requestId}\n\nYour selling request has been submitted successfully.\nWe will contact you soon with buyer information.\n\nThank you! 🙏`;

    return WhatsAppService.sendMessage(phoneNumber, message);
  }

  /**
   * Send order confirmation
   * @param {String} phoneNumber - User phone number
   * @param {Object} orderData - Order information
   */
  static async sendOrderConfirmation(phoneNumber, orderData) {
    const message = `✅ Order Confirmation\n\n� Items Ordered: ${orderData.items}\n� Total Amount: Rs. ${orderData.total}\n🆔 Order ID: #${orderData.orderId}\n� Delivery Address: ${orderData.deliveryAddress}\n⏱️ Estimated Delivery: ${orderData.estimatedDelivery}\n\nThank you for shopping with us! 🎉\nYour order will be delivered soon.\n\nTrack your order status anytime in the app.`;

    return WhatsAppService.sendMessage(phoneNumber, message);
  }

  /**
   * Disconnect WhatsApp client
   */
  static async disconnect() {
    try {
      if (client) {
        await client.destroy();
        client = null;
        isReady = false;
        console.log('👋 WhatsApp client disconnected');
      }
    } catch (error) {
      console.error('Error disconnecting WhatsApp:', error.message);
    }
  }

  /**
   * Get client status
   */
  static getStatus() {
    return {
      connected: WhatsAppService.isReady(),
      client: client ? 'initialized' : 'not initialized'
    };
  }
}

export default WhatsAppService;
