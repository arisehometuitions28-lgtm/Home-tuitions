import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import {
  Download,
  Printer,
  CheckCircle2,
  Building2,
  QrCode,
  ShieldCheck,
  FileText,
  Calendar,
  CreditCard,
  User
} from 'lucide-react';
import { BRANDING } from '../../config/branding';

export const InvoiceReceiptModal = ({
  isOpen,
  onClose,
  invoice,
  receipt = null
}) => {
  const [activeTab, setActiveTab] = useState('INVOICE'); // INVOICE, RECEIPT

  if (!isOpen || !invoice) return null;

  const isPaid = invoice.status === 'PAID';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Fiscal Document #${invoice.invoiceNumber}`}
      subtitle="Government GST compliant electronic tuition tax invoice"
      maxWidth="740px"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'INVOICE' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('INVOICE')}
          >
            <FileText size={14} /> Tax Invoice
          </button>
          {isPaid && (
            <button
              type="button"
              className={`btn btn-sm ${activeTab === 'RECEIPT' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('RECEIPT')}
            >
              <CheckCircle2 size={14} /> Official Receipt
            </button>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => window.print()}
            style={{ gap: '6px' }}
          >
            <Printer size={14} /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* DOCUMENT PREVIEW CONTAINER */}
      <div
        className="glass-panel print-area"
        style={{
          padding: '28px',
          background: 'var(--bg-surface-elevated)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)'
        }}
      >
        {/* Header with Legal Brand & GSTIN */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '20px', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)' }} />
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900, margin: 0, letterSpacing: '0.02em' }}>
                ARISE TUTOR
              </h2>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '4px 0 0', maxWidth: '320px' }}>
              {BRANDING.legalName}<br />
              {BRANDING.address}<br />
              GSTIN: <strong>37AAACA1234F1Z8</strong> • SAC Code: <strong>999293</strong>
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              {activeTab === 'INVOICE' ? 'TAX INVOICE' : 'PAYMENT RECEIPT'}
            </span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '2px 0 4px', color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
              {activeTab === 'INVOICE' ? invoice.invoiceNumber : (receipt?.receiptNumber || `REC-${invoice.invoiceNumber}`)}
            </h3>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
              <Badge status={invoice.status} />
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Date: {invoice.issuedDate}
            </div>
          </div>
        </div>

        {/* 2-Column Parties Section */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px', fontSize: '0.85rem' }}>
          <div style={{ background: 'var(--card-bg)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              BILLED TO (STUDENT & GUARDIAN)
            </span>
            <strong>{invoice.studentName}</strong>
            <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
              Guardian: {invoice.parentName || 'Parent'}<br />
              Location: {invoice.studentLocality || 'MVP Colony, Visakhapatnam'}<br />
              State: Andhra Pradesh (Code: 37)
            </div>
          </div>

          <div style={{ background: 'var(--card-bg)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
              ASSIGNED EDUCATOR & PROGRAM
            </span>
            <strong>{invoice.tutorName}</strong>
            <div style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>
              Subject: {invoice.subject} ({invoice.classGrade})<br />
              Billing Period: <strong>{invoice.billingPeriod}</strong><br />
              Mode: In-person Home Tuition
            </div>
          </div>
        </div>

        {/* Itemized Financial Table */}
        <div style={{ marginBottom: '20px', overflowX: 'auto' }}>
          <table className="data-table" style={{ fontSize: '0.85rem' }}>
            <thead>
              <tr>
                <th>Description</th>
                <th>SAC</th>
                <th style={{ textAlign: 'right' }}>Rate / Base</th>
                <th style={{ textAlign: 'right' }}>Discount</th>
                <th style={{ textAlign: 'right' }}>Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Home Tuition Mentorship Services</strong>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Personalized curriculum delivery for {invoice.subject} ({invoice.billingPeriod})
                  </div>
                </td>
                <td style={{ fontFamily: 'var(--font-mono)' }}>999293</td>
                <td style={{ textAlign: 'right' }}>₹{invoice.baseAmount?.toLocaleString()}</td>
                <td style={{ textAlign: 'right', color: '#10b981' }}>
                  {invoice.discountAmount > 0 ? `- ₹${invoice.discountAmount.toLocaleString()}` : '-'}
                </td>
                <td style={{ textAlign: 'right', fontWeight: 700 }}>
                  ₹{(invoice.baseAmount - (invoice.discountAmount || 0)).toLocaleString()}
                </td>
              </tr>
              {invoice.platformFee > 0 && (
                <tr>
                  <td>
                    <strong>Digital Platform Facilitation & Quality Oversight</strong>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      15% platform facilitation, student tracking & background verification
                    </div>
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>999293</td>
                  <td style={{ textAlign: 'right' }}>Included</td>
                  <td style={{ textAlign: 'right' }}>-</td>
                  <td style={{ textAlign: 'right' }}>₹{invoice.platformFee?.toLocaleString()}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Tax Breakdown & Totals */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
          {/* Left Column: Payment Details & QR Stamp */}
          <div style={{ flex: 1, minWidth: '240px' }}>
            <div style={{ background: 'var(--card-bg)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.82rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px', color: '#10b981', fontWeight: 800 }}>
                <ShieldCheck size={16} /> Verified Fiscal Record
              </div>
              <div>Payment Method: <strong>{invoice.paymentMethod || 'UPI / NetBanking'}</strong></div>
              {invoice.paidDate && <div>Settlement Date: <strong>{invoice.paidDate}</strong></div>}
              <div>Currency: <strong>Indian Rupee (INR)</strong></div>
            </div>
          </div>

          {/* Right Column: Calculation Summary */}
          <div style={{ width: '280px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.86rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Taxable Value:</span>
              <span>₹{(invoice.baseAmount - (invoice.discountAmount || 0)).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>CGST (9%):</span>
              <span>₹{(invoice.cgst || Math.round((invoice.gst || 162) / 2)).toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>SGST (9%):</span>
              <span>₹{(invoice.sgst || Math.round((invoice.gst || 162) / 2)).toLocaleString()}</span>
            </div>
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '8px', marginTop: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '1rem' }}>Total Amount:</strong>
              <strong style={{ fontSize: '1.25rem', color: 'var(--primary)' }}>
                ₹{invoice.totalAmount?.toLocaleString()}
              </strong>
            </div>
          </div>
        </div>

        {/* Footer Notes */}
        <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)', textAlign: 'center', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          This is a computer-generated tax invoice issued by Arise Tutor Technologies Pvt. Ltd. (Vizag, AP). No physical signature required.
        </div>
      </div>
    </Modal>
  );
};
