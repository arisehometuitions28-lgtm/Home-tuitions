import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { SUBSCRIPTION_PLANS } from '../../config/branding';
import {
  CreditCard,
  Download,
  Clock,
  Zap
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const BillingDashboard = () => {
  const { currentUser, currentRole } = useAuth();
  const { subscriptions, upgradeSubscription, cancelSubscription } = useData();
  const toast = useToast();

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState('STUDENT_PRO');
  const [billingCycle, setBillingCycle] = useState('monthly');

  // Find user's active subscription
  const userSub = subscriptions.find(s => s.userId === (currentUser?.id || 'STU-1001')) || {
    id: "SUB-LOCAL",
    planId: currentUser?.subscriptionPlan || (currentRole === 'STUDENT' ? 'STUDENT_PRO' : currentRole === 'TUTOR' ? 'TUTOR_PRO' : 'FREE'),
    status: "ACTIVE",
    billingCycle: "monthly",
    amount: 19,
    startDate: "2026-01-15",
    nextBillingDate: "2026-05-15",
    paymentMethod: "Visa ending in 4242",
    invoicesCount: 3,
    usage: {
      tutorRequestsUsed: 2,
      tutorRequestsLimit: 9999,
      applicationsUsed: 3,
      applicationsLimit: 9999
    }
  };

  const planInfo = SUBSCRIPTION_PLANS[userSub.planId] || SUBSCRIPTION_PLANS.FREE;
  const isFreePlan = userSub.planId === 'FREE';

  const handleUpgradeConfirm = () => {
    upgradeSubscription(currentUser?.id || 'STU-1001', selectedPlanId, billingCycle);
    toast.success(`Successfully updated subscription to ${SUBSCRIPTION_PLANS[selectedPlanId].name}!`);
    setIsUpgradeModalOpen(false);
  };

  const handleCancel = () => {
    if (window.confirm("Are you sure you want to cancel your Pro benefits? Your plan will downgrade to Free Starter at the end of the current billing cycle.")) {
      cancelSubscription(userSub.id);
      toast.info("Subscription will expire at the end of the current term.");
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CreditCard size={24} color="var(--primary)" />
            Subscription & Billing Management
          </h1>
          <p className="dashboard-subtitle">
            Manage your SaaS membership tier, usage quotas, payment methods, and invoices.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setIsUpgradeModalOpen(true)}>
          <Zap size={15} /> Switch Plan / Upgrade
        </button>
      </div>

      {/* Current Plan Overview Card */}
      <div className="glass-panel" style={{
        padding: '30px',
        marginBottom: '28px',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%)',
        border: '1px solid var(--border-highlight)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span className="badge badge-primary">{planInfo.tag || "Membership"}</span>
              <span className="badge badge-success">Status: {userSub.status}</span>
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{planInfo.name}</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{planInfo.description}</p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>
              ${userSub.amount}
              <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>/{userSub.billingCycle}</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Next billing on {userSub.nextBillingDate}
            </div>
          </div>
        </div>

        {/* Usage Limits Meters (Section 27) */}
        <div style={{
          background: 'var(--bg-surface-elevated)',
          padding: '20px',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '20px'
        }}>
          <h4 style={{ fontSize: '0.92rem', fontWeight: 800, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={16} color="var(--primary)" /> Monthly Usage Limits & Quotas
          </h4>

          {currentRole === 'STUDENT' ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                <span>Tuition Requests Posted This Month</span>
                <span>{userSub.usage?.tutorRequestsUsed || 2} of {userSub.usage?.tutorRequestsLimit === 9999 ? "Unlimited" : userSub.usage?.tutorRequestsLimit || 5}</span>
              </div>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: userSub.usage?.tutorRequestsLimit === 9999 ? '15%' : `${((userSub.usage?.tutorRequestsUsed || 2) / 5) * 100}%`,
                    background: 'var(--primary)'
                  }}
                />
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                <span>Tuition Opportunity Applications Sent</span>
                <span>{userSub.usage?.applicationsUsed || 4} of {userSub.usage?.applicationsLimit === 9999 ? "Unlimited" : userSub.usage?.applicationsLimit || 8}</span>
              </div>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: userSub.usage?.applicationsLimit === 9999 ? '20%' : `${((userSub.usage?.applicationsUsed || 4) / 8) * 100}%`,
                    background: '#10b981'
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Plan Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Payment Method: <strong>{userSub.paymentMethod}</strong>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setIsUpgradeModalOpen(true)}>
              Change Plan
            </button>
            {!isFreePlan && userSub.status === 'ACTIVE' && (
              <button className="btn btn-ghost btn-sm" onClick={handleCancel} style={{ color: '#ef4444' }}>
                Cancel Subscription
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Invoices History Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>
          Billing Invoices & Receipts
        </h3>

        <table className="data-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Billing Date</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Payment Status</th>
              <th style={{ textAlign: 'right' }}>Invoice PDF</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>INV-2026-0412</td>
              <td>April 15, 2026</td>
              <td>{planInfo.name} ({userSub.billingCycle})</td>
              <td style={{ fontWeight: 800 }}>${userSub.amount}.00</td>
              <td><span className="badge badge-success">PAID</span></td>
              <td style={{ textAlign: 'right' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => toast.success("Downloaded Tax Invoice INV-2026-0412 (PDF)")}
                >
                  <Download size={13} /> PDF
                </button>
              </td>
            </tr>
            <tr>
              <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>INV-2026-0315</td>
              <td>March 15, 2026</td>
              <td>{planInfo.name} ({userSub.billingCycle})</td>
              <td style={{ fontWeight: 800 }}>${userSub.amount}.00</td>
              <td><span className="badge badge-success">PAID</span></td>
              <td style={{ textAlign: 'right' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => toast.success("Downloaded Tax Invoice INV-2026-0315 (PDF)")}
                >
                  <Download size={13} /> PDF
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Upgrade / Change Plan Modal */}
      {isUpgradeModalOpen && (
        <Modal
          isOpen={isUpgradeModalOpen}
          onClose={() => setIsUpgradeModalOpen(false)}
          title="Switch Arise Tutor Membership Plan"
          maxWidth="680px"
        >
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button
                className={`btn btn-sm ${billingCycle === 'monthly' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setBillingCycle('monthly')}
              >
                Monthly
              </button>
              <button
                className={`btn btn-sm ${billingCycle === 'annual' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setBillingCycle('annual')}
              >
                Annual (20% Off)
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              {Object.values(SUBSCRIPTION_PLANS).map(p => {
                const isSelected = selectedPlanId === p.id;
                const price = billingCycle === 'annual' ? Math.round(p.priceAnnual / 12) : p.priceMonthly;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPlanId(p.id)}
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected ? 'var(--primary-light)' : 'var(--bg-surface-elevated)',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ fontSize: '0.92rem', fontWeight: 800 }}>{p.name}</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', margin: '4px 0' }}>
                      ${price}<span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>/mo</span>
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{p.description}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
            <button className="btn btn-secondary" onClick={() => setIsUpgradeModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleUpgradeConfirm}>
              Confirm & Switch Plan
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};
