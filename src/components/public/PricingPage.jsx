import React, { useState } from 'react';
import { SUBSCRIPTION_PLANS } from '../../config/branding';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { Check, Sparkles, HelpCircle, Shield, ArrowRight } from 'lucide-react';

export const PricingPage = ({ onSelectPlan, onOpenAuth }) => {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const { isAuthenticated, currentUser } = useAuth();
  const { upgradeSubscription } = useData();
  const toast = useToast();

  const handlePlanAction = (planId) => {
    if (!isAuthenticated) {
      onOpenAuth('REGISTER', planId);
      return;
    }
    upgradeSubscription(currentUser.id, planId, billingCycle);
    toast.success(`Switched to ${SUBSCRIPTION_PLANS[planId].name} (${billingCycle})!`);
    if (onSelectPlan) onSelectPlan(planId);
  };

  const plans = Object.values(SUBSCRIPTION_PLANS);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Title Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div className="hero-pill" style={{ margin: '0 auto 16px' }}>
          <Sparkles size={14} />
          <span>Transparent SaaS Pricing</span>
        </div>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '12px' }}>
          Predictable Plans for Students, Mentors & Institutions
        </h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', maxWidth: '650px', margin: '0 auto 24px' }}>
          Choose the right plan to accelerate your learning journey or expand your tutoring practice. No hidden booking fees.
        </p>

        {/* Monthly / Annual Toggle */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'var(--card-bg)',
          border: '1px solid var(--border-subtle)',
          padding: '4px',
          borderRadius: 'var(--radius-full)'
        }}>
          <button
            className={`btn btn-sm ${billingCycle === 'monthly' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setBillingCycle('monthly')}
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            Monthly Billing
          </button>
          <button
            className={`btn btn-sm ${billingCycle === 'annual' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setBillingCycle('annual')}
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            Annual Billing <span style={{ marginLeft: '4px', fontSize: '0.72rem', color: '#10b981', fontWeight: 800 }}>Save 20%</span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '24px',
        marginBottom: '60px'
      }}>
        {plans.map(plan => {
          const isFeatured = plan.id === 'STUDENT_PRO' || plan.id === 'TUTOR_PRO';
          const price = billingCycle === 'annual' ? Math.round(plan.priceAnnual / 12) : plan.priceMonthly;

          return (
            <div
              key={plan.id}
              className="glass-panel"
              style={{
                padding: '30px 24px',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                border: isFeatured ? '2px solid var(--primary)' : '1px solid var(--border-subtle)',
                background: isFeatured ? 'linear-gradient(180deg, rgba(99, 102, 241, 0.08) 0%, var(--card-bg) 100%)' : 'var(--card-bg)',
                transform: isFeatured ? 'scale(1.02)' : 'none',
                boxShadow: isFeatured ? '0 12px 30px var(--primary-glow)' : 'var(--shadow-sm)'
              }}
            >
              {plan.badge && (
                <div style={{
                  position: 'absolute',
                  top: '-12px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--primary)',
                  color: '#ffffff',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '3px 12px',
                  borderRadius: 'var(--radius-full)',
                  letterSpacing: '0.04em'
                }}>
                  {plan.badge}
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {plan.tag}
                </span>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px' }}>{plan.name}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '6px', minHeight: '40px' }}>
                  {plan.description}
                </p>
              </div>

              {/* Price display */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '2.4rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                    ${price}
                  </span>
                  <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>/ month</span>
                </div>
                {billingCycle === 'annual' && plan.priceAnnual > 0 && (
                  <div style={{ fontSize: '0.76rem', color: '#10b981', fontWeight: 600 }}>
                    Billed annually at ${plan.priceAnnual}/year
                  </div>
                )}
              </div>

              {/* Action button */}
              <button
                className={`btn ${isFeatured ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handlePlanAction(plan.id)}
                style={{ width: '100%', marginBottom: '24px', justifyContent: 'center' }}
              >
                {plan.priceMonthly === 0 ? "Get Started Free" : `Choose ${plan.name}`}
              </button>

              {/* Limits highlights */}
              <div style={{
                background: 'var(--bg-surface-elevated)',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>
                <div><strong>Support:</strong> {plan.limits.supportLevel}</div>
                <div style={{ marginTop: '4px' }}><strong>Analytics:</strong> {plan.limits.analytics}</div>
              </div>

              {/* Feature bullets */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  What's included:
                </span>
                {plan.features.map((feature, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.84rem' }}>
                    <Check size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-main)' }}>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Matrix Table */}
      <div className="glass-panel" style={{ padding: '32px', marginBottom: '60px' }}>
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px', textAlign: 'center' }}>
          Comprehensive Plan Comparison
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ textAlign: 'left' }}>
            <thead>
              <tr>
                <th style={{ width: '40%' }}>Feature / Capability</th>
                <th>Free Starter</th>
                <th>Student Pro</th>
                <th>Tutor Pro</th>
                <th>Agency / School</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Monthly Tuition Requests</td>
                <td>Up to 5</td>
                <td><strong>Unlimited</strong></td>
                <td>N/A</td>
                <td><strong>Unlimited</strong></td>
              </tr>
              <tr>
                <td>Tutor Opportunity Applications</td>
                <td>Up to 8</td>
                <td>N/A</td>
                <td><strong>Unlimited</strong></td>
                <td><strong>Unlimited</strong></td>
              </tr>
              <tr>
                <td>Tutor Matching Algorithm</td>
                <td>Standard (48 hr)</td>
                <td><strong>Priority (2 hr)</strong></td>
                <td><strong>First Priority Dispatch</strong></td>
                <td>Dedicated Account Rep</td>
              </tr>
              <tr>
                <td>Learning Objectives Tracker</td>
                <td>Basic</td>
                <td><strong>Advanced Milestones</strong></td>
                <td><strong>Curriculum Progress</strong></td>
                <td>Multi-class Audit</td>
              </tr>
              <tr>
                <td>Commission Reduction</td>
                <td>Standard</td>
                <td>N/A</td>
                <td><strong>0% on first ₹30k/mo</strong></td>
                <td>Custom Tier</td>
              </tr>
              <tr>
                <td>Multi-admin Workspace Seats</td>
                <td>1 user</td>
                <td>1 student + guardian</td>
                <td>1 tutor account</td>
                <td><strong>Up to 10 Seats</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ Callout */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
        padding: '30px',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-highlight)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Need a custom setup for your school or learning center?</h4>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            We provide custom SSO, LMS integrations, multi-branch invoicing, and dedicated SLAs.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => onOpenAuth('CONTACT')}>
          Contact Enterprise Sales <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};
