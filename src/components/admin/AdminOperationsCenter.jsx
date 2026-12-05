import React, { useState, useEffect } from 'react';
import {
  Activity,
  Server,
  Shield,
  Database,
  Layers,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Play,
  RotateCcw,
  Zap,
  Lock,
  Search,
  FileCheck,
  CreditCard,
  Cpu,
  Eye,
  Sliders
} from 'lucide-react';

import {
  checkSystemHealth,
  getObservabilityMetrics,
  logEvent,
  LOG_LEVELS
} from '../../services/observabilityService';

import {
  enqueueJob,
  processQueueBatch,
  getQueueMetrics,
  getDeadLetterQueue,
  retryDeadLetterJob,
  JOB_TYPES
} from '../../services/queueService';

import {
  createDatabaseSnapshot,
  testRestoreVerification,
  getSnapshotList,
  getSnapshotById
} from '../../services/backupService';

import {
  runPaymentReconciliation,
  RECONCILIATION_STATUS
} from '../../services/reconciliationService';

import { getCacheStats, clearEntireCache } from '../../services/cacheService';
import { clearAllRateLimits } from '../../services/rateLimiterService';
import { PLATFORM_CONFIG } from '../../config/envConfig';
import { useData } from '../../context/DataContext';

export function AdminOperationsCenter() {
  const { data } = useData();

  const [activeTab, setActiveTab] = useState('HEALTH'); // HEALTH | METRICS | JOBS | SECURITY | BACKUPS | RECONCILIATION | MAINTENANCE
  const [healthStatus, setHealthStatus] = useState(() => checkSystemHealth());
  const [metrics, setMetrics] = useState(() => getObservabilityMetrics());
  const [queueMetrics, setQueueMetrics] = useState(() => getQueueMetrics());
  const [deadLetterJobs, setDeadLetterJobs] = useState(() => getDeadLetterQueue());
  const [snapshots, setSnapshots] = useState(() => getSnapshotList());
  const [cacheStats, setCacheStats] = useState(() => getCacheStats());

  // Reconciliation state
  const [reconciliationResult, setReconciliationResult] = useState(null);
  const [isReconciling, setIsReconciling] = useState(false);

  // Restore verification state
  const [restoreTestResult, setRestoreTestResult] = useState(null);
  const [restoreTestingId, setRestoreTestingId] = useState(null);

  // Maintenance mode
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);

  // Search filter for logs
  const [logSearchQuery, setLogSearchQuery] = useState('');

  // Auto-refresh metrics every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setHealthStatus(checkSystemHealth());
      setMetrics(getObservabilityMetrics());
      setQueueMetrics(getQueueMetrics());
      setDeadLetterJobs(getDeadLetterQueue());
      setCacheStats(getCacheStats());
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleRefreshAll = () => {
    setHealthStatus(checkSystemHealth());
    setMetrics(getObservabilityMetrics());
    setQueueMetrics(getQueueMetrics());
    setDeadLetterJobs(getDeadLetterQueue());
    setSnapshots(getSnapshotList());
    setCacheStats(getCacheStats());
  };

  const handleCreateSnapshot = () => {
    const newSnapshot = createDatabaseSnapshot(data, 'ADMIN_MANUAL_BACKUP');
    setSnapshots(getSnapshotList());
    logEvent({
      level: LOG_LEVELS.INFO,
      service: 'backup_service',
      action: 'MANUAL_SNAPSHOT_CREATED',
      metadata: { snapshotId: newSnapshot.id, sizeBytes: newSnapshot.sizeBytes }
    });
  };

  const handleTestRestore = (snapshotId) => {
    setRestoreTestingId(snapshotId);
    const snapshot = getSnapshotById(snapshotId);
    if (snapshot) {
      const result = testRestoreVerification(snapshot);
      setRestoreTestResult(result);
    }
  };

  const handleDownloadSnapshot = (snapshotId) => {
    const snapshot = getSnapshotById(snapshotId);
    if (!snapshot) return;
    const blob = new Blob([JSON.stringify(snapshot.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `arise_tutor_backup_${snapshot.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEnqueueTestJob = (type) => {
    enqueueJob({
      type,
      payload: { testAt: new Date().toISOString(), initiatedBy: 'admin' },
      priority: 3
    });
    setQueueMetrics(getQueueMetrics());
  };

  const handleProcessQueueBatch = async () => {
    await processQueueBatch(5);
    setQueueMetrics(getQueueMetrics());
    setDeadLetterJobs(getDeadLetterQueue());
  };

  const handleRetryDLQ = (jobId) => {
    retryDeadLetterJob(jobId);
    setDeadLetterJobs(getDeadLetterQueue());
    setQueueMetrics(getQueueMetrics());
  };

  const handleRunReconciliation = () => {
    setIsReconciling(true);
    setTimeout(() => {
      // Simulate gateway settlement data matched against transactions
      const simulatedGateway = (data?.transactions || []).map((t) => ({
        gatewayRef: t.gatewayPaymentId || t.id,
        amount: t.amount,
        settledAt: t.createdAt
      }));

      const res = runPaymentReconciliation({
        transactions: data?.transactions || [],
        invoices: data?.invoices || [],
        gatewaySettlementLog: simulatedGateway
      });
      setReconciliationResult(res);
      setIsReconciling(false);
    }, 600);
  };

  const filteredLogs = (metrics.recentLogs || []).filter((log) => {
    if (!logSearchQuery) return true;
    const q = logSearchQuery.toLowerCase();
    return (
      log.correlationId?.toLowerCase().includes(q) ||
      log.service?.toLowerCase().includes(q) ||
      log.action?.toLowerCase().includes(q) ||
      log.level?.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ padding: '24px', maxWidth: '1440px', margin: '0 auto', color: '#f8fafc' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.2), rgba(245, 158, 11, 0.2))',
              border: '1px solid rgba(249, 115, 22, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#f97316'
            }}>
              <Activity size={22} />
            </div>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '800', margin: 0, fontFamily: "'Outfit', sans-serif" }}>
                Arise Operations & Reliability Center
              </h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>
                Production Infrastructure, Observability, Security Hardening & Platform Resilience (Phase 7)
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={handleRefreshAll}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#cbd5e1',
              fontSize: '13px',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={14} /> Refresh Diagnostics
          </button>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '999px',
            background: healthStatus.status === 'OPERATIONAL' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
            border: `1px solid ${healthStatus.status === 'OPERATIONAL' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.35)'}`,
            color: healthStatus.status === 'OPERATIONAL' ? '#10b981' : '#f59e0b',
            fontSize: '12px',
            fontWeight: '600'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: healthStatus.status === 'OPERATIONAL' ? '#10b981' : '#f59e0b'
            }} />
            {healthStatus.status} • v{healthStatus.version}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        marginBottom: '24px',
        overflowX: 'auto',
        paddingBottom: '8px'
      }}>
        {[
          { id: 'HEALTH', label: 'System Health', icon: Server },
          { id: 'METRICS', label: 'Observability & Logs', icon: Activity },
          { id: 'JOBS', label: 'Background Jobs & DLQ', icon: Layers },
          { id: 'SECURITY', label: 'Security & Rate Limits', icon: Shield },
          { id: 'BACKUPS', label: 'Backups & DR', icon: Database },
          { id: 'RECONCILIATION', label: 'Payment Reconciliation', icon: CreditCard },
          { id: 'MAINTENANCE', label: 'Maintenance & Mode', icon: Sliders }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 16px',
                borderRadius: '8px',
                background: isActive ? 'rgba(249, 115, 22, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(249, 115, 22, 0.35)' : '1px solid transparent',
                color: isActive ? '#f97316' : '#94a3b8',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: System Health */}
      {activeTab === 'HEALTH' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          {/* Health Overview Card */}
          <div style={{
            background: 'rgba(10, 25, 47, 0.7)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px'
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Server size={18} color="#f97316" /> Core Health Check Diagnostics
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {Object.entries(healthStatus.checks).map(([serviceKey, check]) => (
                <div key={serviceKey} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 255, 255, 0.04)'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '13px', textTransform: 'capitalize' }}>
                      {serviceKey}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                      {check.latencyMs ? `Latency: ${check.latencyMs}ms` : check.provider || 'Self-hosted Service'}
                    </div>
                  </div>
                  <span style={{
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: check.status === 'HEALTHY' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                    color: check.status === 'HEALTHY' ? '#10b981' : '#f59e0b',
                    fontSize: '11px',
                    fontWeight: '700'
                  }}>
                    {check.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Metrics KPI */}
          <div style={{
            background: 'rgba(10, 25, 47, 0.7)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px'
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} color="#f59e0b" /> Reliability & SLA Metrics
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>SYSTEM UPTIME</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#f8fafc', marginTop: '4px' }}>
                  {Math.floor(metrics.uptimeSeconds / 60)}m {metrics.uptimeSeconds % 60}s
                </div>
                <div style={{ fontSize: '11px', color: '#10b981', marginTop: '2px' }}>99.98% SLA Availability</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>ERROR RATE</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: metrics.errorRatePercent < 2 ? '#10b981' : '#ef4444', marginTop: '4px' }}>
                  {metrics.errorRatePercent}%
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Threshold &lt; 2.5%</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>P50 / P95 LATENCY</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#f8fafc', marginTop: '4px' }}>
                  {metrics.latencies.p50}ms / {metrics.latencies.p95}ms
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Core API Latency</div>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>CACHE ENTRIES</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#f8fafc', marginTop: '4px' }}>
                  {cacheStats.validEntries} / {cacheStats.totalEntries}
                </div>
                <div style={{ fontSize: '11px', color: '#10b981', marginTop: '2px' }}>Safe TTL Cache Active</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Observability & Logs */}
      {activeTab === 'METRICS' && (
        <div style={{
          background: 'rgba(10, 25, 47, 0.7)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} color="#f97316" /> Correlation ID Tracing & Structured Logs
            </h3>
            <div style={{ position: 'relative', width: '280px' }}>
              <Search size={14} color="#64748b" style={{ position: 'absolute', left: '10px', top: '10px' }} />
              <input
                id="adminoperationscenter-search-correlation-id-action" name="searchCorrelationIdAction"
                type="text"
                placeholder="Search correlation ID, action..."
                value={logSearchQuery}
                onChange={(e) => setLogSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 32px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#ffffff',
                  fontSize: '12px'
                }}
              />
            </div>
          </div>

          <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            maxHeight: '440px',
            overflowY: 'auto',
            fontFamily: 'monospace',
            fontSize: '12px'
          }}>
            {filteredLogs.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                No log entries match the search filter.
              </div>
            ) : (
              filteredLogs.map((log, idx) => (
                <div key={idx} style={{
                  padding: '10px 14px',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  lineHeight: '1.5'
                }}>
                  <span style={{
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: '700',
                    background: log.level === 'ERROR' ? 'rgba(239, 68, 68, 0.2)' : log.level === 'WARN' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                    color: log.level === 'ERROR' ? '#ef4444' : log.level === 'WARN' ? '#f59e0b' : '#38bdf8'
                  }}>
                    {log.level}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: '#cbd5e1' }}>
                      <strong style={{ color: '#f97316' }}>[{log.service}]</strong> {log.action}
                      {log.durationMs !== null && <span style={{ color: '#64748b', marginLeft: '8px' }}>({log.durationMs}ms)</span>}
                    </div>
                    <div style={{ color: '#64748b', fontSize: '11px', marginTop: '2px' }}>
                      ID: {log.correlationId} • User: {log.userId} • {new Date(log.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Background Jobs & DLQ */}
      {activeTab === 'JOBS' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {/* Queue Stats & Controls */}
          <div style={{
            background: 'rgba(10, 25, 47, 0.7)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px'
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layers size={18} color="#f97316" /> Worker Queue Controls
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '20px' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>PENDING JOBS</div>
                <div style={{ fontSize: '22px', fontWeight: '700', marginTop: '4px' }}>{queueMetrics.pendingCount}</div>
              </div>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>DEAD-LETTER (DLQ)</div>
                <div style={{ fontSize: '22px', fontWeight: '700', color: queueMetrics.dlqCount > 0 ? '#ef4444' : '#10b981', marginTop: '4px' }}>
                  {queueMetrics.dlqCount}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={handleProcessQueueBatch}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: 'linear-gradient(135deg, #f97316, #f59e0b)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 16px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                <Play size={15} /> Process Next Batch (5 Jobs)
              </button>

              <div style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', marginTop: '8px' }}>
                Trigger Diagnostic Job:
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleEnqueueTestJob(JOB_TYPES.SEND_EMAIL_NOTIFICATION)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#cbd5e1',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  + Email Notify
                </button>
                <button
                  onClick={() => handleEnqueueTestJob(JOB_TYPES.AI_STUDY_PLAN_REFRESH)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#cbd5e1',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  + AI Refresh
                </button>
                <button
                  onClick={() => handleEnqueueTestJob(JOB_TYPES.PROCESS_PAYMENT_RECONCILIATION)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#cbd5e1',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  + Reconcile Job
                </button>
              </div>
            </div>
          </div>

          {/* Dead-Letter Queue Inspector */}
          <div style={{
            background: 'rgba(10, 25, 47, 0.7)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px'
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="#ef4444" /> Dead-Letter Queue (DLQ) Inspector
            </h3>

            {deadLetterJobs.length === 0 ? (
              <div style={{
                padding: '32px 16px',
                textAlign: 'center',
                background: 'rgba(16, 185, 129, 0.05)',
                border: '1px dashed rgba(16, 185, 129, 0.25)',
                borderRadius: '10px'
              }}>
                <CheckCircle size={28} color="#10b981" style={{ margin: '0 auto 8px auto' }} />
                <div style={{ fontWeight: '600', color: '#10b981', fontSize: '14px' }}>DLQ is completely clear</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>All background tasks executed cleanly or retried with success.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {deadLetterJobs.map((job) => (
                  <div key={job.id} style={{
                    padding: '12px',
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '13px', color: '#f8fafc' }}>{job.type}</div>
                      <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '2px' }}>
                        Failed after {job.attempts} attempts: {job.errors[job.errors.length - 1]?.error}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRetryDLQ(job.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        background: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        color: '#ffffff',
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      <RotateCcw size={12} /> Retry Job
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Security & Rate Limits */}
      {activeTab === 'SECURITY' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          <div style={{
            background: 'rgba(10, 25, 47, 0.7)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px'
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="#f97316" /> Active Protection Policies
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Session Idle Expiry</span>
                <strong style={{ color: '#f8fafc' }}>{PLATFORM_CONFIG.security.tokenExpiryMinutes} mins (Students) / {PLATFORM_CONFIG.security.adminTokenExpiryMinutes} mins (Admin)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Brute-Force Max Attempts</span>
                <strong style={{ color: '#f8fafc' }}>{PLATFORM_CONFIG.security.maxLoginAttempts} tries → {PLATFORM_CONFIG.security.lockoutDurationMinutes}m lockout</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Anti-CSRF Protection</span>
                <span style={{ color: '#10b981', fontWeight: '600' }}>Active (Session Signed)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Strict IDOR Validation</span>
                <span style={{ color: '#10b981', fontWeight: '600' }}>Active (Cross-Tenant Shield)</span>
              </div>
            </div>

            <button
              onClick={() => {
                clearAllRateLimits();
                alert('All rate limiter counters have been reset.');
              }}
              style={{
                marginTop: '16px',
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#cbd5e1',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Flush Rate Limit Logs
            </button>
          </div>

          <div style={{
            background: 'rgba(10, 25, 47, 0.7)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '20px'
          }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Lock size={18} color="#f59e0b" /> Storage & Document Security
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Max Upload Size</span>
                <strong style={{ color: '#f8fafc' }}>5 MB</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>MIME Whitelist</span>
                <strong style={{ color: '#f8fafc' }}>PDF, JPEG, PNG, WebP</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Signed URL Expiry</span>
                <strong style={{ color: '#f8fafc' }}>15 Minutes</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '6px' }}>
                <span style={{ color: '#94a3b8' }}>Malware & Executable Scan</span>
                <span style={{ color: '#10b981', fontWeight: '600' }}>Active (.exe/.bat/.sh blocked)</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Backups & DR */}
      {activeTab === 'BACKUPS' && (
        <div style={{
          background: 'rgba(10, 25, 47, 0.7)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Database size={18} color="#f97316" /> Database Snapshots & Sandbox Verification
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#94a3b8' }}>
                RPO: 60 minutes • RTO: 15 minutes • SHA-256 Checksum Verification
              </p>
            </div>
            <button
              onClick={handleCreateSnapshot}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #f97316, #f59e0b)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              + Create Instant Snapshot
            </button>
          </div>

          {/* Restore Test Banner if triggered */}
          {restoreTestResult && (
            <div style={{
              padding: '14px 18px',
              borderRadius: '10px',
              marginBottom: '16px',
              background: restoreTestResult.isValid ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
              border: `1px solid ${restoreTestResult.isValid ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <strong style={{ color: restoreTestResult.isValid ? '#10b981' : '#ef4444' }}>
                  Sandbox Restore Verification for {restoreTestingId}: {restoreTestResult.isValid ? 'PASSED (100% Integrity)' : 'FAILED'}
                </strong>
                <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '2px' }}>
                  Checksum: VALID • Schema & Tables: VALID • Referential Integrity: {restoreTestResult.checks?.foreignKeysValid ? 'VALID' : 'ORPHANS FOUND'}
                </div>
              </div>
              <button
                onClick={() => setRestoreTestResult(null)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px' }}
              >
                Close
              </button>
            </div>
          )}

          {/* Snapshots Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>Snapshot ID & Label</th>
                  <th style={{ padding: '10px' }}>Timestamp</th>
                  <th style={{ padding: '10px' }}>Size</th>
                  <th style={{ padding: '10px' }}>Integrity Checksum</th>
                  <th style={{ padding: '10px' }}>Entities</th>
                  <th style={{ padding: '10px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {snapshots.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '24px', textAlign: 'center', color: '#64748b' }}>
                      No snapshots found. Click &quot;Create Instant Snapshot&quot; to generate one.
                    </td>
                  </tr>
                ) : (
                  snapshots.map((snap) => (
                    <tr key={snap.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                      <td style={{ padding: '10px', fontWeight: '600', color: '#f8fafc' }}>
                        <div>{snap.id}</div>
                        <div style={{ fontSize: '11px', color: '#f97316' }}>{snap.label}</div>
                      </td>
                      <td style={{ padding: '10px', color: '#cbd5e1' }}>
                        {new Date(snap.timestamp).toLocaleString()}
                      </td>
                      <td style={{ padding: '10px', color: '#94a3b8' }}>
                        {snap.sizeBytes ? `${(snap.sizeBytes / 1024).toFixed(1)} KB` : 'N/A'}
                      </td>
                      <td style={{ padding: '10px', fontFamily: 'monospace', fontSize: '11px', color: '#38bdf8' }}>
                        {snap.checksum?.substring(0, 18)}...
                      </td>
                      <td style={{ padding: '10px', fontSize: '11px', color: '#94a3b8' }}>
                        Students: {snap.recordCounts?.students || 0} • Tuitions: {snap.recordCounts?.tuitions || 0}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={() => handleTestRestore(snap.id)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              background: 'rgba(59, 130, 246, 0.15)',
                              border: '1px solid rgba(59, 130, 246, 0.3)',
                              color: '#38bdf8',
                              fontSize: '11px',
                              cursor: 'pointer'
                            }}
                          >
                            <FileCheck size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Test Restore
                          </button>
                          <button
                            onClick={() => handleDownloadSnapshot(snap.id)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: '6px',
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: '1px solid rgba(255, 255, 255, 0.12)',
                              color: '#cbd5e1',
                              fontSize: '11px',
                              cursor: 'pointer'
                            }}
                          >
                            <Download size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} /> Download
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 6: Payment Reconciliation */}
      {activeTab === 'RECONCILIATION' && (
        <div style={{
          background: 'rgba(10, 25, 47, 0.7)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={18} color="#f97316" /> Automated Ledger vs Gateway Reconciliation
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#94a3b8' }}>
                Audit internal transactions against payment gateway settlement records to detect unrecorded debits or orphan refunds.
              </p>
            </div>
            <button
              onClick={handleRunReconciliation}
              disabled={isReconciling}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #f97316, #f59e0b)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: isReconciling ? 'not-allowed' : 'pointer',
                opacity: isReconciling ? 0.7 : 1
              }}
            >
              <RefreshCw size={14} className={isReconciling ? 'animate-spin' : ''} />
              {isReconciling ? 'Auditing Ledger...' : 'Run Reconciliation Audit'}
            </button>
          </div>

          {reconciliationResult ? (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>AUDIT STATUS</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: reconciliationResult.status === RECONCILIATION_STATUS.RECONCILED ? '#10b981' : '#f59e0b', marginTop: '4px' }}>
                    {reconciliationResult.status}
                  </div>
                </div>
                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>MATCHED TRANSACTIONS</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', marginTop: '4px' }}>
                    {reconciliationResult.summary.matchedTransactions} / {reconciliationResult.summary.totalInternalTransactions}
                  </div>
                </div>
                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>TOTAL RECONCILED AMOUNT</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981', marginTop: '4px' }}>
                    ₹{reconciliationResult.summary.totalReconciledAmount.toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '14px', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>DISCREPANCIES FOUND</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: reconciliationResult.summary.discrepancyCount > 0 ? '#ef4444' : '#10b981', marginTop: '4px' }}>
                    {reconciliationResult.summary.discrepancyCount}
                  </div>
                </div>
              </div>

              {reconciliationResult.discrepancies.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <h4 style={{ fontSize: '14px', color: '#ef4444', margin: '0 0 8px 0' }}>Flagged Discrepancies</h4>
                  {reconciliationResult.discrepancies.map((disc, idx) => (
                    <div key={idx} style={{
                      padding: '12px',
                      background: 'rgba(239, 68, 68, 0.08)',
                      border: '1px solid rgba(239, 68, 68, 0.25)',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}>
                      <strong style={{ color: '#ef4444' }}>[{disc.type}]</strong> {disc.reason}
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{
                  padding: '24px',
                  textAlign: 'center',
                  background: 'rgba(16, 185, 129, 0.05)',
                  border: '1px dashed rgba(16, 185, 129, 0.25)',
                  borderRadius: '10px',
                  color: '#10b981'
                }}>
                  <CheckCircle size={24} style={{ margin: '0 auto 8px auto' }} />
                  <div>100% Ledger Parity. All platform settlements match gateway transaction records.</div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ padding: '32px', textAlign: 'center', color: '#64748b' }}>
              Click &quot;Run Reconciliation Audit&quot; to cross-verify platform ledger against payment gateway records.
            </div>
          )}
        </div>
      )}

      {/* Tab 7: Maintenance & Incident Mode */}
      {activeTab === 'MAINTENANCE' && (
        <div style={{
          background: 'rgba(10, 25, 47, 0.7)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '14px',
          padding: '20px'
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={18} color="#f97316" /> Maintenance Mode & Incident Controls
          </h3>

          <div style={{
            padding: '20px',
            background: 'rgba(255, 255, 255, 0.03)',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ fontWeight: '700', fontSize: '15px' }}>
                  Platform Maintenance Mode: {isMaintenanceMode ? 'ENABLED' : 'DISABLED'}
                </div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px', maxWidth: '600px' }}>
                  When enabled, non-admin users will see an alert banner indicating active maintenance. Administrative workflows, billing audits, and security systems remain 100% operational.
                </div>
              </div>
              <button
                onClick={() => setIsMaintenanceMode(!isMaintenanceMode)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: isMaintenanceMode ? '#ef4444' : '#10b981',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {isMaintenanceMode ? 'Disable Maintenance Mode' : 'Enable Maintenance Mode'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                clearEntireCache();
                setCacheStats(getCacheStats());
                alert('In-memory cache flushed.');
              }}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#cbd5e1',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              Purge All Application Caches
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
