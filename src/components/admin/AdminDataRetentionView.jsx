import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  ShieldAlert,
  Trash2,
  Play,
  RotateCcw,
  CheckCircle2,
  Clock,
  Lock,
  UserX,
  FileCheck,
  AlertTriangle,
  History,
  Settings
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export const AdminDataRetentionView = () => {
  const {
    retentionPolicies = {},
    retentionLogs = [],
    executeDataCleanup,
    deleteUserAccount,
    updateRetentionPolicies,
    students = [],
    tutors = []
  } = useData();

  const toast = useToast();
  const [isRunningCleanup, setIsRunningCleanup] = useState(false);
  const [isDryRun, setIsDryRun] = useState(false);
  const [lastCleanupResult, setLastCleanupResult] = useState(null);

  // Account deletion states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedUserType, setSelectedUserType] = useState('STUDENT');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');

  const allUsers = selectedUserType === 'STUDENT'
    ? students.map(s => ({ id: s.id, name: s.name, email: s.email, phone: s.phone }))
    : tutors.map(t => ({ id: t.id, name: t.fullName, email: t.email, phone: t.phone }));

  const handleRunCleanup = async (dryRun = false) => {
    setIsRunningCleanup(true);
    try {
      const result = executeDataCleanup(dryRun);
      setLastCleanupResult(result);
      if (dryRun) {
        toast.info(`Dry Run Completed: ${result.totalCleaned || 0} temporary items identified for purge.`);
      } else {
        toast.success(`Data Retention Purge Completed! Cleaned ${result.totalCleaned || 0} stale records.`);
      }
    } catch (err) {
      toast.error('Cleanup execution failed: ' + err.message);
    } finally {
      setIsRunningCleanup(false);
    }
  };

  const handleExecuteAccountDeletion = (e) => {
    e.preventDefault();
    if (deleteConfirmation !== 'DELETE') {
      toast.error('Please type "DELETE" to confirm irreversible data anonymization.');
      return;
    }

    if (!selectedUserId) {
      toast.error('Please select a user account.');
      return;
    }

    try {
      const res = deleteUserAccount(selectedUserId, selectedUserType);
      toast.warn(`Account ${selectedUserId} successfully anonymized & PII purged in compliance with DPDP standards.`);
      setIsDeleteModalOpen(false);
      setSelectedUserId('');
      setDeleteConfirmation('');
    } catch (err) {
      toast.error('Account deletion failed: ' + err.message);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={24} color="var(--primary)" />
            Data Privacy, Minimization & Retention Controls
          </h1>
          <p className="dashboard-subtitle">
            Section 24: Enforce the "Collect Less, Protect Better" mandate. Automatic scheduled purging of transient data and cryptographic account anonymization.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn btn-secondary"
            onClick={() => handleRunCleanup(true)}
            disabled={isRunningCleanup}
          >
            <Play size={15} /> Dry Run Analysis
          </button>
          <button
            className="btn btn-primary"
            onClick={() => handleRunCleanup(false)}
            disabled={isRunningCleanup}
          >
            <Trash2 size={15} /> Execute Cleanup Now
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-card-title">Expired OTP Retention</div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>
            {retentionPolicies.EXPIRED_OTP_MINUTES || 15}m
          </div>
          <div className="stat-card-trend">Auto-purged after expiry</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Abandoned Drafts</div>
          <div className="stat-card-value" style={{ color: 'var(--primary)' }}>
            {retentionPolicies.ABANDONED_REQUEST_DRAFTS_HOURS || 48}h
          </div>
          <div className="stat-card-trend">Purged after 2 days</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Transient Search Logs</div>
          <div className="stat-card-value" style={{ color: 'var(--gold-500)' }}>
            {retentionPolicies.TRANSIENT_LOGS_DAYS || 7}d
          </div>
          <div className="stat-card-trend">Rolling 7-day retention</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Statutory Audit Records</div>
          <div className="stat-card-value" style={{ color: '#38bdf8' }}>
            {retentionPolicies.FINANCIAL_RECORDS_YEARS || 7} yrs
          </div>
          <div className="stat-card-trend">Legal financial compliance</div>
        </div>
      </div>

      {/* Last Cleanup Run Card (if available) */}
      {lastCleanupResult && (
        <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={18} color="#10b981" />
              Latest Cleanup Execution Summary {lastCleanupResult.dryRun ? '(Dry Run Simulation)' : '(Purged Live)'}
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {new Date(lastCleanupResult.timestamp).toLocaleString()}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
            <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Expired OTPs</span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{lastCleanupResult.expiredOTPsPurged || 0}</strong>
            </div>
            <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Draft Requests</span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{lastCleanupResult.draftRequestsPurged || 0}</strong>
            </div>
            <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Read Notifications</span>
              <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>{lastCleanupResult.oldNotificationsPurged || 0}</strong>
            </div>
            <div style={{ background: 'var(--bg-surface-elevated)', padding: '10px 14px', borderRadius: 'var(--radius-md)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Records Cleaned</span>
              <strong style={{ fontSize: '1.1rem', color: '#10b981' }}>{lastCleanupResult.totalCleaned || 0}</strong>
            </div>
          </div>
        </div>
      )}

      {/* Two Column Layout: Policies & Account Anonymization */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        {/* Left: Active Retention Policies */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings size={18} color="var(--primary)" />
            Statutory Data Minimization Schedule
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem', display: 'block' }}>Authentication OTPs & Tokens</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Ephemeral verification codes</span>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#10b981', background: 'rgba(16, 185, 129, 0.12)', padding: '3px 8px', borderRadius: '4px' }}>
                15 Minutes
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem', display: 'block' }}>Incomplete Request Drafts</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Abandoned student inquiries</span>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--primary)', background: 'var(--primary-subtle)', padding: '3px 8px', borderRadius: '4px' }}>
                48 Hours
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem', display: 'block' }}>Transient Search Queries & Geolocation</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Temporary session logs</span>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--gold-500)', background: 'rgba(245, 158, 11, 0.12)', padding: '3px 8px', borderRadius: '4px' }}>
                7 Days
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem', display: 'block' }}>Dismissed / Read Notifications</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>In-app alerts older than threshold</span>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--text-secondary)', background: 'var(--bg-surface-elevated)', padding: '3px 8px', borderRadius: '4px' }}>
                30 Days
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0' }}>
              <div>
                <strong style={{ color: 'var(--text-main)', fontSize: '0.9rem', display: 'block' }}>Tax & Payment Audit Logs</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Statutory financial ledger entries</span>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#38bdf8', background: 'rgba(56, 189, 248, 0.12)', padding: '3px 8px', borderRadius: '4px' }}>
                7 Years
              </span>
            </div>
          </div>
        </div>

        {/* Right: Right to Erasure / Account Anonymization */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserX size={18} color="var(--color-error)" />
            Right to Erasure & Account Anonymization
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
            When a student, parent, or tutor requests account termination under Indian DPDP or GDPR, their personally identifiable information (PII) is cryptographically wiped while preserving essential financial invoice hashes.
          </p>

          <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 'var(--radius-md)', padding: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-error)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '6px' }}>
              <AlertTriangle size={16} />
              Permanent & Irreversible Operation
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              Names, emails, phone numbers, and physical residential addresses will be replaced with non-reversible pseudonym tokens.
            </p>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <button
              className="btn btn-secondary"
              onClick={() => setIsDeleteModalOpen(true)}
              style={{ width: '100%', borderColor: 'rgba(239, 68, 68, 0.4)', color: 'var(--color-error)' }}
            >
              <UserX size={16} /> Launch Account Anonymization Tool
            </button>
          </div>
        </div>
      </div>

      {/* Audit History Log */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <History size={18} color="var(--primary)" />
          Data Retention Audit Trail
        </h3>

        {retentionLogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            No past manual cleanup cycles recorded. Scheduled system jobs will log execution history here.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Records Cleaned</th>
                  <th>Mode</th>
                  <th>Triggered By</th>
                </tr>
              </thead>
              <tbody>
                {retentionLogs.slice(0, 10).map((log, idx) => (
                  <tr key={idx}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-main)' }}>{log.action}</strong>
                    </td>
                    <td>
                      <span style={{ color: '#10b981', fontWeight: 700 }}>{log.totalCleaned || 0}</span>
                    </td>
                    <td>
                      <Badge variant={log.dryRun ? 'warning' : 'success'}>
                        {log.dryRun ? 'DRY RUN' : 'EXECUTED'}
                      </Badge>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {log.triggeredBy || 'ADMIN'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Account Deletion Modal */}
      {isDeleteModalOpen && (
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Cryptographic Account Anonymization & PII Purge"
        >
          <form onSubmit={handleExecuteAccountDeletion} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div className="form-label">User Account Type</div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                  <input
                    id="admindataretentionview-usertype"
                    type="radio"
                    name="userType"
                    checked={selectedUserType === 'STUDENT'}
                    onChange={() => { setSelectedUserType('STUDENT'); setSelectedUserId(''); }}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  Student / Parent Account
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                  <input
                    id="admindataretentionview-usertype-2"
                    type="radio"
                    name="userType"
                    checked={selectedUserType === 'TUTOR'}
                    onChange={() => { setSelectedUserType('TUTOR'); setSelectedUserId(''); }}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  Tutor Account
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="admindataretentionview-select-account-to-anonymize" className="form-label">Select Account to Anonymize *</label>
              <select
                id="admindataretentionview-select-account-to-anonymize" name="selectAccountToAnonymize"
                className="form-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                <option value="">-- Choose Account --</option>
                {allUsers.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.id} — {u.name} ({u.email || u.phone})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-error)', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Type "DELETE" to confirm:
              </span>
              <input
                id="admindataretentionview-delete" name="delete"
                type="text"
                className="form-input"
                placeholder="DELETE"
                value={deleteConfirmation}
                onChange={(e) => setDeleteConfirmation(e.target.value)}
                style={{ margin: 0, textTransform: 'uppercase' }}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-danger"
                disabled={deleteConfirmation !== 'DELETE' || !selectedUserId}
              >
                Purge PII & Anonymize Account
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
