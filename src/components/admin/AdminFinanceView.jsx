import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  CreditCard,
  TrendingUp,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Printer,
  RefreshCw,
  FileText,
  Sliders,
  ShieldCheck,
  Building2,
  Sparkles,
  Clock,
  ArrowRight,
  Lock,
  ChevronRight,
  Calendar,
  Layers,
  Zap,
  Info
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { InvoiceReceiptModal } from '../billing/InvoiceReceiptModal';
import {
  formatMoney,
  toRupees,
  toPaise
} from '../../services/moneyService';
import { computeLedgerSummary } from '../../services/ledgerService';
import { PLANS_CATALOGUE } from '../../services/subscriptionService';

export const AdminFinanceView = () => {
  const toast = useToast();
  const {
    payments = [],
    transactions = [],
    payouts = [],
    refunds = [],
    financialAuditLogs = [],
    paymentConfig = {},
    tuitions = [],
    students = [],
    tutors = [],
    processRefundDecision,
    disburseTutorPayout,
    updatePaymentConfig
  } = useData();

  // Active sub-navigation tab
  const [financeTab, setFinanceTab] = useState('OVERVIEW'); // 'OVERVIEW' | 'TRANSACTIONS' | 'INVOICES' | 'REFUNDS' | 'PAYOUTS' | 'SETTINGS' | 'AUDIT'
  
  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateRangeFilter, setDateRangeFilter] = useState('ALL'); // 'ALL' | 'THIS_MONTH' | 'LAST_30'
  
  // Invoice & Receipt viewer modal
  const [viewingPayment, setViewingPayment] = useState(null);
  
  // Selected transaction detail drawer/modal
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Settings local state
  const [configCommissionRate, setConfigCommissionRate] = useState(
    paymentConfig?.commission?.defaultRate || 15
  );
  const [configGateway, setConfigGateway] = useState(
    paymentConfig?.provider || 'MOCK_SANDBOX'
  );
  const [configAutoPayout, setConfigAutoPayout] = useState(
    paymentConfig?.payouts?.autoApprove || false
  );

  // Derived financial metrics from Ledger
  const ledgerSummary = useMemo(() => {
    return computeLedgerSummary(transactions);
  }, [transactions]);

  // Derived Invoice & Tuition payments list
  const invoicesList = useMemo(() => {
    return payments.map(p => {
      const tuition = tuitions.find(t => t.id === p.tuitionId);
      const student = students.find(s => s.id === p.studentId) || { name: p.studentName || 'Student' };
      const tutor = tutors.find(t => t.id === p.tutorId) || { name: p.tutorName || 'Educator' };
      
      const invoiceNum = p.invoiceNumber || `INV-2026-10-${String(p.id).replace(/\D/g, '').padStart(3, '0') || '001'}`;
      const amountPaise = p.amountPaise || toPaise(p.amountVal || 6000);

      return {
        ...p,
        invoiceNumber: invoiceNum,
        tuitionSubject: tuition ? `${tuition.subject} (${tuition.classGrade})` : 'Comprehensive Coaching',
        studentName: student.name,
        tutorName: tutor.name,
        amountPaise,
        date: p.date || '06 Oct 2026'
      };
    });
  }, [payments, tuitions, students, tutors]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const matchesSearch = 
        !searchQuery ||
        tx.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.tuitionId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.referenceId?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || tx.type === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [transactions, searchQuery, statusFilter]);

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoicesList.filter(inv => {
      const matchesSearch =
        !searchQuery ||
        inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.invoiceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.tutorName?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoicesList, searchQuery, statusFilter]);

  // Handlers
  const handleApproveRefund = (refundId) => {
    if (window.confirm(`Are you sure you want to approve Refund #${refundId}? This will reverse tutor earnings and platform fees in the ledger.`)) {
      processRefundDecision(refundId, 'APPROVED', 'Approved by Admin management per 24-hr trial policy');
      toast.success(`Refund #${refundId} approved and processed to student gateway source.`);
    }
  };

  const handleRejectRefund = (refundId) => {
    const reason = window.prompt('Enter reason for rejecting this refund request:', 'Classes already rendered in full without grievance filed.');
    if (reason) {
      processRefundDecision(refundId, 'REJECTED', reason);
      toast.info(`Refund #${refundId} has been rejected.`);
    }
  };

  const handleDisbursePayout = (payoutId) => {
    if (window.confirm(`Disburse payout #${payoutId} via NEFT settlement?`)) {
      disburseTutorPayout(payoutId);
      toast.success(`Bank payout #${payoutId} marked as COMPLETED. UTR generated.`);
    }
  };

  const handleSaveConfig = (e) => {
    e.preventDefault();
    updatePaymentConfig({
      provider: configGateway,
      commission: {
        ...paymentConfig.commission,
        defaultRate: Number(configCommissionRate)
      },
      payouts: {
        ...paymentConfig.payouts,
        autoApprove: configAutoPayout
      }
    });
    toast.success('Financial platform configurations saved successfully!');
  };

  const handleExportCSV = (type) => {
    let csvData = [];
    let filename = `AriseTutor_${type}_${new Date().toISOString().slice(0, 10)}.csv`;

    if (type === 'LEDGER') {
      csvData = transactions.map(t => ({
        ID: t.id,
        Date: t.createdAt,
        Type: t.type,
        Direction: t.direction,
        AmountRupees: toRupees(t.amountPaise),
        Tuition: t.tuitionId,
        Reference: t.referenceId,
        Description: t.description
      }));
    } else if (type === 'INVOICES') {
      csvData = invoicesList.map(i => ({
        InvoiceNo: i.invoiceNumber,
        PaymentID: i.id,
        Date: i.date,
        Student: i.studentName,
        Tutor: i.tutorName,
        AmountRupees: toRupees(i.amountPaise),
        Status: i.status,
        Method: i.method
      }));
    } else if (type === 'PAYOUTS') {
      csvData = payouts.map(p => ({
        PayoutID: p.id,
        Tutor: p.tutorName,
        AmountRupees: toRupees(p.amountPaise),
        Status: p.status,
        RequestedAt: p.requestedAt,
        CompletedAt: p.completedAt || 'N/A',
        UTR: p.utrNumber || 'N/A'
      }));
    }

    if (csvData.length === 0) {
      toast.warning('No records available to export.');
      return;
    }

    const headers = Object.keys(csvData[0]).join(',');
    const rows = csvData.map(obj => Object.values(obj).map(val => `"${String(val).replace(/"/g, '""')}"`).join(','));
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${csvData.length} records to ${filename}`);
  };

  return (
    <div className="admin-finance-container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. Header Banner */}
      <div className="dashboard-header" style={{ marginBottom: '0' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
              Financial Command Center
            </h1>
            <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={12} /> Double-Entry Ledger Active
            </span>
          </div>
          <p className="dashboard-subtitle" style={{ margin: 0 }}>
            Real-time tuition fee tracking, GST SAC 999293 compliance, platform commissions, tutor settlements, and audit logs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => handleExportCSV(financeTab === 'TRANSACTIONS' ? 'LEDGER' : financeTab === 'PAYOUTS' ? 'PAYOUTS' : 'INVOICES')}
            style={{ gap: '6px' }}
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setFinanceTab('SETTINGS')}
            style={{ gap: '6px' }}
          >
            <Sliders size={14} /> Fee Rules & Gateway
          </button>
        </div>
      </div>

      {/* 2. Top Metric Cards (Computed from Immutable Ledger) */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
        {/* Gross Volume */}
        <div className="stat-card glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <span className="stat-card-title">Gross Volume</span>
            <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <ArrowDownRight size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#10b981', fontSize: '1.6rem', fontWeight: 800 }}>
            {formatMoney(ledgerSummary.totalGrossPayments)}
          </div>
          <div className="stat-card-trend stat-trend-up" style={{ fontSize: '0.78rem', marginTop: '6px' }}>
            Student tuition inflows
          </div>
        </div>

        {/* Platform Net Commission */}
        <div className="stat-card glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <span className="stat-card-title">Platform Revenue (15%)</span>
            <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(249, 115, 22, 0.15)', color: 'var(--primary)' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: 'var(--primary)', fontSize: '1.6rem', fontWeight: 800 }}>
            {formatMoney(ledgerSummary.totalPlatformCommission)}
          </div>
          <div className="stat-card-trend stat-trend-up" style={{ fontSize: '0.78rem', marginTop: '6px' }}>
            Retained operating fee
          </div>
        </div>

        {/* Tutor Disbursed */}
        <div className="stat-card glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <span className="stat-card-title">Disbursed to Tutors</span>
            <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
              <ArrowUpRight size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            {formatMoney(ledgerSummary.totalPayoutsCompleted)}
          </div>
          <div className="stat-card-trend stat-trend-neutral" style={{ fontSize: '0.78rem', marginTop: '6px' }}>
            Processed via NEFT / UPI
          </div>
        </div>

        {/* Pending Tutor Accruals */}
        <div className="stat-card glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <span className="stat-card-title">Pending Accruals</span>
            <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Clock size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#f59e0b', fontSize: '1.6rem', fontWeight: 800 }}>
            {formatMoney(ledgerSummary.totalAvailableTutorBalance)}
          </div>
          <div className="stat-card-trend stat-trend-neutral" style={{ fontSize: '0.78rem', marginTop: '6px' }}>
            Eligible for withdrawal
          </div>
        </div>

        {/* Refund Rate */}
        <div className="stat-card glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
            <span className="stat-card-title">Refund Volume</span>
            <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
              <AlertCircle size={18} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: '#ef4444', fontSize: '1.6rem', fontWeight: 800 }}>
            {formatMoney(ledgerSummary.totalRefundsProcessed)}
          </div>
          <div className="stat-card-trend stat-trend-neutral" style={{ fontSize: '0.78rem', marginTop: '6px' }}>
            {refunds.filter(r => r.status === 'COMPLETED').length} settled cases
          </div>
        </div>
      </div>

      {/* 3. Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px', overflowX: 'auto' }}>
        {[
          { id: 'OVERVIEW', label: 'Financial Overview', icon: Layers },
          { id: 'TRANSACTIONS', label: 'Double-Entry Ledger', icon: CreditCard, count: transactions.length },
          { id: 'INVOICES', label: 'Invoices & Receipts', icon: FileText, count: invoicesList.length },
          { id: 'PAYOUTS', label: 'Tutor Payouts', icon: Building2, count: payouts.filter(p => p.status === 'PENDING').length, badgeColor: '#f59e0b' },
          { id: 'REFUNDS', label: 'Refund Requests', icon: AlertCircle, count: refunds.filter(r => r.status === 'REQUESTED').length, badgeColor: '#ef4444' },
          { id: 'SETTINGS', label: 'Commission & Gateway', icon: Sliders },
          { id: 'AUDIT', label: 'Financial Audit Trail', icon: ShieldCheck, count: financialAuditLogs.length }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = financeTab === tab.id;
          return (
            <button
              key={tab.id}
              className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => {
                setFinanceTab(tab.id);
                setStatusFilter('ALL');
                setSearchQuery('');
              }}
              style={{ gap: '6px', whiteSpace: 'nowrap' }}
            >
              <Icon size={14} />
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span style={{
                  background: tab.badgeColor || 'rgba(255,255,255,0.2)',
                  color: tab.badgeColor ? '#0a192f' : '#ffffff',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  padding: '1px 6px',
                  borderRadius: '10px'
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* SUB-VIEW 1: OVERVIEW & CASH FLOW DISTRIBUTION */}
      {/* ========================================================================= */}
      {financeTab === 'OVERVIEW' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="dashboard-grid-1-1">
            {/* Visual Breakdown */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>
                Tuition Cash Flow Distribution
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Automated revenue split per tuition payment between educator earnings and platform operations.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Tutor Share */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#3b82f6' }} />
                      Educator Net Earnings (85%)
                    </span>
                    <span style={{ color: '#3b82f6' }}>{formatMoney(ledgerSummary.totalGrossPayments * 0.85)}</span>
                  </div>
                  <div className="progress-bar-bg" style={{ height: '8px' }}>
                    <div className="progress-bar-fill" style={{ width: '85%', background: '#3b82f6' }} />
                  </div>
                </div>

                {/* Platform Commission */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }} />
                      Platform Commission (15%)
                    </span>
                    <span style={{ color: 'var(--primary)' }}>{formatMoney(ledgerSummary.totalPlatformCommission)}</span>
                  </div>
                  <div className="progress-bar-bg" style={{ height: '8px' }}>
                    <div className="progress-bar-fill" style={{ width: '15%', background: 'var(--primary)' }} />
                  </div>
                </div>

                {/* GST Tax Compliance Notice */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  marginTop: '10px'
                }}>
                  <Info size={18} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    All invoices are generated under <strong>GST SAC 999293</strong> (Commercial Training & Coaching Services). GST is itemized as 9% CGST + 9% SGST for Andhra Pradesh residents.
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Summary */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>
                Pending Financial Approvals
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Immediate actions required for tutor payouts and parent refund grievances.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)'
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Pending Tutor Settlements</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {payouts.filter(p => p.status === 'PENDING').length} withdrawal requests awaiting NEFT batch
                    </div>
                  </div>
                  <button
                    className="btn btn-warning btn-sm"
                    onClick={() => setFinanceTab('PAYOUTS')}
                  >
                    Review Payouts
                  </button>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)'
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Active Refund Inquiries</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {refunds.filter(r => r.status === 'REQUESTED').length} open refund disputes pending verification
                    </div>
                  </div>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setFinanceTab('REFUNDS')}
                  >
                    Examine Disputes
                  </button>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)'
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Gateway Engine Status</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Active: <strong>{paymentConfig.provider || 'MOCK_SANDBOX'}</strong> (Test / Dev Mode)
                    </div>
                  </div>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setFinanceTab('SETTINGS')}
                  >
                    Configure
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Ledger Feed */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Recent Ledger Movements</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Live double-entry debit/credit recordings</p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setFinanceTab('TRANSACTIONS')}>
                View Full Ledger ({transactions.length})
              </button>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Ledger Entry ID</th>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Description</th>
                    <th>Reference</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 5).map(tx => (
                    <tr key={tx.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{tx.id}</td>
                      <td>{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : '06 Oct 2026'}</td>
                      <td>
                        <span className={`badge ${
                          tx.type === 'PAYMENT' ? 'badge-success' :
                          tx.type === 'COMMISSION' ? 'badge-primary' :
                          tx.type === 'TUTOR_EARNING' ? 'badge-neutral' :
                          tx.type === 'PAYOUT' ? 'badge-warning' : 'badge-danger'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.84rem' }}>{tx.description}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {tx.referenceId || tx.tuitionId || 'N/A'}
                      </td>
                      <td style={{
                        textAlign: 'right',
                        fontWeight: 800,
                        color: tx.direction === 'CREDIT' ? '#10b981' : '#ef4444'
                      }}>
                        {tx.direction === 'CREDIT' ? '+' : '-'}{formatMoney(tx.amountPaise)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 2: DOUBLE-ENTRY TRANSACTIONS LEDGER */}
      {/* ========================================================================= */}
      {financeTab === 'TRANSACTIONS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Filter Bar */}
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="adminfinanceview-search-ledger-by-transaction-id-" name="searchLedgerByTransactionId-"
                type="text"
                className="form-input"
                placeholder="Search ledger by transaction ID, tuition, or description..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '38px', margin: 0 }}
              />
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <Filter size={15} style={{ color: 'var(--text-muted)' }} />
              <select
                id="adminfinanceview-statusfilter" name="statusfilter"
                className="form-select"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{ margin: 0, minWidth: '160px' }}
              >
                <option value="ALL">All Ledger Types</option>
                <option value="PAYMENT">PAYMENT (Student Inflow)</option>
                <option value="COMMISSION">COMMISSION (Platform)</option>
                <option value="TUTOR_EARNING">TUTOR_EARNING (Accrual)</option>
                <option value="PAYOUT">PAYOUT (Educator Outflow)</option>
                <option value="REFUND">REFUND (Reversal)</option>
              </select>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Entry ID</th>
                  <th>Timestamp</th>
                  <th>Type</th>
                  <th>Direction</th>
                  <th>Account / Correlation</th>
                  <th>Tuition Reference</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Minor Units (Paise)</th>
                  <th style={{ textAlign: 'right' }}>Amount (INR)</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No ledger transactions match current filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map(tx => (
                    <tr key={tx.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedTransaction(tx)}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                        {tx.id}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {tx.createdAt ? new Date(tx.createdAt).toLocaleString() : '06 Oct 2026, 10:00 AM'}
                      </td>
                      <td>
                        <span className={`badge ${
                          tx.type === 'PAYMENT' ? 'badge-success' :
                          tx.type === 'COMMISSION' ? 'badge-primary' :
                          tx.type === 'TUTOR_EARNING' ? 'badge-neutral' :
                          tx.type === 'PAYOUT' ? 'badge-warning' : 'badge-danger'
                        }`}>
                          {tx.type}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          fontWeight: 700,
                          fontSize: '0.75rem',
                          color: tx.direction === 'CREDIT' ? '#10b981' : '#ef4444'
                        }}>
                          {tx.direction}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>
                        {tx.userId || tx.metadata?.tutorId || 'SYSTEM'}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                        {tx.tuitionId || 'N/A'}
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>{tx.description}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {tx.amountPaise.toLocaleString()}
                      </td>
                      <td style={{
                        textAlign: 'right',
                        fontWeight: 800,
                        color: tx.direction === 'CREDIT' ? '#10b981' : '#ef4444'
                      }}>
                        {tx.direction === 'CREDIT' ? '+' : '-'}{formatMoney(tx.amountPaise)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 3: INVOICES & BILLING */}
      {/* ========================================================================= */}
      {financeTab === 'INVOICES' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="adminfinanceview-search-invoices-by-invoice-numbe" name="searchInvoicesByInvoiceNumbe"
                type="text"
                className="form-input"
                placeholder="Search invoices by invoice number, student, tutor, or payment ID..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '38px', margin: 0 }}
              />
            </div>

            <select
              id="adminfinanceview-statusfilter-2" name="statusfilter"
              className="form-select"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              style={{ margin: 0, minWidth: '150px' }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PAID">PAID</option>
              <option value="PENDING">PENDING</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          </div>

          <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Payment ID</th>
                  <th>Student / Parent</th>
                  <th>Educator</th>
                  <th>Tuition Program</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Total (Incl GST)</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No invoices found matching criteria.
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map(inv => (
                    <tr key={inv.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                        {inv.invoiceNumber}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {inv.id}
                      </td>
                      <td><strong>{inv.studentName}</strong></td>
                      <td>{inv.tutorName}</td>
                      <td style={{ fontSize: '0.82rem' }}>{inv.tuitionSubject}</td>
                      <td>{inv.date}</td>
                      <td><span className="badge badge-neutral">{inv.method || 'UPI / Gateway'}</span></td>
                      <td><Badge status={inv.status} /></td>
                      <td style={{ textAlign: 'right', fontWeight: 800, color: '#10b981' }}>
                        {formatMoney(inv.amountPaise)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setViewingPayment(inv)}
                          style={{ gap: '4px' }}
                        >
                          <Eye size={13} /> View Invoice
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 4: TUTOR PAYOUTS & DISBURSAL */}
      {/* ========================================================================= */}
      {financeTab === 'PAYOUTS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Educator Withdrawal Queue</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Approve and disburse accumulated tutor balances via direct bank settlement (NEFT / IMPS). Banking credentials are strictly masked for security.
                </p>
              </div>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => handleExportCSV('PAYOUTS')}
                style={{ gap: '6px' }}
              >
                <Download size={14} /> Export Settlement File
              </button>
            </div>
          </div>

          <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Payout ID</th>
                  <th>Educator</th>
                  <th>Settlement Route</th>
                  <th>Masked Account / UPI</th>
                  <th>Requested Date</th>
                  <th>Status</th>
                  <th>Bank UTR Ref</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {payouts.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No tutor payout requests recorded.
                    </td>
                  </tr>
                ) : (
                  payouts.map(payout => (
                    <tr key={payout.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                        {payout.id}
                      </td>
                      <td>
                        <strong>{payout.tutorName}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>ID: {payout.tutorId}</div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{payout.method}</span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        {payout.accountDetails?.accountNumber || payout.accountDetails?.upiId || '•••• •••• 4821'}
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>
                        {new Date(payout.requestedAt).toLocaleDateString()}
                      </td>
                      <td><Badge status={payout.status} /></td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {payout.utrNumber || 'Pending Gateway'}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 800, fontSize: '0.95rem' }}>
                        {formatMoney(payout.amountPaise)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {payout.status === 'PENDING' ? (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleDisbursePayout(payout.id)}
                            style={{ gap: '4px' }}
                          >
                            <CheckCircle size={13} /> Disburse (NEFT)
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.76rem', color: '#10b981', fontWeight: 700 }}>
                            ✓ Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 5: REFUND REQUESTS & DISPUTES */}
      {/* ========================================================================= */}
      {financeTab === 'REFUNDS' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>
              Student Refund Requests & Policy Verification
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Evaluate refund inquiries submitted by parents under the 24-Hour Arise Tutor Satisfaction Guarantee. Approvals automatically debit the ledger and adjust tutor accruals.
            </p>
          </div>

          <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Refund ID</th>
                  <th>Original Payment</th>
                  <th>Parent / Student</th>
                  <th>Tuition ID</th>
                  <th>Reason</th>
                  <th>Requested Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Management Decision</th>
                </tr>
              </thead>
              <tbody>
                {refunds.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No refund requests logged.
                    </td>
                  </tr>
                ) : (
                  refunds.map(ref => (
                    <tr key={ref.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                        {ref.id}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{ref.paymentId}</td>
                      <td><strong>{ref.studentName || 'Student'}</strong></td>
                      <td>{ref.tuitionId}</td>
                      <td style={{ fontSize: '0.82rem', maxWidth: '240px' }}>
                        <span style={{ fontWeight: 600 }}>{ref.reason}</span>
                        {ref.details && <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>"{ref.details}"</div>}
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>
                        {new Date(ref.requestedAt).toLocaleDateString()}
                      </td>
                      <td><Badge status={ref.status} /></td>
                      <td style={{ textAlign: 'right', fontWeight: 800, color: '#ef4444' }}>
                        {formatMoney(ref.amountPaise)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        {ref.status === 'REQUESTED' ? (
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleApproveRefund(ref.id)}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleRejectRefund(ref.id)}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: ref.status === 'COMPLETED' ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                            {ref.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 6: COMMISSION ENGINE & GATEWAYS SETTINGS */}
      {/* ========================================================================= */}
      {financeTab === 'SETTINGS' && (
        <form onSubmit={handleSaveConfig} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>
              Financial Rules & Commission Engine
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Control platform commission bounds, payment gateway providers, and settlement automation.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
              {/* Commission Slider */}
              <div>
                <label htmlFor="adminfinanceview-platform-base-commission-configc" className="form-label" style={{ fontWeight: 700 }}>
                  Platform Base Commission: <span style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>{configCommissionRate}%</span>
                </label>
                <input
                  id="adminfinanceview-platform-base-commission-configc" name="platformBaseCommissionConfigc"
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={configCommissionRate}
                  onChange={e => setConfigCommissionRate(e.target.value)}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>5% (Subsidized)</span>
                  <span>15% (Standard Default)</span>
                  <span>30% (High Volume)</span>
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                  On a ₹10,000 tuition fee, Arise Tutor retains ₹{(10000 * configCommissionRate / 100).toLocaleString()}, and the educator receives ₹{(10000 * (100 - configCommissionRate) / 100).toLocaleString()}.
                </p>
              </div>

              {/* Gateway Provider */}
              <div>
                <label htmlFor="adminfinanceview-payment-gateway-engine" className="form-label" style={{ fontWeight: 700 }}>
                  Payment Gateway Engine
                </label>
                <select
                  id="adminfinanceview-payment-gateway-engine" name="paymentGatewayEngine"
                  className="form-select"
                  value={configGateway}
                  onChange={e => setConfigGateway(e.target.value)}
                >
                  <option value="MOCK_SANDBOX">Mock Sandbox (Safe Development / Testing)</option>
                  <option value="RAZORPAY">Razorpay Live (UPI, Cards, NetBanking, SAC 999293)</option>
                  <option value="STRIPE">Stripe Global (International & Card Payments)</option>
                </select>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '8px' }}>
                  Mock Sandbox generates authentic HMAC verification hashes and simulated gateway latency without touching live cards.
                </p>
              </div>

              {/* Auto Disbursal */}
              <div>
                <label htmlFor="autoPayoutCheck" className="form-label" style={{ fontWeight: 700 }}>
                  Automated Tutor Disbursal
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                  <input
                    name="autopayoutcheck"
                    type="checkbox"
                    id="autoPayoutCheck"
                    checked={configAutoPayout}
                    onChange={e => setConfigAutoPayout(e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                  />
                  <label htmlFor="autoPayoutCheck" style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
                    Auto-approve withdrawals under ₹10,000 for verified 5★ educators
                  </label>
                </div>
              </div>
            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" style={{ gap: '6px' }}>
                <CheckCircle size={16} /> Save Financial Configurations
              </button>
            </div>
          </div>

          {/* Active Promo Codes */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '12px' }}>
              Registered Promotional Discount Codes
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-elevated)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--primary)' }}>ARISE10</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>10% discount on tuition fees up to ₹1,000</div>
              </div>

              <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-elevated)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--primary)' }}>VIZAG500</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>Flat ₹500 discount for Visakhapatnam residents</div>
              </div>

              <div style={{ padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-elevated)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--primary)' }}>BOARDPREP</span>
                  <span className="badge badge-success">Active</span>
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>15% discount for Class 10 & 12 board preparations</div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ========================================================================= */}
      {/* SUB-VIEW 7: FINANCIAL AUDIT TRAIL */}
      {/* ========================================================================= */}
      {financeTab === 'AUDIT' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}>
              Immutable Financial Audit Trail
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Non-repudiable audit logs recording all state transitions across payments, invoices, refunds, and tutor bank payouts.
            </p>
          </div>

          <div className="glass-panel" style={{ overflowX: 'auto', padding: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Audit ID</th>
                  <th>Timestamp</th>
                  <th>Action / Event</th>
                  <th>Actor Role</th>
                  <th>Entity Target</th>
                  <th>State Transition</th>
                  <th>Reason / Context</th>
                </tr>
              </thead>
              <tbody>
                {financialAuditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No financial audit records captured yet.
                    </td>
                  </tr>
                ) : (
                  financialAuditLogs.map(log => (
                    <tr key={log.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {log.id}
                      </td>
                      <td style={{ fontSize: '0.8rem' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td>
                        <span className="badge badge-primary">{log.action}</span>
                      </td>
                      <td>
                        <span className="badge badge-neutral">{log.actorRole}</span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                        {log.entityType}: {log.entityId}
                      </td>
                      <td style={{ fontSize: '0.82rem' }}>
                        {log.previousState ? (
                          <span>
                            <span style={{ color: 'var(--text-muted)' }}>{log.previousState}</span>
                            <ArrowRight size={10} style={{ margin: '0 4px', display: 'inline' }} />
                            <strong>{log.newState}</strong>
                          </span>
                        ) : (
                          <strong>{log.newState || 'RECORDED'}</strong>
                        )}
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {log.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoice & Receipt Viewer Modal */}
      {viewingPayment && (
        <InvoiceReceiptModal
          payment={viewingPayment}
          onClose={() => setViewingPayment(null)}
        />
      )}

      {/* Transaction Details Modal */}
      {selectedTransaction && (
        <div className="modal-backdrop" onClick={() => setSelectedTransaction(null)} style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(5, 11, 20, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="glass-panel" onClick={e => e.stopPropagation()} style={{
            maxWidth: '560px',
            width: '100%',
            padding: '24px',
            borderRadius: 'var(--radius-lg)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Ledger Entry #{selectedTransaction.id}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedTransaction(null)}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem', marginBottom: '20px' }}>
              <div><strong>Type:</strong> {selectedTransaction.type}</div>
              <div><strong>Direction:</strong> {selectedTransaction.direction}</div>
              <div><strong>Amount:</strong> {formatMoney(selectedTransaction.amountPaise)}</div>
              <div><strong>Minor Units:</strong> {selectedTransaction.amountPaise} paise</div>
              <div><strong>Reference ID:</strong> {selectedTransaction.referenceId || 'N/A'}</div>
              <div><strong>Tuition ID:</strong> {selectedTransaction.tuitionId || 'N/A'}</div>
              <div style={{ gridColumn: 'span 2' }}><strong>Description:</strong> {selectedTransaction.description}</div>
              <div style={{ gridColumn: 'span 2', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <strong>Created:</strong> {new Date(selectedTransaction.createdAt).toISOString()}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary btn-sm" onClick={() => setSelectedTransaction(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
