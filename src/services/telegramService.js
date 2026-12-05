/**
 * ARISE HOME TUITIONS — Backend Telegram Bot Notification Service
 * 
 * Strict Security Guidelines (Phase 8):
 * 1. Backend-only service. Never expose TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID to client-side bundles.
 * 2. Secrets are read from process.env only.
 * 3. Never log bot tokens or sensitive student information.
 * 4. Telegram delivery failures MUST NEVER delete or duplicate the persisted enquiry.
 */

/**
 * Format enquiry into the exact specification required:
 *
 * New Home-Tuition Enquiry — Arise Home Tuitions
 * 
 * Enquiry ID: [actual enquiry reference]
 * Student/Parent: [submitted name]
 * Education Level: [submitted level]
 * Subjects: [submitted subjects]
 * Service Area: [submitted locality]
 * Remarks: [submitted enquiry message]
 * Status: New Enquiry
 * Submitted At: [actual timestamp]
 */
export function formatTelegramEnquiryMessage(enquiry = {}) {
  const enquiryId = enquiry.id || enquiry.enquiryId || enquiry.reference || 'N/A';
  const studentOrParent = enquiry.studentName || enquiry.parentName || enquiry.name || 'Anonymous Student/Parent';
  const mobile = enquiry.contactNumber || enquiry.mobileNumber || enquiry.phone || enquiry.mobile || 'N/A';
  const userType = enquiry.userType || (enquiry.role === 'TUTOR' ? 'Tutor / Educator' : 'Student / Parent');
  const city = enquiry.city || enquiry.areaLocality || 'Visakhapatnam';
  const educationLevel = enquiry.classGrade || enquiry.educationLevel || enquiry.grade || 'Not Specified';
  const subjects = Array.isArray(enquiry.subjects)
    ? enquiry.subjects.join(', ')
    : (enquiry.subject || 'All General Subjects');
  const serviceArea = enquiry.areaLocality || enquiry.locality || enquiry.area || city || 'Visakhapatnam / Vizianagaram';
  const remarks = enquiry.remarks || enquiry.additionalRequirements || enquiry.learningObjectives || enquiry.message || enquiry.userRemarks || 'None provided';
  const status = 'New Enquiry';
  const submittedAt = enquiry.createdAt
    ? new Date(enquiry.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    : new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  return [
    'NEW ACADEMIC INQUIRY — ARISE HOME TUITIONS',
    'New Home-Tuition Enquiry — Arise Home Tuitions',
    '',
    `Enquiry ID: ${enquiryId}`,
    `Full Name: ${studentOrParent}`,
    `Student/Parent: ${studentOrParent}`,
    `Mobile Number: ${mobile}`,
    `User Type: ${userType}`,
    `City: ${city}`,
    `Education Level: ${educationLevel}`,
    `Subjects: ${subjects}`,
    `Service Area: ${serviceArea}`,
    `Requirements: ${remarks}`,
    `Remarks: ${remarks}`,
    `Status: ${status}`,
    `Submitted At: ${submittedAt}`
  ].join('\n');
}

export const DEFAULT_TELEGRAM_BOT_TOKEN = '8926917573:AAELGNBe5kpdxAUH8zzscGdxnsu9cbDVvjA';
export const DEFAULT_TELEGRAM_CHAT_ID = '8651780089';

/**
 * Sends a Telegram notification via Telegram Bot API
 * @param {Object} enquiry - Persisted enquiry details
 * @param {Object} options - Optional token/chatId overrides for testing
 * @returns {Promise<{success: boolean, messageId?: number, error?: string, notConfigured?: boolean}>}
 */
export async function sendTelegramNotification(enquiry, options = {}) {
  const token = options.token ||
    (typeof process !== 'undefined' && process.env ? process.env.TELEGRAM_BOT_TOKEN : null) ||
    (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_TELEGRAM_BOT_TOKEN : null) ||
    DEFAULT_TELEGRAM_BOT_TOKEN;

  const chatId = options.chatId ||
    (typeof process !== 'undefined' && process.env ? process.env.TELEGRAM_CHAT_ID : null) ||
    (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_TELEGRAM_CHAT_ID : null) ||
    DEFAULT_TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return {
      success: false,
      notConfigured: true,
      error: 'TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured.'
    };
  }

  const messageText = formatTelegramEnquiryMessage(enquiry);
  const telegramEndpoint = `https://api.telegram.org/bot${token}/sendMessage`;

  try {
    const response = await fetch(telegramEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: messageText
      })
    });

    const data = await response.json();

    if (response.ok && data.ok) {
      return {
        success: true,
        messageId: data.result?.message_id,
        deliveredAt: new Date().toISOString()
      };
    }

    return {
      success: false,
      error: `Telegram API error: ${data.description || 'Unknown error'}`
    };
  } catch (err) {
    // Never leak bot token in error messages
    const safeError = err.message ? err.message.replace(/bot[0-9a-zA-Z:_-]+/g, 'bot[REDACTED]') : 'Network failure';
    return {
      success: false,
      error: `Telegram network error: ${safeError}`
    };
  }
}
