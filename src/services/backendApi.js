/**
 * ARISE HOME TUITIONS — Backend REST API Client
 * "Arise. Learn. Achieve."
 *
 * Provides typed, secure communication with Express + MongoDB backend.
 */

/**
 * Dynamically resolves the active Backend API URL across all mobile, tablet, and desktop devices.
 * 1. Checks explicit Vite build-time environment variable (VITE_API_URL).
 * 2. Checks window.__ARISE_API_URL__ or localStorage ('arise_backend_api_url') for custom/production endpoints.
 * 3. If accessed from any mobile phone or browser:
 *    - In development over LAN (e.g. phone opens http://192.168.x.x:5173): routes to http://192.168.x.x:5000/api
 *    - In production (e.g. deployed domain, public IP, or reverse-proxy): routes to /api on the current origin
 * 4. Fallback: http://localhost:5000/api
 */
export function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    const customConfig = window.__ARISE_API_URL__ || localStorage.getItem('arise_backend_api_url');
    if (customConfig) {
      return customConfig.replace(/\/$/, '');
    }

    if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL && !import.meta.env.VITE_API_URL.includes('trycloudflare.com')) {
      return import.meta.env.VITE_API_URL.replace(/\/$/, '');
    }

    const { hostname, protocol, port, origin } = window.location;

    // Vite dev & preview servers proxy /api -> http://localhost:5000/api seamlessly across desktop, LAN phones, and tunnels
    if (port === '5173' || port === '5174' || port === '4173') {
      return `${origin}/api`;
    }

    // Detect if accessing over IPv4 LAN on non-Vite port
    const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname);
    if (isIpAddress) {
      return `${protocol}//${hostname}:5000/api`;
    }

    // Other dev server ports -> route to Express port 5000 on the same host
    if (port === '3000' || port === '8080') {
      return `${protocol}//${hostname}:5000/api`;
    }

    // Production domain, Cloudflare tunnel, or Express static bundle -> route to same origin /api
    if (hostname && hostname !== 'localhost' && hostname !== '127.0.0.1' && !hostname.endsWith('.local')) {
      return `${origin}/api`;
    }

    if (port === '5000') {
      return `${origin}/api`;
    }
  }

  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL && !import.meta.env.VITE_API_URL.includes('trycloudflare.com')) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, '');
  }

  return 'http://localhost:5000/api';
}

export function setApiBaseUrl(url) {
  if (typeof window !== 'undefined' && url) {
    localStorage.setItem('arise_backend_api_url', url.replace(/\/$/, ''));
  }
}

const TOKEN_STORAGE_KEY = 'arise_auth_jwt_token';

class BackendApiService {
  constructor() {
    this.isOfflineMode = false;
    this.lastOfflineCheck = 0;
  }

  get baseUrl() {
    return getApiBaseUrl();
  }

  getToken() {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }

