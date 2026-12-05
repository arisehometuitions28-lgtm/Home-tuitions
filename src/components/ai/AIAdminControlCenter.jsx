// Arise Tutor — AI Control Center & Governance Dashboard (Phase 6)
import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Activity,
  ShieldAlert,
  Sliders,
  DollarSign,
  Cpu,
  ThumbsUp,
  ThumbsDown,
  CheckCircle,
  XCircle,
  ToggleLeft,
  ToggleRight,
  Server,
  Zap,
  Clock,
  Eye
} from 'lucide-react';
import { AIProviderConfigModal } from './AIProviderConfigModal';

export const AIAdminControlCenter = () => {
  const {
    aiUsageLogs = [],
    aiModerationLogs = [],
    aiFeedbacks = [],
    aiConfig,
    updateAIConfig,
    toggleAIFeatureFlag
  } = useData();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('USAGE');
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // Compute operational aggregates
  const totalRequests = aiUsageLogs.length;
  const successfulRequests = aiUsageLogs.filter(l => l.status === 'SUCCESS').length;
  const successRate = totalRequests > 0 ? Math.round((successfulRequests / totalRequests) * 100) : 100;
  const totalTokens = aiUsageLogs.reduce((acc, l) => acc + (l.tokens || 0), 0);
  const totalCostPaise = aiUsageLogs.reduce((acc, l) => acc + (l.estimatedCostPaise || 0), 0);
  const totalCostRupees = (totalCostPaise / 100).toFixed(2);
  const avgLatency = totalRequests > 0
    ? Math.round(aiUsageLogs.reduce((acc, l) => acc + (l.latencyMs || 0), 0) / totalRequests)
    : 380;

  // Feedback aggregates
  const upVotes = aiFeedbacks.filter(f => f.rating === 'UP').length;
  const downVotes = aiFeedbacks.filter(f => f.rating === 'DOWN').length;
  const totalFeedbacks = aiFeedbacks.length;
  const satisfactionRate = totalFeedbacks > 0 ? Math.round((upVotes / totalFeedbacks) * 100) : 95;

  const featureFlags = aiConfig?.featureFlags || {};

  return (
    <div>
      {/* Banner */}
      <div className="glass-panel" style={{
        padding: '24px 28px',
        marginBottom: '24px',
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(245, 158, 11, 0.08) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-primary">Platform Operations</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Observability & Cost Guard</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px' }}>
            AI Operations & Control Center
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
            Real-time telemetry, provider health, feature toggles, and content moderation audit logs.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsConfigModalOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Sliders size={16} /> Configure Provider & Limits
        </button>
      </div>

      {/* KPI Cards */}
      <div className="stat-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Total AI Requests</span>
            <Activity size={18} color="var(--primary)" />
          </div>
          <div className="stat-value">{totalRequests}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', marginTop: '4px' }}>
            {successRate}% Success Rate
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Estimated Cost</span>
            <DollarSign size={18} color="var(--saffron-400)" />
          </div>
          <div className="stat-value">₹{totalCostRupees}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {totalTokens.toLocaleString()} Total Tokens
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Average Latency</span>
            <Clock size={18} color="var(--gold-400)" />
          </div>
          <div className="stat-value">{avgLatency} ms</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', marginTop: '4px' }}>
            Optimal response speed
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <span className="stat-label">Quality Satisfaction</span>
            <ThumbsUp size={18} color="var(--color-success)" />
          </div>
          <div className="stat-value">{satisfactionRate}%</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {upVotes} Positive / {downVotes} Reported
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button
          className={`btn ${activeTab === 'USAGE' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('USAGE')}
        >
          Telemetry & Logs
        </button>
        <button
          className={`btn ${activeTab === 'FLAGS' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('FLAGS')}
        >
          Feature Flags ({Object.keys(featureFlags).length})
        </button>
        <button
          className={`btn ${activeTab === 'SAFETY' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('SAFETY')}
        >
          Safety & Moderation ({aiModerationLogs.length})
        </button>
      </div>

      {/* Tab: Usage Telemetry & Logs */}
      {activeTab === 'USAGE' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
            Recent AI Gateway Requests (Observable Correlation Traces)
          </h3>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Correlation ID</th>
                  <th>Task Type</th>
                  <th>User Role</th>
                  <th>Model</th>
                  <th>Latency</th>
                  <th>Tokens</th>
                  <th>Cost</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {aiUsageLogs.map(log => (
                  <tr key={log.correlationId}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>{log.correlationId}</td>
                    <td><span className="badge badge-primary">{log.taskType}</span></td>
                    <td>{log.userRole} ({log.userId})</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{log.model}</td>
                    <td>{log.latencyMs} ms</td>
                    <td>{log.tokens}</td>
                    <td>₹{(log.estimatedCostPaise / 100).toFixed(2)}</td>
                    <td>
                      {log.status === 'SUCCESS' ? (
                        <span className="badge badge-success">Success</span>
                      ) : (
                        <span className="badge badge-error">Failed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Feature Flags */}
      {activeTab === 'FLAGS' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 4px' }}>
              Granular AI Capability Feature Flags
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: 0 }}>
              Independently activate, pause, or roll out AI subsystems without modifying backend deployments.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {Object.entries(featureFlags).map(([key, enabled]) => (
              <div
                key={key}
                style={{
                  padding: '16px 18px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(6, 13, 26, 0.4)',
                  border: `1px solid ${enabled ? 'rgba(2, 132, 199, 0.3)' : 'var(--border-subtle)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                    {key.replace(/_/g, ' ')}
                  </div>
                  <span style={{ fontSize: '0.74rem', color: enabled ? 'var(--color-success)' : 'var(--text-muted)' }}>
                    {enabled ? 'Active & Deployed' : 'Disabled'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toggleAIFeatureFlag(key);
                    toast.info(`Updated feature flag ${key}`);
                  }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                  title="Toggle Feature"
                >
                  {enabled ? (
                    <ToggleRight size={32} color="var(--primary)" />
                  ) : (
                    <ToggleLeft size={32} color="var(--text-muted)" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Safety & Moderation */}
      {activeTab === 'SAFETY' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '16px' }}>
            AI Safety, Prompt Injection Defense & Moderation Audit Log
          </h3>
          {aiModerationLogs.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No safety violations or prompt injection events recorded. All requests conform to educational guidelines.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {aiModerationLogs.map(mod => (
                <div
                  key={mod.id}
                  style={{
                    padding: '14px 18px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(239, 68, 68, 0.05)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span className="badge badge-error">{mod.type}</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        User: {mod.userId}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-primary)', margin: 0 }}>
                      {mod.note}
                    </p>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(mod.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Configuration Modal */}
      <AIProviderConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        currentConfig={aiConfig}
        onSaveConfig={(newConfig) => {
          updateAIConfig(newConfig);
          toast.success('AI Platform configuration updated');
        }}
      />
    </div>
  );
};
