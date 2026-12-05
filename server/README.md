# ARISE HOME TUITIONS — Backend REST API & Database Architecture

> **Tagline:** Arise. Learn. Achieve.  
> **Tuition Model:** 100% Offline, Face-to-Face Home Tuition Only (Tutors visit students at their homes. Zero online/Zoom/hybrid tuition).

---

## 1. Overview

The backend for **ARISE HOME TUITIONS** is an enterprise-grade RESTful API built with **Node.js**, **Express.js**, and **MongoDB (Mongoose ODM)**. It provides end-to-end user authentication, administrator verification of tutors and students, privacy-compliant tutor directory exploration, enquiry persistence, algorithmic tutor matching, and student–tutor coordination workflows.

---

## 2. Technology Stack

* **Runtime:** Node.js (ES Modules)
* **Framework:** Express.js 5
* **Database:** MongoDB (`arise_home_tuitions`)
* **ODM:** Mongoose 9
* **Authentication:** Stateless JWT (`jsonwebtoken`) with role-based access control (RBAC)
* **Security & Passwords:** `bcryptjs` (salt rounds: 10), timing-safe comparisons, rate limiting
* **Notifications:** Asynchronous Telegram Bot API alert service with downtime fault-tolerance
* **Validation:** Server-side request sanitization and schema validators
* **Testing:** Node.js native test runner (`node --test`)

---

## 3. Directory Structure

```text
server/
├── .env.example              # Template environment configuration
├── src/
│   ├── config/
│   │   ├── env.js            # Environment loader & configuration
│   │   └── db.js             # Mongoose connection with graceful failover
│   ├── models/
│   │   ├── User.js           # Core credentials & RBAC (hidden passwordHash)
│   │   ├── Student.js        # Private student & guardian profiles
│   │   ├── Tutor.js          # Tutor credentials & public safe projections
│   │   ├── Enquiry.js        # Offline tuition enquiries & coordination log
│   │   ├── TutorAssignment.js# Student-tutor assignment lifecycle
│   │   └── AdminAuditLog.js  # Audit records for administrative actions
│   ├── middleware/
│   │   ├── authMiddleware.js # JWT verification & optional auth
│   │   ├── roleMiddleware.js # Strict RBAC (student, tutor, admin)
│   │   ├── errorHandler.js   # Centralized error handler
│   │   └── rateLimiter.js    # Auth endpoint brute-force rate limiter
│   ├── validators/
│   │   ├── authValidators.js # Registration & login validation guards
│   │   └── enquiryValidators.js# Home tuition enquiry validators
│   ├── services/
│   │   ├── auditService.js   # Admin audit logging service
│   │   ├── authService.js    # Registration & login orchestration
│   │   ├── studentService.js # Student operations & privacy filters
│   │   ├── tutorService.js   # Tutor operations & assignments
│   │   ├── enquiryService.js # Enquiry submission & lifecycle
│   │   ├── coordinationService.js # Matching aid, assignments & status transitions
│   │   └── telegramService.js# Telegram notification alerts
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   ├── tutorController.js
│   │   ├── publicController.js
│   │   ├── enquiryController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── tutorRoutes.js
│   │   ├── publicRoutes.js
│   │   ├── enquiryRoutes.js
│   │   ├── adminRoutes.js
│   │   └── apiRouter.js      # Master API router & health check
│   ├── utils/
│   │   └── cryptoUtils.js    # Password hashing, token sign/verify, sanitizers
│   ├── scripts/
│   │   └── bootstrapAdmin.js # Secure one-time site owner bootstrap script
│   ├── app.js                # Express app initialization, CORS & security
│   └── server.js             # Server entry point & graceful shutdown
```

---

## 4. MongoDB Collections & Relationships

| Collection | Model File | Purpose & Privacy Rules |
| :--- | :--- | :--- |
| **users** | `User.js` | Common credentials. Passwords hashed with bcrypt; never selected in queries (`select: false`). Enforces unique mobile and email. Blocks public admin registration. |
| **students** | `Student.js` | References `userId`. Stores academic grade, subjects, parent contact, and tuition locality. `fullAddress` and `adminNotes` are stripped for unauthorized viewers. |
| **tutors** | `Tutor.js` | References `userId`. Stores qualifications, experience, subjects, localities served, and fees. Only tutors with `verificationStatus: 'approved'` and `accountStatus: 'active'` are exposed in public directory. Private contact details and documents are never exposed publicly. |
| **enquiries** | `Enquiry.js` | Stores tuition enquiries submitted by students/parents with unique `ENQ-...` identifier. Tracks coordination history and Telegram alert status. |
| **tutorassignments**| `TutorAssignment.js` | Coordinates an enquiry with an approved tutor. Prevents duplicate active assignments for the same enquiry and tutor. |
| **adminauditlogs** | `AdminAuditLog.js` | Immutable ledger of administrative actions (tutor approval, student verification, tutor assignment) with admin ID, action, and safe change summary. |

---

## 5. REST API Documentation

### A. Authentication (`/api/auth`)
* `POST /api/auth/register/student` — Registers student account and initial profile.
* `POST /api/auth/register/tutor` — Registers tutor application with `verificationStatus: 'pending'`.
* `POST /api/auth/login` — Authenticates email/mobile + password, returns JWT token and user profile.
* `POST /api/auth/logout` — Revokes session acknowledgment.
* `GET /api/auth/me` *(Auth required)* — Returns currently authenticated user context.