  clearToken() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }

  resetOfflineMode() {
    this.isOfflineMode = false;
    this.lastOfflineCheck = 0;
  }

  async request(endpoint, options = {}) {
    const now = Date.now();
    // Circuit Breaker: If server was detected as offline within the last 5s, return cached offline error to prevent DevTools spam while allowing fast recovery
    if (this.isOfflineMode && (now - this.lastOfflineCheck < 5000) && !options.forceNetwork) {
      const offlineErr = new Error(`Backend server on ${this.baseUrl} is currently offline.`);
      offlineErr.status = 503;
      offlineErr.isOffline = true;
      throw offlineErr;
    }

    const url = `${this.baseUrl}${endpoint}`;
    const token = this.getToken();

    const headers = {
      'Content-Type': 'application/json',
      'Bypass-Tunnel-Reminder': 'true',
      ...options.headers
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const timeoutMs = options.timeoutMs || 15000;
      const signal = options.signal || (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(timeoutMs)
        : undefined);
      const response = await fetch(url, {
        ...options,
        headers,
        ...(signal ? { signal } : {})
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        this.isOfflineMode = true;
        this.lastOfflineCheck = now;
        const err = new Error(
          `Backend server is unreachable via "${this.baseUrl}" (HTTP ${response.status}). Ensure the Express server is running on port 5000.`
        );
        err.status = response.status || 503;
        err.isOffline = true;
        throw err;
      }

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const error = new Error((data && data.message) || `Request failed with status ${response.status}`);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      // Successful API response -> clear offline flag
      this.isOfflineMode = false;
      return data;
    } catch (err) {
      // Only trip circuit breaker on genuine network/offline errors, never on 4xx/500 JSON API responses
      if (err.isOffline || !err.status) {
        this.isOfflineMode = true;
        this.lastOfflineCheck = now;
        if (!err.status) {
          err.status = 503;
          err.isOffline = true;
        }
      }
      throw err;
    }
  }

  // --- Health & Connection Check ---
  async checkHealth() {
    try {
      const controllerSignal = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(8000)
        : undefined;
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'Bypass-Tunnel-Reminder': 'true' },
        ...(controllerSignal ? { signal: controllerSignal } : {})
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return { online: false, success: false, offline: true, database: 'disconnected', errorCode: 'NON_JSON_RESPONSE', url: this.baseUrl };
      }
      const data = await response.json().catch(() => null);
      if (response.ok) {
        this.isOfflineMode = false;
      }
      return {
        ...(data || {}),
        online: Boolean(response.ok && data?.success),
        httpStatus: response.status,
        offline: false,
        data,
        url: this.baseUrl
      };
    } catch (err) {
      return {
        online: false,
        success: false,
        offline: true,
        database: 'disconnected',
        errorCode: 'NETWORK_UNREACHABLE',
        message: err.message,
        url: this.baseUrl
      };
    }
  }

  // --- Auth APIs ---
  async registerStudent(payload) {
    const res = await this.request('/auth/register/student', {
      method: 'POST',
      forceNetwork: true,
      body: JSON.stringify(payload)
    });
    if (res?.data?.token) {
      this.setToken(res.data.token);
    }
    return res;
  }

  async registerTutor(payload) {
    const res = await this.request('/auth/register/tutor', {
      method: 'POST',
      forceNetwork: true,
      body: JSON.stringify(payload)
    });
    if (res?.data?.token) {
      this.setToken(res.data.token);
    }
    return res;
  }

  async login(identifier, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      forceNetwork: true,
      body: JSON.stringify({ identifier, password })
    });
    if (res?.data?.token) {
      this.setToken(res.data.token);
    }
    return res;
  }

  async getMe() {
    return this.request('/auth/me', { method: 'GET', forceNetwork: true });
  }

  async logout() {
    try {
      await this.request('/auth/logout', { method: 'POST' });
    } finally {
      this.clearToken();
    }
  }

  // --- Public APIs ---
  async getPublicTutors(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      return await this.request(`/public/tutors${query ? `?${query}` : ''}`, { method: 'GET' });
    } catch (err) {
      return { success: false, offline: true, message: err.message, data: { tutors: [] } };
    }
  }

  async getPublicTutorDetail(tutorId) {
    try {
      return await this.request(`/public/tutors/${tutorId}`, { method: 'GET' });
    } catch (err) {
      return { success: false, offline: true, message: err.message, data: null };
    }
  }

  // --- Enquiry APIs ---
  async submitEnquiry(enquiryData) {
    return this.request('/enquiries', {
      method: 'POST',
      forceNetwork: true,
      body: JSON.stringify(enquiryData)
    });
  }

  async getMyEnquiries() {
    return this.request('/enquiries/my-enquiries', { method: 'GET' });
  }

  async getEnquiryById(enquiryId) {
    return this.request(`/enquiries/${enquiryId}`, { method: 'GET' });
  }

  // --- Student APIs ---
  async getStudentProfile() {
    return this.request('/students/me', { method: 'GET' });
  }

  async updateStudentProfile(updateData) {
    return this.request('/students/me', {
      method: 'PATCH',
      body: JSON.stringify(updateData)
    });
  }

  async getStudentAssignments() {
    return this.request('/students/me/assignments', { method: 'GET' });
  }

  async respondStudentAssignment(assignmentId, action, notes = '') {
    return this.request(`/students/me/assignments/${assignmentId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, notes })
    });
  }

  // --- Tutor APIs ---
  async getTutorProfile() {
    return this.request('/tutors/me', { method: 'GET' });
  }

  async updateTutorProfile(updateData) {
    return this.request('/tutors/me', {
      method: 'PATCH',
      body: JSON.stringify(updateData)
    });
  }

  async getTutorStatus() {
    return this.request('/tutors/me/status', { method: 'GET' });
  }

  async getTutorAssignments() {
    return this.request('/tutors/me/assignments', { method: 'GET' });
  }

  async respondTutorAssignment(assignmentId, action, reason = '') {
    return this.request(`/tutors/me/assignments/${assignmentId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, reason })
    });
  }

  // --- Admin APIs ---
  async getAdminStats() {
    try {
      return await this.request('/admin/dashboard/stats', { method: 'GET', forceNetwork: true, timeoutMs: 10000 });
    } catch (err) {
      return {
        success: false,
        offline: Boolean(err.isOffline || !err.status),
        status: err.status || 503,
        errorCode: err.data?.errorCode,
        hasDatabaseUrl: err.data?.hasDatabaseUrl,
        message: err.message,
        data: null
      };
    }
  }

  async getAdminStudents(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      return await this.request(`/admin/students${query ? `?${query}` : ''}`, { method: 'GET', forceNetwork: true });
    } catch (err) {
      return { success: false, offline: true, message: err.message, data: { students: [] } };
    }
  }

  async verifyStudent(studentId, status, adminNotes = '') {
    return this.request(`/admin/students/${studentId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNotes })
    });
  }

  async getAdminTutors(params = {}) {
    try {
      const query = new URLSearchParams(params).toString();
      return await this.request(`/admin/tutors${query ? `?${query}` : ''}`, { method: 'GET', forceNetwork: true });
    } catch (err) {
      return { success: false, offline: true, message: err.message, data: { tutors: [] } };
    }
  }

  async approveTutor(tutorId, adminNotes = '') {
    return this.request(`/admin/tutors/${tutorId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ adminNotes })
    });
  }

  async rejectTutor(tutorId, adminNotes = '') {
    return this.request(`/admin/tutors/${tutorId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ adminNotes })
    });
  }

  async refundTutor(tutorId, notes = '') {
    return this.request(`/admin/tutors/${tutorId}/refund`, {
      method: 'PATCH',
      body: JSON.stringify({ refundNotes: notes })
    });
  }

  async suspendTutor(tutorId, reason = '') {
    return this.request(`/admin/tutors/${tutorId}/suspend`, {
      method: 'PATCH',
      body: JSON.stringify({ reason })
    });
  }

  async reactivateTutor(tutorId) {
    return this.request(`/admin/tutors/${tutorId}/reactivate`, {
      method: 'PATCH',
      body: JSON.stringify({})
    });
  }

  async getAdminEnquiries(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/enquiries${query ? `?${query}` : ''}`, { method: 'GET' });
  }

  async updateAdminEnquiryStatus(enquiryId, status, notes = '') {
    return this.request(`/admin/enquiries/${enquiryId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes })
    });
  }

  async getEnquiryMatches(enquiryId) {
    return this.request(`/admin/enquiries/${enquiryId}/matches`, { method: 'GET' });
  }

  async assignTutor(enquiryId, tutorId, proposedDetails = {}) {
    return this.request(`/admin/enquiries/${enquiryId}/assignments`, {
      method: 'POST',
      body: JSON.stringify({ tutorId, ...proposedDetails })
    });
  }

  async getAdminAssignments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/assignments${query ? `?${query}` : ''}`, { method: 'GET' });
  }

  async updateAdminAssignment(assignmentId, status, notes = '') {
    return this.request(`/admin/assignments/${assignmentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes })
    });
  }

  async getAdminAuditLogs(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/audit-logs${query ? `?${query}` : ''}`, { method: 'GET' });
  }

  // --- Payment Verification APIs ---
  async getAdminPayments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/payments${query ? `?${query}` : ''}`, { method: 'GET' });
  }

  async verifyPayment(paymentId, status = 'SUCCESSFUL', transactionReference = '', notes = '') {
    return this.request(`/admin/payments/${paymentId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ status, transactionReference, notes })
    });
  }

  // --- Tutor Applications APIs ---
  async getAdminTutorApplications(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/tutors/applications${query ? `?${query}` : ''}`, { method: 'GET' });
  }

  // --- Formal Tuition Requests APIs ---
  async getAdminRequests(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/requests${query ? `?${query}` : ''}`, { method: 'GET' });
  }

  async updateAdminRequestStatus(requestId, status, notes = '') {
    return this.request(`/admin/requests/${requestId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes })
    });
  }

  async assignTutorToRequestDirect(requestId, tutorId, proposedDetails = {}) {
    return this.request(`/admin/requests/${requestId}/assignments`, {
      method: 'POST',
      body: JSON.stringify({ tutorId, ...proposedDetails })
    });
  }

  // --- Assignments & Coordination APIs ---
  async getAdminAssignments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/admin/assignments${query ? `?${query}` : ''}`, { method: 'GET' });
  }

  async updateAdminAssignment(assignmentId, updateData = {}) {
    return this.request(`/admin/assignments/${assignmentId}`, {
      method: 'PATCH',
      body: JSON.stringify(updateData)
    });
  }

  // --- Telegram APIs ---
  async testTelegramBot() {
    return this.request('/admin/telegram/test', { method: 'POST' });
  }

  async getTelegramStatus() {
    return this.request('/admin/telegram/status', { method: 'GET' });
  }

  async retryTelegramNotification(enquiryId) {
    return this.request(`/admin/telegram/retry/${enquiryId}`, { method: 'POST' });
  }

  async retryAllTelegramNotifications() {
    return this.request('/admin/telegram/retry-all', { method: 'POST' });
  }

  // --- Clean Production Reset (Admin Only) ---
  async purgeFakeData() {
    return this.request('/admin/system/purge-fake-data', { method: 'POST' });
  }

  // --- Announcements APIs ---
  async getPublicAnnouncements() {
    try {
      return await this.request('/public/announcements', { method: 'GET' });
    } catch (err) {
      return { success: false, offline: true, message: err.message, data: [] };
    }
  }

  async getAdminAnnouncements() {
    try {
      return await this.request('/admin/announcements', { method: 'GET' });
    } catch (err) {
      return { success: false, offline: true, message: err.message, data: [] };
    }
  }

  async createAnnouncement(data) {
    return this.request('/admin/announcements', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async updateAnnouncement(id, data) {
    return this.request(`/admin/announcements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  async deleteAnnouncement(id) {
    return this.request(`/admin/announcements/${id}`, { method: 'DELETE' });
  }

  async removePresentUpdate() {
    return this.request('/admin/announcements/remove-present', { method: 'POST' });
  }

  async sendFirstMonthTelegram(tuitionPayload) {
    return this.request('/telegram-first-month', {
      method: 'POST',
      forceNetwork: true,
      body: JSON.stringify(tuitionPayload)
    });
  }
}

export const backendApi = new BackendApiService();
export default backendApi;
