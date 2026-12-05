import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_DIR = path.resolve(__dirname, '../data');
const STORE_FILE = path.join(STORE_DIR, 'announcementsStore.json');

const INITIAL_ANNOUNCEMENTS = [];

function readStore() {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_FILE)) {
      fs.writeFileSync(STORE_FILE, JSON.stringify(INITIAL_ANNOUNCEMENTS, null, 2), 'utf-8');
      return INITIAL_ANNOUNCEMENTS;
    }
    const data = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('[AnnouncementService] Failed to read announcements store:', err.message);
    return [];
  }
}

function writeStore(announcements) {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(announcements, null, 2), 'utf-8');
  } catch (err) {
    console.error('[AnnouncementService] Failed to write announcements store:', err.message);
  }
}

export function getAllAnnouncements() {
  return readStore();
}

export function getPublicAnnouncements() {
  const all = readStore();
  return all.filter(a => a.isActive !== false);
}

export function createAnnouncement(payload) {
  const announcements = readStore();
  const newAnn = {
    id: `ANN-${Date.now()}`,
    title: payload.title,
    subtitle: payload.subtitle || '',
    content: payload.content,
    category: payload.category || 'PLATFORM_LAUNCH',
    badgeText: payload.badgeText || 'Update',
    date: payload.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    author: payload.author || 'Platform Administrator (Nandi Mouli)',
    isPinned: !!payload.isPinned,
    isActive: payload.isActive !== false,
    createdAt: new Date().toISOString()
  };

  if (newAnn.isPinned) {
    // Unpin others if this one is pinned
    announcements.forEach(a => { a.isPinned = false; });
  }

  const updated = [newAnn, ...announcements];
  writeStore(updated);
  return newAnn;
}

export function updateAnnouncement(id, payload) {
  const announcements = readStore();
  const index = announcements.findIndex(a => a.id === id);
  if (index === -1) {
    return null;
  }

  if (payload.isPinned) {
    announcements.forEach(a => { if (a.id !== id) a.isPinned = false; });
  }

  announcements[index] = {
    ...announcements[index],
    ...payload,
    id, // Ensure id remains immutable
    updatedAt: new Date().toISOString()
  };

  writeStore(announcements);
  return announcements[index];
}

export function deleteAnnouncement(id) {
  const announcements = readStore();
  const filtered = announcements.filter(a => a.id !== id);
  const deleted = filtered.length < announcements.length;
  if (deleted) {
    writeStore(filtered);
  }
  return deleted;
}

export function removePresentUpdate() {
  const announcements = readStore();
  const updated = announcements.map(a => ({
    ...a,
    isActive: false,
    isPinned: false
  }));
  writeStore(updated);
  return updated;
}