### B. Public Tutor Directory (`/api/public`)
* `GET /api/public/tutors` — Lists **only approved, active tutors**. Supports query parameters `subject`, `locality`, `classGrade`, `search`, `page`, `limit`. Sensitive PII (phone, email, home address, admin notes) is stripped.
* `GET /api/public/tutors/:tutorId` — Returns public detail profile for an approved active tutor.

### C. Student Endpoints (`/api/students`)
* `GET /api/students/me` *(Student only)* — Get current student profile.
* `PATCH /api/students/me` *(Student only)* — Update student preferences.
* `GET /api/students/me/enquiries` *(Student only)* — View enquiries submitted by student.
* `GET /api/students/me/assignments` *(Student only)* — View tutor assignments matched to student.
* `POST /api/students/me/assignments/:assignmentId/respond` *(Student only)* — Body `{ action: 'confirm' | 'decline', notes }` — Confirm or decline proposed tutor match.

### D. Tutor Endpoints (`/api/tutors`)
* `GET /api/tutors/me` *(Tutor only)* — Get tutor professional profile.
* `PATCH /api/tutors/me` *(Tutor only)* — Update permitted professional details.
* `GET /api/tutors/me/status` *(Tutor only)* — Check application verification status.
* `GET /api/tutors/me/assignments` *(Tutor only)* — View assignments shared by admin.
* `POST /api/tutors/me/assignments/:assignmentId/respond` *(Tutor only)* — Body `{ action: 'accept' | 'decline', reason }` — Accept or decline assignment.

### E. Tuition Enquiries (`/api/enquiries`)
* `POST /api/enquiries` *(Public or Student)* — Submit tuition enquiry for offline home tuition. Triggers asynchronous Telegram notification without blocking database save.
* `GET /api/enquiries/:enquiryId` *(Owner or Admin)* — Retrieve enquiry by ID.
* `GET /api/enquiries/my-enquiries` *(Student only)* — List my submitted enquiries.

### F. Educator Workspace / Admin Management (`/api/admin`)
*All admin endpoints require `Bearer` token with `role: 'admin'`.*

* `GET /api/admin/dashboard/stats` — Calculates genuine MongoDB counts for students, tutors, enquiries, and assignments.
* `GET /api/admin/students` — Paginated list of student registrations with status filter.
* `PATCH /api/admin/students/:studentId/verify` — Body `{ status: 'verified' | 'rejected', adminNotes }`.
* `GET /api/admin/tutors` — List all tutors (pending, approved, rejected, suspended).
* `PATCH /api/admin/tutors/:tutorId/approve` — Approve tutor for offline tuition and public directory.
* `PATCH /api/admin/tutors/:tutorId/reject` — Reject tutor registration.
* `PATCH /api/admin/tutors/:tutorId/suspend` — Suspend tutor account.
* `PATCH /api/admin/tutors/:tutorId/reactivate` — Reactivate suspended tutor.
* `GET /api/admin/enquiries` — List enquiries with status filter and search.
* `PATCH /api/admin/enquiries/:enquiryId/status` — Transition enquiry status with admin note.
* `GET /api/admin/enquiries/:enquiryId/matches` — Find approved active tutors matching subjects, grade, and locality, with match reasons and internal matching aid score.
* `POST /api/admin/enquiries/:enquiryId/assignments` — Body `{ tutorId, proposedSchedule, feeAgreed, notes }` — Propose assignment to approved tutor.
* `PATCH /api/admin/assignments/:assignmentId` — Update assignment status (`active`, `completed`, `cancelled`).
* `GET /api/admin/audit-logs` — Paginated administrative audit log history.

---

## 6. Setup & Execution Instructions

### A. Environment Configuration
Copy the template configuration:
```bash
cp server/.env.example server/.env
```
Fill in your configuration variables in `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/arise_home_tuitions
JWT_SECRET=your_super_secret_jwt_key_at_least_32_chars
FRONTEND_URL=http://localhost:5173
TELEGRAM_BOT_TOKEN=your_telegram_bot_token_optional
TELEGRAM_CHAT_ID=your_telegram_admin_chat_id_optional
ADMIN_EMAIL=admin@arisehometuitions.com
ADMIN_MOBILE=7569202426
ADMIN_PASSWORD=AriseAdmin@2026
```

#### Using MongoDB Atlas (Hosted)
To use MongoDB Atlas:
1. Create a cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Whitelist your server IP address (or `0.0.0.0/0` during development).
3. Set your connection string in `MONGODB_URI`:
   `mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/arise_home_tuitions?retryWrites=true&w=majority`

#### Using Local MongoDB
Ensure your local mongod service is running on port 27017:
```bash
# Windows service
net start MongoDB
```

### B. Bootstrap First Administrator
Execute the secure administrator bootstrap script:
```bash
npm run bootstrap:admin
```
Or customize admin credentials via CLI flags:
```bash
node server/src/scripts/bootstrapAdmin.js --email owner@arise.com --mobile 9876543210 --password MySecurePass@2026 --name "Platform Director"
```

### C. Run Backend Server
```bash
npm run server
```
Server runs on `http://localhost:5000` with API at `http://localhost:5000/api`.

### D. Run Frontend Development Server
```bash
npm run dev
```
Frontend runs on `http://localhost:5173`.

---

## 7. Automated Testing

Run the automated test suite covering all 21 acceptance criteria and existing frontend/business modules:
```bash
npm test
```
Result: **86 passed, 0 failed**.
