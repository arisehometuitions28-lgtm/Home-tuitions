import mongoose from 'mongoose';
import { config } from '../config/env.js';
import Enquiry from '../models/Enquiry.js';
import { prisma } from '../config/prisma.js';

let lastTestResult = null;

export function sanitizeError(msg) {
  if (!msg) return '';
  return String(msg)
    .replace(/bot[0-9a-zA-Z:_-]+/gi, 'bot[REDACTED]')
    .replace(/(token=)[^\s&]+/gi, '$1[REDACTED]')
    .replace(/https:\/\/api\.telegram\.org\/bot[^\s/]+/gi, 'https://api.telegram.org/bot[REDACTED]');
}

export function maskChatId(chatId) {
  if (!chatId) return 'Not configured';
  const str = String(chatId).trim();
  if (!str) return 'Not configured';
  if (str.length <= 4) return '***';
  return `${str.slice(0, 2)}***${str.slice(-3)}`;
}

export function formatTelegramEnquiryMessage(enquiry = {}) {
  const enquiryId = enquiry.enquiryId || enquiry.id || 'N/A';
  const name = enquiry.studentName || enquiry.name || enquiry.parentName || 'Anonymous Student/Parent';
  const mobile = enquiry.contactNumber || enquiry.mobileNumber || enquiry.phone || enquiry.mobile || 'N/A';
  const userType = enquiry.userType || (enquiry.role === 'TUTOR' ? 'Tutor / Educator' : 'Student / Parent');
  const city = enquiry.city || enquiry.areaLocality || enquiry.tuitionLocality || 'Visakhapatnam';
  const educationLevel = enquiry.classGrade || enquiry.academicClass || 'Not Specified';
  const subjects = Array.isArray(enquiry.subjects) && enquiry.subjects.length > 0
    ? enquiry.subjects.join(', ')
    : (Array.isArray(enquiry.subjectsNeeded) && enquiry.subjectsNeeded.length > 0
      ? enquiry.subjectsNeeded.join(', ')
      : (enquiry.subject || 'All Primary Subjects'));
  const serviceArea = enquiry.areaLocality || enquiry.tuitionLocality || city;
  const requirements = enquiry.userRemarks || enquiry.remarks || enquiry.message || 'None provided';
  const status = enquiry.status || 'New Enquiry';
  const statusLabel = status.toLowerCase() === 'new' ? 'New Enquiry' : status;
  const submittedAt = enquiry.createdAt
    ? new Date(enquiry.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    : new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  return [
    '🔔 NEW ACADEMIC INQUIRY — ARISE HOME TUITIONS',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `📋 Enquiry Reference: ${enquiryId}`,
    `👤 Student / Parent: ${name}`,
    `📱 Mobile Number: ${mobile}`,
    `🏷️ User Type: ${userType}`,
    `📍 City / Locality: ${city}`,
    `🎓 Education Level: ${educationLevel}`,
    `📚 Subject Requirements: ${subjects}`,
    `📍 Service Area: ${serviceArea}`,
    `📝 Inquirer Message: ${requirements}`,
    `📌 Status: ${statusLabel}`,
    `⏰ Submitted At: ${submittedAt}`,
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '👉 Coordinator Nandi Mouli: Please review and reach out to the family within 2 hours.'
  ].join('\n');
}

export async function validateBotToken(token = (process.env.TELEGRAM_BOT_TOKEN || config.telegram.botToken)) {
  if (!token || !String(token).trim()) {
    return {
      ok: false,
      error: 'TELEGRAM_BOT_TOKEN is not configured in backend environment.'
    };
  }

  const sanitizedToken = String(token).trim();
  try {
    const res = await fetch(`https://api.telegram.org/bot${sanitizedToken}/getMe`, {
      method: 'GET',
      signal: AbortSignal.timeout(10000)
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok) {
      return {
        ok: true,
        bot: data.result
      };
    }
    return {
      ok: false,
      error: sanitizeError(data?.description || `HTTP ${res.status}: Failed to validate bot token.`)
    };
  } catch (err) {
    const isTimeout = err.name === 'TimeoutError' || err.name === 'AbortError';
    return {
      ok: false,
      error: isTimeout
        ? 'Connection timed out validating bot token (10s).'
        : `Network failure validating bot: ${sanitizeError(err.message)}`
    };
  }
}

export async function sendTelegramNotification(enquiry, options = {}) {
  // Idempotency check: avoid resending if already delivered unless explicitly forced
  if (enquiry && enquiry.telegramNotified && !options.forceRetry) {
    return {
      success: true,
      alreadyNotified: true,
      messageId: enquiry.telegramMessageId,
      deliveredAt: enquiry.telegramNotificationAt
    };
  }

  const token = options.token !== undefined
    ? options.token
    : (process.env.TELEGRAM_BOT_TOKEN || config.telegram.botToken);
  const chatId = options.chatId !== undefined
    ? options.chatId
    : (process.env.TELEGRAM_CHAT_ID || config.telegram.chatId);

  // 1. Permanent configuration check
  if (!token || !chatId || !String(token).trim() || !String(chatId).trim()) {
    const errorMsg = 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured in environment.';
    const result = {
      success: false,
      notConfigured: true,
      error: errorMsg,
      isPermanent: true,
      attempts: 0
    };
    await updateEnquiryTelegramStatus(enquiry, result);
    return result;
  }

  const messageText = formatTelegramEnquiryMessage(enquiry);
  const endpoint = `https://api.telegram.org/bot${token}/sendMessage`;

  const maxAttempts = options.maxAttempts || 2;
  let attempts = 0;
  let lastErr = null;
  let isPermanent = false;
  let messageId = null;

  while (attempts < maxAttempts) {
    attempts++;
    const attemptTime = new Date();

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: messageText
        }),
        signal: AbortSignal.timeout(options.timeoutMs || 10000)
      });

      const data = await response.json().catch(() => null);

      if (response.ok && data?.ok) {
        messageId = data.result?.message_id;
        const result = {
          success: true,
          messageId,
          attempts,
          deliveredAt: attemptTime.toISOString()
        };
        await updateEnquiryTelegramStatus(enquiry, result);
        return result;
      }

      const status = response.status;
      const desc = sanitizeError(data?.description || `HTTP ${status}: Telegram rejected request`);

      // Rate limit handling (HTTP 429)
      if (status === 429) {
        const retryAfter = Number(data?.parameters?.retry_after) || (2 ** attempts);
        const waitMs = Math.min(Math.max(retryAfter, 1) * 1000, 8000);
        lastErr = `Telegram API rate limit (429): retry after ${retryAfter}s`;
        if (attempts < maxAttempts) {
          await new Promise((r) => setTimeout(r, waitMs));
          continue;
        }
      }

      // Permanent 4xx errors (except 429)
      if (status >= 400 && status < 500 && status !== 429) {
        isPermanent = true;
        let helpNote = '';
        if (desc.includes('chat not found')) {
          helpNote = ' Ensure chat ID is correct and administrator started the bot with /start.';
        } else if (desc.includes('bot was blocked')) {
          helpNote = ' Bot was blocked by the destination chat.';
        }
        lastErr = `Telegram API error: ${desc}${helpNote ? ` (${helpNote.trim()})` : ''}`;
        break; // Do not retry permanent errors
      }

      // 5xx server errors - transient
      lastErr = `Telegram API error: ${desc}`;
      if (attempts < maxAttempts) {
        await new Promise((r) => setTimeout(r, 1000 * (2 ** (attempts - 1))));
      }
    } catch (err) {
      const isTimeout = err.name === 'TimeoutError' || err.name === 'AbortError';
      lastErr = isTimeout
        ? 'Telegram network timeout after 10s'
        : `Telegram network error: ${sanitizeError(err.message)}`;

      if (attempts < maxAttempts) {
        await new Promise((r) => setTimeout(r, 1000 * (2 ** (attempts - 1))));
      }
    }
  }

  const finalResult = {
    success: false,
    error: lastErr,
    attempts,
    isPermanent,
    failedAt: new Date().toISOString()
  };
  await updateEnquiryTelegramStatus(enquiry, finalResult);
  return finalResult;
}

