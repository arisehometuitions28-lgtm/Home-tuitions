/**
 * ARISE TUTOR — PHASE 7
 * Database Backups & Disaster Recovery (DR)
 *
 * Implements automated snapshot generation, integrity checksum calculation,
 * sandbox restore verification, and disaster recovery policy enforcement.
 */

import { PLATFORM_CONFIG } from '../config/envConfig.js';

// In-memory snapshot archive
const backupArchive = [];

/**
 * Computes a deterministic SHA-256 / integrity hash simulation for a snapshot.
 */
function computeSnapshotChecksum(dataString) {
  let hash = 0;
  for (let i = 0; i < dataString.length; i++) {
    const char = dataString.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `sha256_${Math.abs(hash).toString(16).padStart(12, '0')}`;
}

/**
 * Creates an immutable database snapshot with metadata and integrity checksum.
 */
export function createDatabaseSnapshot(databaseState, label = 'AUTOMATED_SCHEDULED') {
  const timestamp = new Date().toISOString();
  const snapshotId = `bkp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  
  // Calculate record counts for quick integrity check
  const recordCounts = {};
  for (const [key, val] of Object.entries(databaseState || {})) {
    if (Array.isArray(val)) {
      recordCounts[key] = val.length;
    }
  }

  const payloadString = JSON.stringify(databaseState || {});
  const checksum = computeSnapshotChecksum(payloadString);
  const sizeBytes = new Blob ? new Blob([payloadString]).size : payloadString.length;

  const snapshot = {
    id: snapshotId,
    label,
    timestamp,
    version: PLATFORM_CONFIG.appVersion,
    environment: PLATFORM_CONFIG.env,
    sizeBytes,
    checksum,
    recordCounts,
    data: databaseState
  };

  backupArchive.unshift(snapshot);
  // Keep last 15 backups
  if (backupArchive.length > 15) {
    backupArchive.pop();
  }

  return snapshot;
}

/**
 * Performs a sandbox restore test to verify backup data integrity without overwriting production state.
 *
 * @param {object} snapshot - The backup snapshot object
 * @returns {object} { isValid: boolean, checks: object, restoredCounts: object, error?: string }
 */
export function testRestoreVerification(snapshot) {
  if (!snapshot || !snapshot.data) {
    return { isValid: false, error: 'SNAPSHOT_EMPTY_OR_CORRUPT' };
  }

  // 1. Verify Checksum
  const payloadString = JSON.stringify(snapshot.data);
  const computedChecksum = computeSnapshotChecksum(payloadString);
  const checksumMatch = computedChecksum === snapshot.checksum;

  if (!checksumMatch) {
    return {
      isValid: false,
      error: 'CHECKSUM_MISMATCH: Snapshot integrity compromised.',
      checks: { checksumVerified: false }
    };
  }

  // 2. Validate Core Entities Exist
  const requiredEntities = ['students', 'tutors', 'tuitions', 'invoices', 'transactions'];
  const missingEntities = requiredEntities.filter(ent => !Array.isArray(snapshot.data[ent]));

  if (missingEntities.length > 0) {
    return {
      isValid: false,
      error: `MISSING_REQUIRED_ENTITIES: [${missingEntities.join(', ')}]`,
      checks: { checksumVerified: true, schemaValid: false }
    };
  }

  // 3. Foreign Key Integrity Check (e.g. tuition students exist)
  const studentIds = new Set((snapshot.data.students || []).map(s => s.id));
  const tutorIds = new Set((snapshot.data.tutors || []).map(t => t.id));
  let orphanTuitions = 0;

  for (const tuition of snapshot.data.tuitions || []) {
    if (!studentIds.has(tuition.studentId) || !tutorIds.has(tuition.tutorId)) {
      orphanTuitions++;
    }
  }

  const hasOrphans = orphanTuitions > 0;

  return {
    isValid: !hasOrphans,
    snapshotId: snapshot.id,
    timestamp: snapshot.timestamp,
    checks: {
      checksumVerified: true,
      schemaValid: true,
      foreignKeysValid: !hasOrphans,
      orphanTuitions
    },
    restoredCounts: snapshot.recordCounts,
    verifiedAt: new Date().toISOString()
  };
}

/**
 * Returns list of available snapshots.
 */
export function getSnapshotList() {
  return backupArchive.map(({ id, label, timestamp, version, sizeBytes, checksum, recordCounts }) => ({
    id,
    label,
    timestamp,
    version,
    sizeBytes,
    checksum,
    recordCounts
  }));
}

/**
 * Retrieves a single snapshot by ID.
 */
export function getSnapshotById(snapshotId) {
  return backupArchive.find(b => b.id === snapshotId) || null;
}
