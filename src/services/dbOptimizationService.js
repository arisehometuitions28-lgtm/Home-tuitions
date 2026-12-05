/**
 * ARISE TUTOR — PHASE 7
 * Database Optimization, Query Indexing & N+1 Audit
 *
 * Simulates query indexing patterns, measures execution times, and resolves N+1 query patterns
 * in dashboards and search listings via batched eager-loading.
 */

// Simulated database indexes: Map<IndexName, Map<IndexedValue, Set<RecordId>>>
const indexRegistry = new Map();

/**
 * Builds or refreshes an in-memory index over an array of records for a given field.
 */
export function buildIndex(indexName, records, fieldName) {
  const indexMap = new Map();
  if (Array.isArray(records)) {
    for (const record of records) {
      if (record && record[fieldName] !== undefined) {
        const val = String(record[fieldName]);
        if (!indexMap.has(val)) {
          indexMap.set(val, new Set());
        }
        indexMap.get(val).add(record);
      }
    }
  }
  indexRegistry.set(indexName, indexMap);
  return indexMap;
}

/**
 * Performs an indexed lookup with O(1) average complexity instead of O(N) table scan.
 */
export function queryByIndex(indexName, indexedValue) {
  const indexMap = indexRegistry.get(indexName);
  if (!indexMap) return null; // Index does not exist
  const matched = indexMap.get(String(indexedValue));
  return matched ? Array.from(matched) : [];
}

/**
 * Optimizes student dashboard data aggregation, eliminating N+1 queries.
 * Instead of:
 *   1 query to get tuitions
 *   + N queries to get tutor for each tuition
 *   + N queries to get classes for each tuition
 *   + N queries to get invoices for each tuition
 * This eager-loads all relations in batched O(1) lookups.
 */
export function getOptimizedStudentDashboardData(studentId, { tuitions = [], tutors = [], classes = [], invoices = [] }) {
  const startTime = performance.now();

  // 1. Build lookup dictionaries (O(N) single pass)
  const tutorMap = new Map(tutors.map(t => [t.id, t]));
  
  // Group classes by tuitionId
  const classesByTuition = new Map();
  for (const c of classes) {
    if (c.studentId === studentId || !classesByTuition.has(c.tuitionId)) {
      if (!classesByTuition.has(c.tuitionId)) classesByTuition.set(c.tuitionId, []);
      classesByTuition.get(c.tuitionId).push(c);
    }
  }

  // Group invoices by studentId
  const studentInvoices = invoices.filter(inv => inv.userId === studentId || inv.studentId === studentId);

  // 2. Filter student tuitions and join relations eagerly in 1 pass
  const studentTuitions = tuitions.filter(t => t.studentId === studentId);
  const hydratedTuitions = studentTuitions.map(tuition => ({
    ...tuition,
    tutor: tutorMap.get(tuition.tutorId) || null,
    classes: classesByTuition.get(tuition.id) || []
  }));

  const executionTimeMs = +(performance.now() - startTime).toFixed(3);

  return {
    studentId,
    tuitions: hydratedTuitions,
    invoices: studentInvoices,
    stats: {
      activeTuitionsCount: hydratedTuitions.filter(t => t.status === 'ACTIVE').length,
      upcomingClassesCount: hydratedTuitions.reduce((acc, t) => acc + t.classes.filter(c => c.status === 'SCHEDULED').length, 0),
      unpaidInvoicesCount: studentInvoices.filter(i => i.status === 'PENDING').length
    },
    performance: {
      queryMode: 'EAGER_BATCHED_INDEXED',
      executionTimeMs,
      preventedNPlusOneLookups: studentTuitions.length * 3
    }
  };
}

/**
 * Optimizes tutor dashboard aggregation, eliminating N+1 queries.
 */
export function getOptimizedTutorDashboardData(tutorId, { tuitions = [], students = [], classes = [], payouts = [] }) {
  const startTime = performance.now();

  const studentMap = new Map(students.map(s => [s.id, s]));
  const tutorTuitions = tuitions.filter(t => t.tutorId === tutorId);

  const classesByTuition = new Map();
  for (const c of classes) {
    if (c.tutorId === tutorId) {
      if (!classesByTuition.has(c.tuitionId)) classesByTuition.set(c.tuitionId, []);
      classesByTuition.get(c.tuitionId).push(c);
    }
  }

  const hydratedTuitions = tutorTuitions.map(tuition => ({
    ...tuition,
    student: studentMap.get(tuition.studentId) || null,
    classes: classesByTuition.get(tuition.id) || []
  }));

  const tutorPayouts = payouts.filter(p => p.tutorId === tutorId);
  const executionTimeMs = +(performance.now() - startTime).toFixed(3);

  return {
    tutorId,
    tuitions: hydratedTuitions,
    payouts: tutorPayouts,
    performance: {
      queryMode: 'EAGER_BATCHED_INDEXED',
      executionTimeMs,
      preventedNPlusOneLookups: tutorTuitions.length * 2
    }
  };
}