async function updateEnquiryTelegramStatus(enquiry, result) {
  try {
    const isSuccess = !!result.success;
    const errorMsg = result.error || '';
    const messageId = result.messageId ? String(result.messageId) : null;
    const attempts = result.attempts || 1;
    const notificationAt = new Date();

    if (enquiry) {
      enquiry.telegramNotified = isSuccess;
      enquiry.telegramStatus = isSuccess ? 'sent' : 'failed';
      enquiry.telegramError = errorMsg;
      enquiry.telegramNotificationAt = notificationAt;
      enquiry.telegramAttempts = (enquiry.telegramAttempts || 0) + attempts;
      enquiry.telegramLastAttemptAt = notificationAt;
      if (messageId) enquiry.telegramMessageId = messageId;
    }

    // 1. Update in PostgreSQL via Prisma
    try {
      const targetIdentifier = enquiry.enquiryId || enquiry.id || (enquiry._id ? String(enquiry._id) : null);
      if (targetIdentifier) {
        await prisma.tuitionEnquiry.updateMany({
          where: {
            OR: [
              { id: targetIdentifier },
              { enquiryId: targetIdentifier }
            ]
          },
          data: {
            telegramNotified: isSuccess,
            telegramStatus: isSuccess ? 'sent' : 'failed',
            telegramError: errorMsg ? String(errorMsg) : null,
            telegramNotificationAt: notificationAt,
            telegramLastAttemptAt: notificationAt,
            ...(messageId ? { telegramMessageId: String(messageId) } : {})
          }
        });
      }
    } catch (prismaErr) {
      // Prisma delivery status update fallback
    }

    // 2. Mongoose backward-compatibility
    if (mongoose.connection.readyState === 1) {
      if (enquiry && enquiry.save) {
        await enquiry.save();
      } else if (enquiry && (enquiry._id || enquiry.enquiryId)) {
        const query = enquiry._id ? { _id: enquiry._id } : { enquiryId: enquiry.enquiryId };
        await Enquiry.updateOne(query, {
          $set: {
            telegramNotified: isSuccess,
            telegramStatus: isSuccess ? 'sent' : 'failed',
            telegramError: errorMsg,
            telegramNotificationAt: notificationAt,
            telegramLastAttemptAt: notificationAt,
            ...(messageId ? { telegramMessageId: messageId } : {})
          },
          $inc: {
            telegramAttempts: attempts
          }
        });
      }
    }
  } catch (err) {
    console.warn('[TelegramService] Enquiry status update warning:', err.message);
  }
}

