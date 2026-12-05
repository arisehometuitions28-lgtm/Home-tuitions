import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  HelpCircle,
  PlusCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageCircle,
  Filter,
  ShieldCheck,
  Calendar,
  CreditCard,
  BookOpen
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export const SupportCenter = () => {
  const { supportTickets, createSupportTicket, updateTicketStatus } = useData();
  const { currentUser, currentRole } = useAuth();
  const toast = useToast();

  const [activeFilter, setActiveFilter] = useState('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const [formData, setFormData] = useState({
    subject: '',
    category: 'Academic Concern',
    priority: 'MEDIUM',
    message: ''
  });

  const categories = [
    'Academic Concern',
    'Schedule Adjustment',
    'Billing & Payment',
    'Verification',
    'Tutor Replacement',
    'Technical Support'
  ];

  // Filter tickets by role
  const roleTickets = supportTickets.filter(t => {
    if (currentRole === 'ADMIN') return true;
    return t.userId === currentUser?.id || (currentUser?.name && t.userName?.includes(currentUser.name));
  });

  const filteredTickets = roleTickets.filter(t => {
    if (activeFilter === 'ALL') return true;
    return t.status === activeFilter;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.subject.trim() || !formData.message.trim()) {
      toast.error('Please enter both subject and message.');
      return;
    }

    const newTicket = createSupportTicket({
      userId: currentUser?.id || 'GUEST-01',
      userName: currentUser?.name || currentUser?.fullName || 'User',
      userRole: currentRole,
      subject: formData.subject,
      category: formData.category,
      priority: formData.priority,
      message: formData.message
    });

    toast.success(`Support ticket #${newTicket.id} created! Admin team notified.`);
    setIsCreateModalOpen(false);
    setFormData({
      subject: '',
      category: 'Academic Concern',
      priority: 'MEDIUM',
      message: ''
    });
  };

  const handleUpdateStatus = (ticketId, newStatus) => {
    updateTicketStatus(ticketId, newStatus);
    toast.success(`Ticket #${ticketId} status updated to ${newStatus}`);
    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket(prev => ({ ...prev, status: newStatus }));
    }
  };

  return (
    <div>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <HelpCircle size={24} color="var(--primary)" />
            Support & Resolution Center
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            Submit tuition complaints, request schedule modifications, or ask for administrative assistance.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsCreateModalOpen(true)}
          style={{ gap: '8px' }}
        >
          <PlusCircle size={16} /> Raise Support Ticket
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['ALL', 'OPEN', 'IN PROGRESS', 'RESOLVED', 'CLOSED'].map(status => (
          <button
            key={status}
            className={`btn btn-sm ${activeFilter === status ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveFilter(status)}
          >
            {status}
            <span style={{
              marginLeft: '6px',
              padding: '1px 6px',
              borderRadius: 'var(--radius-full)',
              background: activeFilter === status ? 'rgba(255,255,255,0.25)' : 'var(--border-subtle)',
              fontSize: '0.72rem'
            }}>
              {status === 'ALL' ? roleTickets.length : roleTickets.filter(t => t.status === status).length}
            </span>
          </button>
        ))}
      </div>

      {/* Ticket Cards Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredTickets.map(ticket => (
          <div
            key={ticket.id}
            className="glass-panel"
            style={{ padding: '20px', transition: 'all 0.15s ease' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.76rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>
                    {ticket.id}
                  </span>
                  <span className="badge badge-neutral" style={{ fontSize: '0.72rem' }}>
                    {ticket.category}
                  </span>
                  <span className={`badge ${ticket.priority === 'URGENT' || ticket.priority === 'HIGH' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.72rem' }}>
                    {ticket.priority} Priority
                  </span>
                </div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{ticket.subject}</h4>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Badge status={ticket.status} />
                {currentRole === 'ADMIN' && (
                  <select
                    id="supportcenter-ticket-status" name="ticketStatus"
                    className="input-field"
                    value={ticket.status}
                    onChange={(e) => handleUpdateStatus(ticket.id, e.target.value)}
                    style={{ fontSize: '0.78rem', height: '32px', padding: '0 8px' }}
                  >
                    <option value="OPEN">Set: OPEN</option>
                    <option value="IN PROGRESS">Set: IN PROGRESS</option>
                    <option value="RESOLVED">Set: RESOLVED</option>
                    <option value="CLOSED">Set: CLOSED</option>
                  </select>
                )}
              </div>
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
              {ticket.message}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' }}>
              <span>Submitted by: <strong>{ticket.userName}</strong> ({ticket.userRole})</span>
              <span>Created on: {ticket.createdAt}</span>
            </div>
          </div>
        ))}

        {filteredTickets.length === 0 && (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-muted)' }}>
            <CheckCircle size={40} style={{ margin: '0 auto 12px', opacity: 0.3, color: '#10b981' }} />
            <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '6px' }}>No Support Tickets in this view</h4>
            <p style={{ fontSize: '0.86rem', maxWidth: '400px', margin: '0 auto 18px' }}>
              All queries and assistance requests for this category are up to date.
            </p>
            <button className="btn btn-primary btn-sm" onClick={() => setIsCreateModalOpen(true)}>
              <PlusCircle size={14} /> Open a Support Request
            </button>
          </div>
        )}
      </div>

      {/* Create Ticket Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Raise Support Request / Complaint"
        maxWidth="560px"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="supportcenter-subject-issue-title" className="form-label">Subject / Issue Title *</label>
            <input
              id="supportcenter-subject-issue-title" name="subjectIssueTitle"
              type="text"
              className="input-field"
              placeholder="e.g. Need to adjust class timing on Thursdays"
              value={formData.subject}
              onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="supportcenter-category" className="form-label">Category</label>
              <select
                id="supportcenter-category" name="category"
                className="input-field"
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="supportcenter-priority-level" className="form-label">Priority Level</label>
              <select
                id="supportcenter-priority-level" name="priorityLevel"
                className="input-field"
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value }))}
              >
                <option value="LOW">Low (General Query)</option>
                <option value="MEDIUM">Medium (Requires follow-up)</option>
                <option value="HIGH">High (Urgent schedule issue)</option>
                <option value="URGENT">Urgent (Immediate attention)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="supportcenter-detailed-description" className="form-label">Detailed Description *</label>
            <textarea
              id="supportcenter-detailed-description" name="detailedDescription"
              className="input-field"
              rows={4}
              placeholder="Provide exact details so our academic support team can assist promptly..."
              value={formData.message}
              onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Submit Ticket
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
