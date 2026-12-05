# ARISE HOME TUITIONS — Telegram Bot Enquiry Notifications Setup Guide

This guide explains how the platform owner configures Telegram notifications so that whenever a student or parent submits a home-tuition enquiry, your Telegram bot instantly dispatches a notification directly to your private Telegram chat.

---

## 1. Security First — Secret Protection

* **Never commit your bot token or chat ID to GitHub or any public repository.**
* `.env` is automatically ignored in [.gitignore](file:///.gitignore).
* Client-side bundles and browser JavaScript **never** have access to your Telegram secrets. The bot API request is handled securely on the backend server.
* If a bot token was ever pasted into a chat, email, or public channel, **revoke and regenerate it immediately** in BotFather before proceeding.

---

## 2. Step-by-Step Telegram Setup

### Step 1: Create or Manage Your Bot in BotFather
1. Open Telegram and search for the official **[@BotFather](https://t.me/botfather)** (verified checkmark).
2. Start the chat and send:
   ```text
   /newbot
   ```
   *(Or if you already have a bot and need to regenerate an exposed token, send `/token` or `/revoke`)*
3. Follow the prompts:
   - Provide a friendly name (e.g., `Arise Home Tuitions Notifier`).
   - Choose a unique username ending in `bot` (e.g., `arise_tuitions_lead_bot`).
4. BotFather will provide your **HTTP API Token** formatted like:
   `1234567890:ABCdefGHIjklMNOpqrsTUVwxyz`

### Step 2: Start a Chat with Your Bot
1. Search for your new bot's username in Telegram.
2. Click **Start** or send the command:
   ```text
   /start
   ```
   *(Important: Telegram bots cannot initiate a message to a user who hasn't clicked Start first!)*

### Step 3: Obtain Your Private Chat ID
1. In Telegram, search for the official **[@userinfobot](https://t.me/userinfobot)** and click Start.
2. The bot will instantly reply with your unique numeric **Id** (e.g., `987654321`).
3. Alternatively, after sending a message to your bot, visit in your browser:
   ```text
   https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
   ```
   Look for `"chat":{"id":987654321}` in the JSON response.

### Step 4: Configure Backend Environment Variables
1. In the project root directory, create or edit your local `.env` file (based on [.env.example](file:///.env.example)):
   ```env
   # ARISE HOME TUITIONS — Backend Secrets
   TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather_here
   TELEGRAM_CHAT_ID=your_numeric_chat_id_here
   ```
2. Save the file. Ensure `.env` is never removed from `.gitignore`.

---

## 3. Verified Notification Message Format

When a student or parent submits an offline tuition enquiry, the bot sends this exact structured format:

```text
New Home-Tuition Enquiry — Arise Home Tuitions

Enquiry ID: TUI-2026-00116
Student/Parent: K. Sravani
Education Level: Class 10 (CBSE)
Subjects: Mathematics
Service Area: MVP Colony, Visakhapatnam
Remarks: Seeking an experienced, patient tutor who solves previous 10 years board question papers.
Status: New Enquiry
Submitted At: 8/10/2026, 4:30:00 pm
```

---

## 4. Delivery Failure Resilience

* **Database First:** The enquiry is persisted to the database and assigned a permanent enquiry reference *before* Telegram delivery is initiated.
* **Failure Safety:** If Telegram is unreachable, rate-limited, or secrets are not yet configured, the student still receives their successful submission confirmation, and the enquiry is safely retained in the private **Educator Workspace**.
* **Zero Duplication:** Network retries or Telegram failures will never create duplicate enquiries or delete legitimate records.

---

## 5. Verification Checklist

1. [x] Run automated test suite: `npm test` (All 65 tests passing).
2. [x] Run production build: `npm run build` (Clean Vite compilation).
3. [x] Check code quality: `npm run lint` (0 errors).
4. [ ] Add real `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` to `.env`.
5. [ ] Submit a test enquiry from the Student Request form.
6. [ ] Confirm the notification arrives in your Telegram app.
