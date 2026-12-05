# ARISE HOME TUITIONS — Production Tuition Management Platform

> **"Arise. Learn. Achieve."**  
> 100% Verified, Personalized Offline Home Tuition Coordination in Visakhapatnam & Vizianagaram.

---

## 1. System Architecture

The application is built using a secure React + Vite frontend and an Express + MongoDB backend with strict Role-Based Access Control (RBAC), data sanitization, and automated Telegram dispatch:

```
[ Frontend: React 19 + Vite ]  <--->  [ Backend API: Express 5 + Node ]  <--->  [ Database: MongoDB / Mongoose ]
              |                                       |
              v                                       v
   [ Mobile: Capacitor / Android ]         [ Coordinator Telegram Bot API ]
```

- **Sole Authorized Administrator & Offline Coordinator**: **Nandi Mouli** (`moulinandi519@gmail.com`, `+91 7569202426`)
- **Supported Cities**: Visakhapatnam (Vizag) and Vizianagaram (Vzm)
- **Persistence Guarantee**: Clean, production-ready schema with zero fabricated or demo data. All student registrations, tutor applications, enquiries, assignments, and audit logs persist directly to MongoDB.

---

## 2. Prerequisites

- **Node.js**: v18.0.0 or higher
- **MongoDB**: Local MongoDB community service (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI
- **npm**: v9.0.0 or higher (use `npm.cmd` on Windows PowerShell)

---

## 3. Environment Configuration

Copy the template `.env.example` into `server/.env`:

```bash
cp .env.example server/.env
```

Key environment variables:

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Backend HTTP port | `5000` |
| `NODE_ENV` | Runtime environment | `development` / `production` |
| `FRONTEND_URL` | Trusted CORS origin | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB Connection String | `mongodb://127.0.0.1:27017/arise_home_tuitions` |
| `JWT_SECRET` | Secret key for JWTs (>= 32 chars) | `arise_home_tuitions_secure_jwt_dev_key_2026_xyz` |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `TELEGRAM_BOT_TOKEN` | Bot token from @BotFather | *(Optional for dev, required for alerts)* |
| `TELEGRAM_CHAT_ID` | Coordinator Telegram chat ID | *(e.g. 8651780089)* |
| `ADMIN_NAME` | Designated Sole Administrator | `Nandi Mouli` |
| `ADMIN_EMAIL` | Administrator Email | `moulinandi519@gmail.com` |
| `ADMIN_MOBILE` | Administrator Mobile Number | `7569202426` |
| `ADMIN_PASSWORD` | Administrator Password | `AriseAdmin@2026` |

---

## 4. Bootstrapping the Sole Administrator

Run the dedicated, idempotent bootstrap script to securely initialize or update the designated administrator in MongoDB:

```bash
npm run bootstrap:admin
```

This verifies MongoDB connectivity, hashes the password using `bcryptjs` with 10 salt rounds, sets `role: 'admin'`, and marks the account as verified and active.

---

## 5. Development & Running Locally

### Starting the Backend Server
```bash
npm run server
```
*API Base*: `http://localhost:5000/api`

### Starting the Vite Frontend
```bash
npm run dev
```
*Application URL*: `http://localhost:5173`

---

## 6. Testing & Quality Assurance

The test suite runs 161 rigorous automated unit, integration, and security tests:

```bash
npm test
```

### Test Coverage Highlights
- **RBAC & Authorization**: Strict enforcement preventing students and tutors from accessing admin endpoints (HTTP 401/403).
- **Registration Lifecycle**: New student and tutor registrations start in `pending` status. Unverified accounts cannot access protected workflows.
- **Tutor Matching & Assignment**: Algorithm matches enquiries by subjects, locality, and board. Assignments track tutor proposals and confirmations.
- **Telegram Resilience**: Enquiries persist prior to notification dispatch. Network failures and invalid tokens fail safely without exposing credentials.
- **Input Sanitization & Rate Limiting**: Protection against brute-force attacks, XSS, and parameter pollution.

---

## 7. Production Build

To verify and generate optimized production frontend assets:

```bash
npm run build
```

Assets are generated into the `dist/` directory.

---

## 8. Android Build (Capacitor)

The repository includes `capacitor.config.json` configured for Android APK generation:

```bash
# 1. Install Capacitor CLI and Android platform
npm install --save @capacitor/core @capacitor/cli @capacitor/android

# 2. Build the web app
npm run build

# 3. Add Android platform & sync
npx cap add android
npx cap sync android

# 4. Open in Android Studio to build APK
npx cap open android
```

---

## 9. Security & Compliance Rules

1. **Sole Administrator**: Only Nandi Mouli (`moulinandi519@gmail.com`, `7569202426`) is authorized to perform administrative reviews, approvals, and tutor assignments.
2. **Data Privacy**: Student and parent contact details are private and never exposed publicly.
3. **Fail-Safe Startup**: In production, the backend server mandates a reachable MongoDB instance and valid JWT secret (>= 32 chars), terminating immediately if database connection fails.