export async function testTelegramConnection(options = {}) {
  const token = options.token !== undefined
    ? options.token
    : (process.env.TELEGRAM_BOT_TOKEN || config.telegram.botToken);
  const chatId = options.chatId !== undefined
    ? options.chatId
    : (process.env.TELEGRAM_CHAT_ID || config.telegram.chatId);

  if (!token || !String(token).trim()) {
    lastTestResult = {
      success: false,
      testedAt: new Date().toISOString(),
      getMePassed: false,
      sendMessageAccepted: false,
      error: 'TELEGRAM_BOT_TOKEN is not configured in backend environment.'
    };
    return lastTestResult;
  }

  // 1. Test getMe
  const botValidation = await validateBotToken(token);
  if (!botValidation.ok) {
    lastTestResult = {
      success: false,
      testedAt: new Date().toISOString(),
      getMePassed: false,
      sendMessageAccepted: false,
      error: `Telegram getMe failed: ${botValidation.error}`
    };
    return lastTestResult;
  }

  const botInfo = botValidation.bot;

  // 2. Validate chatId
  if (!chatId || !String(chatId).trim()) {
    lastTestResult = {
      success: false,
      testedAt: new Date().toISOString(),
      getMePassed: true,
      sendMessageAccepted: false,
      bot: {
        id: botInfo.id,
        username: botInfo.username,
        firstName: botInfo.first_name
      },
      error: 'TELEGRAM_CHAT_ID is not configured in backend environment. Please specify the administrator destination chat ID.'
    };
    return lastTestResult;
  }

  // 3. Test sendMessage
  const testMessage = [
    '🔔 ARISE HOME TUITIONS — Administrator Telegram Diagnostic Test',
    '',
    '• Connection Status: Telegram Bot connected successfully',
    `• Verified Bot: @${botInfo.username || 'Bot'} (${botInfo.first_name || 'Arise Bot'})`,
    `• Target Chat ID: ${maskChatId(chatId)}`,
    `• Timestamp: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
    '• Coordinator: Nandi Mouli (7569202426)',
    '• Operational Scope: 100% Offline Home Tuition (Visakhapatnam & Vizianagaram)',
    '',
    'Tuition enquiry notification alerts are operational.'
  ].join('\n');

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: testMessage
      }),
      signal: AbortSignal.timeout(10000)
    });

    const data = await res.json().catch(() => null);

    if (res.ok && data?.ok) {
      lastTestResult = {
        success: true,
        testedAt: new Date().toISOString(),
        getMePassed: true,
        sendMessageAccepted: true,
        messageId: data.result?.message_id,
        bot: {
          id: botInfo.id,
          username: botInfo.username,
          firstName: botInfo.first_name
        },
        chatIdMasked: maskChatId(chatId),
        note: 'Telegram accepted the diagnostic test message successfully.'
      };
      return lastTestResult;
    }

    let helpNote = '';
    const desc = data?.description || '';
    if (desc.includes('chat not found')) {
      helpNote = ' Ensure the chat ID is correct and the recipient has opened the bot and clicked /start.';
    } else if (desc.includes('bot was blocked')) {
      helpNote = ' The recipient blocked the bot. Please unblock it on Telegram.';
    }

    lastTestResult = {
      success: false,
      testedAt: new Date().toISOString(),
      getMePassed: true,
      sendMessageAccepted: false,
      bot: {
        id: botInfo.id,
        username: botInfo.username,
        firstName: botInfo.first_name
      },
      error: `Telegram sendMessage rejected: ${sanitizeError(desc)}.${helpNote}`
    };
    return lastTestResult;
  } catch (err) {
    const isTimeout = err.name === 'TimeoutError' || err.name === 'AbortError';
    lastTestResult = {
      success: false,
      testedAt: new Date().toISOString(),
      getMePassed: true,
      sendMessageAccepted: false,
      error: isTimeout
        ? 'Connection timed out sending Telegram test message (10s).'
        : `Network failure sending Telegram test: ${sanitizeError(err.message)}`
    };
    return lastTestResult;
  }
}

export function getTelegramConfigStatus() {
  const token = process.env.TELEGRAM_BOT_TOKEN !== undefined
    ? process.env.TELEGRAM_BOT_TOKEN
    : config.telegram.botToken;
  const chatId = process.env.TELEGRAM_CHAT_ID !== undefined
    ? process.env.TELEGRAM_CHAT_ID
    : config.telegram.chatId;

  const isTokenConfigured = Boolean(token && String(token).trim().length > 5);
  const isChatIdConfigured = Boolean(chatId && String(chatId).trim().length > 1);

  return {
    isConfigured: isTokenConfigured && isChatIdConfigured,
    isTokenConfigured,
    isChatIdConfigured,
    hasToken: isTokenConfigured,
    hasChatId: isChatIdConfigured,
    chatIdMasked: maskChatId(chatId),
    configuredChatId: maskChatId(chatId),
    lastTest: lastTestResult
  };
}

export async function sendFirstMonthCompletionAlert(tuition = {}, options = {}) {
  const token = options.token !== undefined
    ? options.token
    : (process.env.TELEGRAM_BOT_TOKEN || config.telegram.botToken);
  const chatId = options.chatId !== undefined
    ? options.chatId
    : (process.env.TELEGRAM_CHAT_ID || config.telegram.chatId);

  if (!token || !chatId || !String(token).trim() || !String(chatId).trim()) {
    return { success: false, notConfigured: true, error: 'Telegram bot credentials are not configured.' };
  }

  const fee = Number(tuition.monthlyFeeVal || tuition.monthlyFee || 5000) || 5000;
  const firstMonthShare = Math.round(fee * 0.5);
  const messageText = [
    '🎉 1ST MONTH TUITION COMPLETED — ARISE HOME TUITIONS',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `📋 Program ID: ${tuition.id || 'N/A'}`,
    `👤 Student: ${tuition.studentName || 'Student'}`,
    `👨‍🏫 Tutor: ${tuition.tutorName || 'Tutor'}`,
    `📚 Subject & Class: ${tuition.subject || 'Academics'} (${tuition.classGrade || 'N/A'})`,
    `📍 Locality: ${tuition.areaLocality || 'Visakhapatnam'}`,
    `📅 Start Date: ${tuition.startDate || '17/11/2026'}${tuition.startTime ? ` (${tuition.startTime})` : ''}`,
    `✅ 1st Month Completed On: ${tuition.firstMonthCompletedDate || new Date().toLocaleDateString('en-IN')}`,
    `💰 Monthly Fee: ₹${fee.toLocaleString('en-IN')}`,
    `🧾 1st Month Coordination Share (50%): ₹${firstMonthShare.toLocaleString('en-IN')}`,
    '💠 Ongoing Platform Fee: ₹0 (0%)',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '👉 Administrator: 1st month completed. Please mark 1st month Payment Verification tick in Admin Panel.'
  ].join('\n');

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: messageText }),
      signal: AbortSignal.timeout(10000)
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.ok) {
      return { success: true, messageId: data.result?.message_id };
    }
    return { success: false, error: sanitizeError(data?.description || `HTTP ${res.status}`) };
  } catch (err) {
    return { success: false, error: sanitizeError(err.message) };
  }
}
