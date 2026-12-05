import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { SUBSCRIPTION_PLANS } from '../../config/branding';
import {
  CreditCard,
  TrendingUp,
  Users,
  DollarSign,
  AlertCircle,
  Download,
  CheckCircle,
  PlusCircle,
  Filter
} from 'lucide-react';
import { Badge } from '../common/Badge';

export const AdminSubscriptionsView = () => {
  const { subscriptions } = useData();
  const toast = useToast();
  const [filterPlan, setFilterPlan] = useState('ALL');

  // Compute MRR & ARR
  const mrr = subscriptions.reduce((acc, sub) => {
    if (sub.status !== 'ACTIVE') return acc;
    if (sub.billingCycle === 'annual') return acc + Math.round(sub.amount / 12);
    return acc + sub.amount;
  }, 0);

  const arr = mrr * 12;
  const totalSubscribers = subscriptions.length;
  const paidSubscribers = subscriptions.filter(s => s.planId !== 'FREE' && s.status === 'ACTIVE').length;
  const freeUsers = subscriptions.filter(s => s.planId === 'FREE').length;
  const churnRate = "2.1%";

  const filteredSubs = subscriptions.filter(s => {
    if (filterPlan === 'ALL') return true;
    return s.planId === filterPlan;
  });

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CreditCard size={24} color="var(--primary)" />
            SaaS Subscription Management & MRR
          </h1>
          <p className="dashboard-subtitle">
            Section 28: Monitor recurring revenue metrics, churn rate, membership distributions, and active subscriber accounts.
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={() => toast.success("Exported Subscription Audit Report (CSV)")}
        >
          <Download size={14} /> Export Subscribers
        </button>
      </div>

      {/* Top MRR / ARR KPI Cards */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', marginBottom: '28px' }}>
        <div className="stat-card">
          <div className="stat-card-title">Monthly Recurring Revenue (MRR)</div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>${mrr.toLocaleString()}</div>
          <div className="stat-card-trend stat-trend-up">
            <TrendingUp size={14} /> +18.4% this month
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-title">Annual Run Rate (ARR)</div>
          <div className="stat-card-value" style={{ color: 'var(--primary)' }}>${arr.toLocaleString()}</div>
          <div className="stat-card-trend stat-trend-up">Projected recurring revenue</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-title">Paid SaaS Subscribers</div>
          <div className="stat-card-value">{paidSubscribers}</div>
          <div className="stat-card-trend stat-trend-neutral">
            {freeUsers} on Free Starter tier
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-title">Monthly Churn Rate</div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>{churnRate}</div>
          <div className="stat-card-trend stat-trend-up">Well below 5% benchmark</div>
        </div>
      </div>

      {/* Plan Distribution Visual Bar */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '28px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '14px' }}>
          Membership Plan Distribution
        </h3>

        <div style={{ display: 'flex', height: '14px', borderRadius: 'var(--radius-full)', overflow: 'hidden', marginBottom: '14px' }}>
          <div style={{ width: '40%', background: 'var(--primary)', title: 'Student Pro' }} />
          <div style={{ width: '35%', background: '#10b981', title: 'Tutor Pro' }} />
          <div style={{ width: '15%', background: '#06b6d4', title: 'Agency / School' }} />
          <div style={{ width: '10%', background: 'var(--text-muted)', title: 'Free Starter' }} />
        </div>

        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', fontSize: '0.82rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }} />
            <strong>Student Pro</strong> (40%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} />
            <strong>Tutor Pro</strong> (35%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#06b6d4' }} />
            <strong>Agency / School</strong> (15%)
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--text-muted)' }} />
            <strong>Free Starter</strong> (10%)
          </span>
        </div>
      </div>

      {/* Subscribers Table */}
      <div className="glass-panel" style={{ padding: '0', overflowX: 'auto' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Active SaaS Customer Subscriptions</h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['ALL', 'STUDENT_PRO', 'TUTOR_PRO', 'AGENCY_SCHOOL', 'FREE'].map(planId => (
              <button
                key={planId}
                className={`btn btn-sm ${filterPlan === planId ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterPlan(planId)}
                style={{ fontSize: '0.74rem' }}
              >
                {planId === 'ALL' ? 'All Plans' : SUBSCRIPTION_PLANS[planId]?.name || planId}
              </button>
            ))}
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Subscription ID</th>
              <th>Customer / Account</th>
              <th>Role</th>
              <th>Plan Tier</th>
              <th>Cycle & Price</th>
              <th>Renewal Date</th>
              <th>Payment Instrument</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredSubs.map(sub => {
              const plan = SUBSCRIPTION_PLANS[sub.planId] || SUBSCRIPTION_PLANS.FREE;
              return (
                <tr key={sub.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                    {sub.id}
                  </td>
                  <td>
                    <strong>{sub.userName}</strong>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>ID: {sub.userId}</div>
                  </td>
                  <td><span className="badge badge-neutral">{sub.userRole}</span></td>
                  <td>
                    <span className="badge badge-primary">{plan.name}</span>
                  </td>
                  <td style={{ fontWeight: 700, color: '#10b981' }}>
                    ${sub.amount} / {sub.billingCycle}
                  </td>
                  <td>{sub.nextBillingDate}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {sub.paymentMethod}
                  </td>
                  <td><Badge status={sub.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
