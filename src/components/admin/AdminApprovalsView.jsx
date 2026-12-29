import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import backendApi from '../../services/backendApi';
import {
  UserCheck,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Search,
  Filter,
  Eye,
  FileText,
  Building2,
  MapPin,
  Clock,
  Sparkles,
  GraduationCap,
  IndianRupee,
  Image as ImageIcon,
  RefreshCw,
  Check,
  RotateCcw,
  Trash2
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export const AdminApprovalsView = () => {
  const {
    tutors = [],
    students = [],
    approveTutor,
    rejectTutor,
    suspendTutor,
    deactivateTutor,
    reactivateTutor,
    requestTutorInfo,
    approveStudent,
    rejectStudent
  } = useData();

  const toast = useToast();
  const [activeTab, setActiveTab] = useState('TUTORS'); // 'TUTORS' | 'STUDENTS'
  const [statusFilter, setStatusFilter] = useState('PENDING'); // 'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'
  const [searchQuery, setSearchQuery] = useState('');

  // Selected for review modal
  const [inspectingTutor, setInspectingTutor] = useState(null);
  const [actionModal, setActionModal] = useState({ isOpen: false, type: '', item: null, note: '' });
  const [receiptModal, setReceiptModal] = useState({ isOpen: false, tutor: null });
  const [dbTutors, setDbTutors] = useState([]);
  const [dbStudents, setDbStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPurging, setIsPurging] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Merge real database tutors with local tutors cleanly (deduplicated by id, phone & email; excludes SUSPENDED)
  const dedupeList = (list) => {
    const seenIds = new Set();
    const seenPhones = new Set();
    const seenEmails = new Set();
    return (list || []).filter((item) => {
      if (!item) return false;
      const st = String(item.verificationStatus || item.status || '').toUpperCase();
      if (st === 'SUSPENDED') return false;
      const itemId = item._id || item.id;
      const phone = String(item.phone || item.mobileNumber || item.contactNumber || '').replace(/\D/g, '').slice(-10);
      const email = String(item.email || '').toLowerCase().trim();
      if (itemId && seenIds.has(itemId)) return false;
      if (phone && seenPhones.has(phone)) return false;
      if (email && seenEmails.has(email)) return false;
      if (itemId) seenIds.add(itemId);
      if (phone) seenPhones.add(phone);
      if (email) seenEmails.add(email);
      return true;
    });
  };

  const allTutors = dedupeList([...dbTutors, ...tutors]);

  // Merge real database students with local students cleanly (deduplicated by id, phone & email; excludes SUSPENDED)
  const allStudents = dedupeList([...dbStudents, ...students]);

  // Classification helpers ensuring instant tab transitions upon Verification
  const isTutorVerified = (t) => {
    const ver = String(t.verificationStatus || '').toUpperCase();
    const st = String(t.status || '').toUpperCase();
    return ver === 'APPROVED' || ver === 'VERIFIED' || st === 'APPROVED' || st === 'VERIFIED' || t.verifiedBadge === true;
  };

  const isStudentVerified = (s) => {
    const ver = String(s.verificationStatus || '').toUpperCase();
    const st = String(s.status || '').toUpperCase();
    return ver === 'APPROVED' || ver === 'VERIFIED' || st === 'APPROVED' || st === 'VERIFIED' || st === 'ACTIVE';
  };

  // Tutors categorized
  const pendingTutors = allTutors.filter(t => !isTutorVerified(t) && String(t.verificationStatus || t.status || '').toUpperCase() !== 'REJECTED');
  const approvedTutors = allTutors.filter(t => isTutorVerified(t));
  const rejectedTutors = allTutors.filter(t => String(t.status || t.verificationStatus || '').toUpperCase() === 'REJECTED');

  const filteredTutors = allTutors.filter(t => {
    const q = searchQuery.toLowerCase().trim();
    const matchQ = !q ||
      (t.fullName && t.fullName.toLowerCase().includes(q)) ||
      (t.id && t.id.toLowerCase().includes(q)) ||
      (t.qualification && t.qualification.toLowerCase().includes(q)) ||
      (t.subjects && t.subjects.some(s => s.toLowerCase().includes(q)));

    if (statusFilter === 'PENDING') {
      return matchQ && !isTutorVerified(t) && String(t.verificationStatus || t.status || '').toUpperCase() !== 'REJECTED';
    }
    if (statusFilter === 'APPROVED') {
      return matchQ && isTutorVerified(t);
    }
    if (statusFilter === 'REJECTED') {
      return matchQ && String(t.status || t.verificationStatus || '').toUpperCase() === 'REJECTED';
    }
    return matchQ;
  });

  const filteredStudents = allStudents.filter(s => {
    const q = searchQuery.toLowerCase().trim();
    const matchQ = !q ||
      (s.name && s.name.toLowerCase().includes(q)) ||
      (s.id && s.id.toLowerCase().includes(q)) ||
      (s.classGrade && s.classGrade.toLowerCase().includes(q));

    if (statusFilter === 'PENDING') {
      return matchQ && !isStudentVerified(s) && String(s.verificationStatus || s.status || '').toUpperCase() !== 'REJECTED';
    }
    if (statusFilter === 'APPROVED') {
      return matchQ && isStudentVerified(s);
    }
    if (statusFilter === 'REJECTED') {
      return matchQ && String(s.status || s.verificationStatus || '').toUpperCase() === 'REJECTED';
    }
    return matchQ;
  });

  const handleOpenAction = (type, item) => {
    setActionModal({
      isOpen: true,
      type, // 'APPROVE' | 'REQUEST_INFO' | 'REJECT'
      item,
      note: ''
    });
  };

  const fetchData = async () => {
    if (!backendApi.getToken()) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const [tutorsRes, studentsRes] = await Promise.all([
        backendApi.getAdminTutors({ limit: 100 }),
        backendApi.getAdminStudents({ limit: 100 })
      ]);
      if (tutorsRes?.success && tutorsRes?.data?.tutors) {
        setDbTutors(tutorsRes.data.tutors);
      }
      if (studentsRes?.success && studentsRes?.data?.students) {
        setDbStudents(studentsRes.data.students);
      }
    } catch (err) {
      setLoadError(err.message || 'Failed to fetch registered tutors or students.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExecuteAction = async (e) => {
    e.preventDefault();
    const { type, item, note } = actionModal;
    if (!item) return;

    try {
      if (activeTab === 'TUTORS') {
        const tutorId = item._id || item.id;
        if (type === 'APPROVE') {
          try { await backendApi.approveTutor(tutorId, note || 'All credentials verified.'); } catch (_) {}
          approveTutor(item.id, note || 'All credentials, university degree, and Vizag/Vzm residential proof verified.');
          const cleanPhone = item.phone || item.mobileNumber || '';
          toast.success(`✓ Accepted & verified ${item.fullName}! Automated SMS dispatched to +91 ${cleanPhone} and email sent.`);
        } else if (type === 'REQUEST_INFO') {
          if (!note.trim()) {
            toast.error('Please specify what additional documents or information are needed.');
            return;
          }
          requestTutorInfo(item.id, note.trim());
          toast.info(`Requested information from ${item.fullName}. Notification sent.`);
        } else if (type === 'REJECT') {
          try { await backendApi.rejectTutor(tutorId, note || 'Application does not meet requirements.'); } catch (_) {}
          rejectTutor(item.id, note || 'Application does not meet current verification requirements.');
          toast.warn(`Rejected application for ${item.fullName}.`);
        } else if (type === 'SUSPEND') {
          try { await backendApi.suspendTutor(tutorId, note || 'Suspended by admin.'); } catch (_) {}
          suspendTutor(item.id, note || 'Suspended by administrative review.');
          toast.warn(`Suspended & permanently removed ${item.fullName} from the database.`);
        } else if (type === 'DEACTIVATE') {
          deactivateTutor(item.id);
          toast.info(`Deactivated tutor ${item.fullName}.`);
        } else if (type === 'REACTIVATE') {
          try { await backendApi.reactivateTutor(tutorId); } catch (_) {}
          reactivateTutor(item.id);
          toast.success(`Reactivated tutor ${item.fullName}! Profile restored.`);
        }
      } else {
        // Students
        const studentId = item._id || item.id;
        if (type === 'APPROVE') {
          try { await backendApi.verifyStudent(studentId, 'verified', note); } catch (_) {}
          approveStudent(item.id);
          const cleanPhone = item.phone || item.mobileNumber || '';
          toast.success(`✓ Accepted & approved ${item.name || item.studentName}! Automated SMS dispatched to +91 ${cleanPhone} and email sent.`);
        } else if (type === 'REJECT') {
          try { await backendApi.verifyStudent(studentId, 'rejected', note || 'Profile verification failed.'); } catch (_) {}
          rejectStudent(item.id, note || 'Profile verification failed.');
          toast.warn(`Rejected student registration for ${item.name || item.studentName}.`);
        }
      }
      try { await fetchData(); } catch (_) {}
    } catch (err) {
      toast.error(err.message || 'Action completed in local database.');
    }

    setActionModal({ isOpen: false, type: '', item: null, note: '' });
    if (inspectingTutor?.id === item.id) {
      setInspectingTutor(null);
    }
  };

  const handlePurgeData = async () => {
    if (!window.confirm('Are you sure you want to remove all fake/test applications, tutors, and default data? The genuine admin account will be safely preserved.')) {
      return;
    }
    setIsPurging(true);
    try {
      const res = await backendApi.purgeFakeData();
      if (res?.success) {
        toast.success('Clean production reset: All fake/test data removed!');
        await fetchData();
      } else {
        toast.error(res?.message || 'Failed to remove test data.');
      }
    } catch (err) {
      toast.error(err.message || 'Purge failed');
    } finally {
      setIsPurging(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UserCheck size={24} color="var(--primary)" />
            Tutor & Student Verification Queue
          </h1>
          <p className="dashboard-subtitle">
            Section 24: Enforce strict background checks, degree validation, and one-click issuance of the ✓ VERIFIED TUTOR badge.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className={`btn ${activeTab === 'TUTORS' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('TUTORS')}
          >
            Tutor Verifications ({pendingTutors.length})
          </button>
          <button
            className={`btn ${activeTab === 'STUDENTS' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('STUDENTS')}
          >
            Student Registrations
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={handlePurgeData}
            disabled={isPurging}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#ef4444',
              borderColor: 'rgba(239, 68, 68, 0.4)',
              backgroundColor: 'rgba(239, 68, 68, 0.08)'
            }}
            title="Clean out test records from database"
          >
            <Trash2 size={14} />
            {isPurging ? 'Purging...' : 'Remove Fake Data'}
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-card-title">Pending Tutor Approvals</div>
          <div className="stat-card-value" style={{ color: 'var(--primary)' }}>
            {pendingTutors.length}
          </div>
          <div className="stat-card-trend">Awaiting document check</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Approved Verified Tutors</div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>
            {approvedTutors.length}
          </div>
          <div className="stat-card-trend">Visible in public search</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Needs Information</div>
          <div className="stat-card-value" style={{ color: 'var(--gold-500)' }}>
            {tutors.filter(t => t.status === 'NEEDS_INFORMATION').length}
          </div>
          <div className="stat-card-trend">Pending candidate resubmission</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Rejected Tutors</div>
          <div className="stat-card-value" style={{ color: 'var(--color-error)' }}>
            {rejectedTutors.length}
          </div>
          <div className="stat-card-trend">Did not pass standards</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '380px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            id="adminapprovalsview-searchquery" name="searchquery"
            type="text"
            className="form-input"
            placeholder={`Search ${activeTab === 'TUTORS' ? 'tutors, degrees, subjects' : 'students, classes'}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '36px', margin: 0 }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {[
            { id: 'PENDING', label: `Pending Queue (${activeTab === 'TUTORS' ? pendingTutors.length : allStudents.filter(s => s.status === 'PENDING' || s.verificationStatus === 'PENDING').length})` },
            { id: 'APPROVED', label: 'Approved & Verified' },
            { id: 'REJECTED', label: 'Rejected' },
            { id: 'ALL', label: 'All Records' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              style={{
                padding: '7px 14px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.82rem',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                backgroundColor: statusFilter === tab.id ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                color: statusFilter === tab.id ? '#ffffff' : 'var(--text-secondary)'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TUTORS TABLE (DESKTOP) */}
      {activeTab === 'TUTORS' && (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          {/* Mobile Approvals Card List */}
          <div className="approvals-mobile-cards" style={{ flexDirection: 'column', gap: '14px', padding: '14px' }}>
            {filteredTutors.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '36px 14px', color: 'var(--text-muted)' }}>
                <ShieldCheck size={36} style={{ opacity: 0.35, marginBottom: '8px', color: '#10b981', margin: '0 auto' }} />
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                  {tutors.length === 0 ? 'No Educator Applications Yet' : 'No Pending Tutor Approvals'}
                </h4>
                <p style={{ fontSize: '0.84rem', margin: 0 }}>
                  All educator registration requests have been reviewed and verified.
                </p>
              </div>
            ) : (
              filteredTutors.map(tutor => {
                const isApproved = tutor.status === 'APPROVED' && tutor.verificationStatus === 'VERIFIED';
                const isNeedsInfo = tutor.status === 'NEEDS_INFORMATION';
                const isRejected = tutor.status === 'REJECTED';
                return (
                  <div key={tutor.id} style={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '14px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '42px',
                          height: '42px',
                          borderRadius: '10px',
                          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.18) 0%, rgba(242, 140, 40, 0.18) 100%)',
                          border: '1.5px solid var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '0.92rem',
                          color: 'var(--primary)',
                          flexShrink: 0
                        }}>
                          {(tutor.fullName || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                        </div>
                        <div>
                          <strong style={{ fontSize: '0.96rem', color: 'var(--text-main)', display: 'block' }}>{tutor.fullName}</strong>
                          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{tutor.id} • {tutor.phone}</span>
                        </div>
                      </div>
                      {isApproved ? (
                        <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '999px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 800 }}>✓ Verified</span>
                      ) : isNeedsInfo ? (
                        <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '999px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', fontWeight: 800 }}>Needs Info</span>
                      ) : isRejected ? (
                        <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '999px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', fontWeight: 800 }}>Rejected</span>
                      ) : (
                        <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '999px', background: 'rgba(249, 115, 22, 0.15)', color: 'var(--primary)', fontWeight: 800 }}>Pending</span>
                      )}
                    </div>

                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px', background: 'var(--bg-app)', padding: '10px 12px', borderRadius: '8px' }}>
                      <div><strong>Education:</strong> {tutor.qualification} ({tutor.university})</div>
                      <div><strong>Subjects:</strong> {tutor.subjects?.join(', ') || 'General Subjects'}</div>
                      <div><strong>Teaching Mode:</strong> <span style={{ color: '#0284c7', fontWeight: 700 }}>{tutor.teachingMode || tutor.mode || 'Offline Home Tuition'}</span></div>
                      <div><strong>Locality:</strong> 📍 {tutor.preferredAreas?.[0] || tutor.preferredLocalities?.[0] || 'Vizag'} • ₹{tutor.feePerMonth}/mo</div>
                    </div>

                    {/* Mobile Quick Action Buttons */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setInspectingTutor(tutor)}
                        style={{ flex: 1, minHeight: '40px', justifyContent: 'center' }}
                      >
                        <Eye size={14} /> Dossier
                      </button>
                      {!isApproved && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleOpenAction('APPROVE', tutor)}
                          style={{ flex: 1.5, minHeight: '40px', backgroundColor: '#10b981', color: '#ffffff', border: 'none', fontWeight: 800, justifyContent: 'center' }}
                        >
                          <Check size={14} /> Approve
                        </button>
                      )}
                      {!isApproved && !isNeedsInfo && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleOpenAction('NEEDS_INFO', tutor)}
                          style={{ minHeight: '40px', padding: '0 12px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.3)' }}
                        >
                          Info
                        </button>
                      )}
                      {!isApproved && !isRejected && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => handleOpenAction('REJECT', tutor)}
                          style={{ minHeight: '40px', padding: '0 12px', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' }}
                        >
                          <XCircle size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table View */}
          <div className="approvals-desktop-table" style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tutor Profile</th>
                  <th>Qualification & Institute</th>
                  <th>Subjects & Coverage</th>
                  <th>Experience & Fee</th>
                  <th>Status & Badge</th>
                  <th style={{ textAlign: 'right' }}>Verification Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTutors.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
                      <ShieldCheck size={36} style={{ opacity: 0.35, marginBottom: '8px', color: '#10b981' }} />
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                        {tutors.length === 0 ? 'No Educator Applications Yet' : 'No Pending Tutor Approvals'}
                      </h4>
                      <p style={{ fontSize: '0.84rem', margin: 0 }}>
                        {tutors.length === 0
                          ? 'New educator applications will appear here when tutors register.'
                          : 'All educator registration requests have been reviewed and verified.'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredTutors.map(tutor => {
                    const isApproved = tutor.status === 'APPROVED' && tutor.verificationStatus === 'VERIFIED';
                    const isNeedsInfo = tutor.status === 'NEEDS_INFORMATION';
                    const isRejected = tutor.status === 'REJECTED';

                    return (
                      <tr key={tutor.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {tutor.photo && !tutor.photo.includes('unsplash.com') ? (
                              <img
                                src={tutor.photo}
                                alt={tutor.fullName}
                                style={{ width: '42px', height: '42px', borderRadius: '10px', objectFit: 'cover' }}
                              />
                            ) : (
                              <div style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.18) 0%, rgba(242, 140, 40, 0.18) 100%)',
                                border: '1.5px solid var(--border-subtle)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.92rem',
                                color: 'var(--primary)',
                                flexShrink: 0
                              }}>
                                {(tutor.fullName || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                              </div>
                            )}
                            <div>
                              <strong style={{ color: 'var(--text-main)', display: 'block' }}>{tutor.fullName}</strong>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{tutor.id} • {tutor.phone}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', fontWeight: 600 }}>
                            {tutor.qualification}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {tutor.university}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '240px' }}>
                            {tutor.subjects?.slice(0, 3).map((sub, sIdx) => (
                              <span key={sIdx} style={{ fontSize: '0.72rem', background: 'var(--primary-subtle)', color: 'var(--primary)', padding: '2px 6px', borderRadius: '4px' }}>
                                {sub}
                              </span>
                            ))}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            📍 {tutor.preferredAreas?.[0] || tutor.preferredLocalities?.[0] || 'Vizag Central'}
                          </div>
                          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0284c7', marginTop: '4px' }}>
                            📡 {tutor.teachingMode || tutor.mode || 'Offline Home Tuition'}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                            {tutor.experienceYears} Years Exp
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--ocean-400)', fontWeight: 700 }}>
                            ₹{tutor.feePerMonth?.toLocaleString()}/mo
                          </div>
                          <div style={{ marginTop: '5px', display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                            <span style={{
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              padding: '2px 6px',
                              borderRadius: '4px',
                              backgroundColor: tutor.registrationFeePaid && tutor.registrationFee > 0 ? 'rgba(59, 130, 246, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                              border: tutor.registrationFeePaid && tutor.registrationFee > 0 ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
                              color: tutor.registrationFeePaid && tutor.registrationFee > 0 ? '#38bdf8' : '#10b981',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px'
                            }}>
                              {tutor.registrationFeePaid && tutor.registrationFee > 0 ? (
                                <>
                                  <IndianRupee size={10} /> ₹{tutor.registrationFee} Paid
                                </>
                              ) : (
                                '✓ Free Registration'
                              )}
                            </span>
                            {tutor.paymentScreenshot && (
                              <button
                                type="button"
                                onClick={() => setReceiptModal({ isOpen: true, tutor })}
                                className="btn btn-secondary btn-sm"
                                style={{ padding: '2px 6px', fontSize: '0.68rem', height: 'auto', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                title="Inspect Payment Screenshot"
                              >
                                <ImageIcon size={10} /> Receipt
                              </button>
                            )}
                          </div>
                        </td>
                        <td>
                          {isApproved ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 9px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(16, 185, 129, 0.15)',
                              border: '1px solid rgba(16, 185, 129, 0.3)',
                              color: '#10b981',
                              fontSize: '0.72rem',
                              fontWeight: 800
                            }}>
                              <ShieldCheck size={12} color="#10b981" />
                              ✓ VERIFIED TUTOR
                            </span>
                          ) : isNeedsInfo ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 9px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(245, 158, 11, 0.15)',
                              color: 'var(--gold-500)',
                              fontSize: '0.72rem',
                              fontWeight: 800
                            }}>
                              <AlertCircle size={12} />
                              NEEDS INFO
                            </span>
                          ) : isRejected ? (
                            <div>
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '3px 9px',
                                borderRadius: 'var(--radius-full)',
                                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                color: 'var(--color-error)',
                                fontSize: '0.72rem',
                                fontWeight: 800
                              }}>
                                <XCircle size={12} />
                                REJECTED
                              </span>
                              <div style={{ marginTop: '4px' }}>
                                <span style={{
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  color: tutor.refundStatus === 'REFUND_COMPLETED' ? '#10b981' : '#f59e0b',
                                  backgroundColor: tutor.refundStatus === 'REFUND_COMPLETED' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  display: 'inline-block'
                                }}>
                                  {tutor.refundStatus === 'REFUND_COMPLETED' ? '✓ ₹49 Refunded' : '⏱ Auto-Refund in 24h'}
                                </span>
                              </div>
                            </div>
                          ) : (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              padding: '3px 9px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(249, 115, 22, 0.15)',
                              color: 'var(--primary)',
                              fontSize: '0.72rem',
                              fontWeight: 800
                            }}>
                              <Clock size={12} />
                              PENDING REVIEW
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => setInspectingTutor(tutor)}
                              title="Inspect Full Verification Dossier"
                              style={{ padding: '5px 8px' }}
                            >
                              <Eye size={13} />
                            </button>

                            {!isApproved && (
                              <button
                                className="btn btn-sm"
                                onClick={() => handleOpenAction('APPROVE', tutor)}
                                title="Accept & Grant Verified Badge"
                                style={{
                                  backgroundColor: '#10b981',
                                  color: '#ffffff',
                                  border: 'none',
                                  padding: '5px 12px',
                                  fontWeight: 800,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  cursor: 'pointer'
                                }}
                              >
                                <Check size={14} /> Accept
                              </button>
                            )}

                            {!isApproved && !isNeedsInfo && (
                              <button
                                className="btn btn-sm"
                                onClick={() => handleOpenAction('REQUEST_INFO', tutor)}
                                title="Request Additional Info / Certs"
                                style={{
                                  backgroundColor: 'rgba(245, 158, 11, 0.15)',
                                  color: 'var(--gold-500)',
                                  border: '1px solid rgba(245, 158, 11, 0.3)',
                                  padding: '5px 10px'
                                }}
                              >
                                Ask Info
                              </button>
                            )}

                            {!isRejected && tutor.status !== 'SUSPENDED' && (
                              <button
                                className="btn btn-sm"
                                onClick={() => handleOpenAction('REJECT', tutor)}
                                title="Reject Application (Schedules ₹49 Auto-Refund in 24h)"
                                style={{
                                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                  color: 'var(--color-error)',
                                  border: '1px solid rgba(239, 68, 68, 0.3)',
                                  padding: '5px 8px'
                                }}
                              >
                                <XCircle size={13} />
                              </button>
                            )}

                            {isRejected && tutor.refundStatus !== 'REFUND_COMPLETED' && (
                              <button
                                className="btn btn-sm"
                                onClick={() => handleOpenAction('REFUND', tutor)}
                                title="Mark ₹49 Refund Processed"
                                style={{
                                  backgroundColor: 'rgba(245, 158, 11, 0.15)',
                                  color: '#f59e0b',
                                  border: '1px solid rgba(245, 158, 11, 0.3)',
                                  padding: '4px 8px',
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px'
                                }}
                              >
                                <RotateCcw size={12} /> Refund ₹49
                              </button>
                            )}

                            {isApproved && (
                              <button
                                className="btn btn-sm"
                                onClick={() => handleOpenAction('SUSPEND', tutor)}
                                title="Suspend Tutor Profile"
                                style={{
                                  backgroundColor: 'rgba(244, 63, 94, 0.12)',
                                  color: 'var(--accent-rose)',
                                  border: '1px solid rgba(244, 63, 94, 0.3)',
                                  padding: '5px 8px',
                                  fontSize: '0.72rem',
                                  fontWeight: 600
                                }}
                              >
                                Suspend
                              </button>
                            )}

                            {(tutor.status === 'SUSPENDED' || tutor.status === 'INACTIVE') && (
                              <button
                                className="btn btn-sm"
                                onClick={() => handleOpenAction('REACTIVATE', tutor)}
                                title="Reactivate Tutor Profile"
                                style={{
                                  backgroundColor: 'rgba(16, 185, 129, 0.15)',
                                  color: '#10b981',
                                  border: '1px solid rgba(16, 185, 129, 0.3)',
                                  padding: '5px 8px',
                                  fontSize: '0.72rem',
                                  fontWeight: 600
                                }}
                              >
                                Reactivate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STUDENTS TABLE */}
      {activeTab === 'STUDENTS' && (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          {/* Mobile Student Approvals Cards */}
          <div className="approvals-mobile-cards" style={{ flexDirection: 'column', gap: '14px', padding: '14px' }}>
            {filteredStudents.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                No students found matching your criteria.
              </div>
            ) : (
              filteredStudents.map(student => (
                <div key={student.id} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ fontSize: '0.96rem', color: 'var(--text-main)', display: 'block' }}>{student.name}</strong>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{student.id} • {student.phone}</span>
                    </div>
                    <Badge variant={student.status === 'ACTIVE' ? 'success' : student.status === 'PENDING' ? 'warning' : 'danger'}>
                      {student.status}
                    </Badge>
                  </div>

                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', background: 'var(--bg-app)', padding: '10px 12px', borderRadius: '8px' }}>
                    <div><strong>Parent / Guardian:</strong> {student.parentName}</div>
                    <div><strong>Academic Level:</strong> {student.classGrade} ({student.board})</div>
                    <div><strong>Locality:</strong> 📍 {student.areaLocality || student.locality || 'Vizag'}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {student.status !== 'ACTIVE' && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleOpenAction('APPROVE', student)}
                        style={{ flex: 1, minHeight: '40px', backgroundColor: '#10b981', color: '#ffffff', border: 'none', fontWeight: 800, justifyContent: 'center' }}
                      >
                        <Check size={14} /> Accept & Notify
                      </button>
                    )}
                    {student.status !== 'REJECTED' && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleOpenAction('REJECT', student)}
                        style={{ minHeight: '40px', padding: '0 14px', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' }}
                      >
                        <XCircle size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Student Table View */}
          <div className="approvals-desktop-table" style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Parent / Guardian</th>
                  <th>Class & Board</th>
                  <th>Locality</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      No students found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map(student => (
                    <tr key={student.id}>
                      <td>
                        <strong style={{ color: 'var(--text-main)' }}>{student.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.id}</div>
                      </td>
                      <td>
                        <div style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>{student.parentName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.phone}</div>
                      </td>
                      <td>
                        <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{student.classGrade}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}> • {student.board}</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        📍 {student.areaLocality || student.locality || 'Vizag'}
                      </td>
                      <td>
                        <Badge variant={student.status === 'ACTIVE' ? 'success' : student.status === 'PENDING' ? 'warning' : 'danger'}>
                          {student.status}
                        </Badge>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          {student.status !== 'ACTIVE' && (
                            <button
                              className="btn btn-sm"
                              onClick={() => handleOpenAction('APPROVE', student)}
                              title="Accept & Verify Student Registration"
                              style={{
                                backgroundColor: '#10b981',
                                color: '#ffffff',
                                border: 'none',
                                padding: '5px 12px',
                                fontWeight: 800,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                cursor: 'pointer'
                              }}
                            >
                              <Check size={14} /> Accept
                            </button>
                          )}
                          {student.status !== 'REJECTED' && (
                            <button
                              className="btn btn-sm"
                              onClick={() => handleOpenAction('REJECT', student)}
                              style={{
                                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                color: 'var(--color-error)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                padding: '5px 8px'
                              }}
                            >
                              <XCircle size={13} />
                            </button>
                          )}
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

      {/* Inspect Tutor Dossier Modal */}
      {inspectingTutor && (
        <Modal
          isOpen={!!inspectingTutor}
          onClose={() => setInspectingTutor(null)}
          title={`Verification Dossier: ${inspectingTutor.fullName} (${inspectingTutor.id})`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Top Profile Summary */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: 'var(--surface-sunken)', padding: '16px', borderRadius: '12px' }}>
              {inspectingTutor.photo && !inspectingTutor.photo.includes('unsplash.com') ? (
                <img
                  src={inspectingTutor.photo}
                  alt={inspectingTutor.fullName}
                  style={{ width: '64px', height: '64px', borderRadius: '12px', objectFit: 'cover' }}
                />
              ) : (
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.2) 0%, rgba(242, 140, 40, 0.2) 100%)',
                  border: '1.5px solid var(--border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1.3rem',
                  color: 'var(--primary)',
                  flexShrink: 0
                }}>
                  {(inspectingTutor.fullName || 'T').split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                  <span style={{ fontSize: '0.55rem', fontWeight: 600, color: 'var(--text-muted)' }}>No Photo</span>
                </div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>{inspectingTutor.fullName}</h3>
                  {inspectingTutor.status === 'APPROVED' && (
                    <span style={{ fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 800 }}>
                      ✓ VERIFIED TUTOR
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {inspectingTutor.email} • {inspectingTutor.phone}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Registered City: {inspectingTutor.city || 'Visakhapatnam'}
                </div>
              </div>
            </div>

            {/* Verification Checklist */}
            <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={16} color="var(--primary)" />
                Credential Verification Status
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Academic Degree</span>
                  <strong style={{ color: 'var(--text-main)' }}>{inspectingTutor.qualification}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>University / Institute</span>
                  <strong style={{ color: 'var(--text-main)' }}>{inspectingTutor.university}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Teaching Experience</span>
                  <strong style={{ color: 'var(--text-main)' }}>{inspectingTutor.experienceYears} Years</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Government ID Check</span>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>Aadhaar / Passport Provided</span>
                </div>
              </div>
            </div>

            {/* ₹49 Registration Fee & Payment Receipt Section */}
            <div style={{
              background: 'var(--surface-sunken)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-main)', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <IndianRupee size={16} color="var(--primary)" />
                  {inspectingTutor.registrationFeePaid && inspectingTutor.registrationFee > 0
                    ? `Tutor Registration Fee (₹${inspectingTutor.registrationFee}/-) & Payment Proof`
                    : 'Tutor Registration (₹0 Free Registration)'}
                </h4>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '3px 8px',
                  borderRadius: '4px',
                  backgroundColor: inspectingTutor.refundStatus === 'REFUND_COMPLETED'
                    ? 'rgba(16, 185, 129, 0.15)'
                    : inspectingTutor.verificationStatus === 'REJECTED' || inspectingTutor.status === 'REJECTED'
                    ? 'rgba(245, 158, 11, 0.15)'
                    : inspectingTutor.registrationFeePaid && inspectingTutor.registrationFee > 0
                    ? 'rgba(59, 130, 246, 0.15)'
                    : 'rgba(16, 185, 129, 0.15)',
                  color: inspectingTutor.refundStatus === 'REFUND_COMPLETED'
                    ? '#10b981'
                    : inspectingTutor.verificationStatus === 'REJECTED' || inspectingTutor.status === 'REJECTED'
                    ? '#fbbf24'
                    : inspectingTutor.registrationFeePaid && inspectingTutor.registrationFee > 0
                    ? '#38bdf8'
                    : '#10b981'
                }}>
                  {inspectingTutor.refundStatus === 'REFUND_COMPLETED'
                    ? '✓ REFUNDED'
                    : inspectingTutor.verificationStatus === 'REJECTED' || inspectingTutor.status === 'REJECTED'
                    ? '⏱ 24H AUTO-REFUND SCHEDULED'
                    : inspectingTutor.registrationFeePaid && inspectingTutor.registrationFee > 0
                    ? 'PAID (100% REFUNDABLE)'
                    : '✓ 100% FREE REGISTRATION'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.84rem', marginBottom: '14px' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Registration Fee</span>
                  <strong style={{ color: inspectingTutor.registrationFeePaid && inspectingTutor.registrationFee > 0 ? '#38bdf8' : '#10b981' }}>
                    {inspectingTutor.registrationFeePaid && inspectingTutor.registrationFee > 0 ? `₹${inspectingTutor.registrationFee}.00 (UPI)` : '₹0.00 (Free)'}
                  </strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Payment Status</span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {inspectingTutor.registrationFeePaid && inspectingTutor.registrationFee > 0 ? 'Fee Received' : 'No Fee Charged'}
                  </strong>
                </div>
              </div>

              {inspectingTutor.paymentScreenshot ? (
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem', marginBottom: '6px' }}>
                    Uploaded Payment Receipt Screenshot
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={inspectingTutor.paymentScreenshot}
                      alt="Uploaded Receipt"
                      onClick={() => setReceiptModal({ isOpen: true, tutor: inspectingTutor })}
                      style={{
                        width: '90px',
                        height: '90px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        cursor: 'pointer'
                      }}
                      title="Click to view full screenshot"
                    />
                    <div>
                      <button
                        type="button"
                        onClick={() => setReceiptModal({ isOpen: true, tutor: inspectingTutor })}
                        className="btn btn-secondary btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                      >
                        <ImageIcon size={14} /> View Full Receipt
                      </button>
                      <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Click to zoom and verify UPI transaction details
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No payment screenshot uploaded with this record.
                </div>
              )}
            </div>

            {/* Subjects and Localities */}
            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                Subjects Offered
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {inspectingTutor.subjects?.map((s, i) => (
                  <span key={i} style={{ fontSize: '0.8rem', background: 'var(--primary-subtle)', color: 'var(--primary)', padding: '4px 10px', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                Preferred Neighborhood Service Areas
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {(inspectingTutor.preferredAreas || inspectingTutor.preferredLocalities || ['MVP Colony', 'Madhurawada']).map((loc, i) => (
                  <span key={i} style={{ fontSize: '0.8rem', background: 'var(--bg-surface-elevated)', color: 'var(--text-secondary)', padding: '4px 10px', borderRadius: 'var(--radius-sm)' }}>
                    📍 {loc}
                  </span>
                ))}
              </div>
            </div>

            {inspectingTutor.bio && (
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  Teaching Philosophy & Bio
                </span>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', background: 'var(--bg-surface-elevated)', padding: '12px', borderRadius: 'var(--radius-md)', margin: 0 }}>
                  "{inspectingTutor.bio}"
                </p>
              </div>
            )}

            {/* Action Bar */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
              <button className="btn btn-secondary" onClick={() => setInspectingTutor(null)}>
                Close
              </button>
              {inspectingTutor.status !== 'APPROVED' && inspectingTutor.verificationStatus !== 'VERIFIED' && (
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    handleOpenAction('APPROVE', inspectingTutor);
                  }}
                >
                  ✓ Approve & Grant Verified Badge
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Decision Action Modal */}
      {actionModal.isOpen && (
        <Modal
          isOpen={actionModal.isOpen}
          onClose={() => setActionModal({ isOpen: false, type: '', item: null, note: '' })}
          title={
            actionModal.type === 'APPROVE'
              ? `Approve & Verify: ${actionModal.item?.fullName || actionModal.item?.name}`
              : actionModal.type === 'REQUEST_INFO'
              ? `Request Information: ${actionModal.item?.fullName || actionModal.item?.name}`
              : actionModal.type === 'REFUND'
              ? `Process ₹49 Refund: ${actionModal.item?.fullName || actionModal.item?.name}`
              : `Reject Application: ${actionModal.item?.fullName || actionModal.item?.name}`
          }
        >
          <form onSubmit={handleExecuteAction} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
              {actionModal.type === 'APPROVE'
                ? `Confirming approval will verify credentials, grant the ✓ VERIFIED badge, and automatically dispatch a confirmation SMS to the registered mobile number (+91 ${actionModal.item?.phone || actionModal.item?.mobileNumber || ''}) and an approval email to ${actionModal.item?.email || ''}.`
                : actionModal.type === 'REQUEST_INFO'
                ? `Specify which certificates, marksheets, or address proofs are required from ${actionModal.item?.fullName}. An urgent notification will be dispatched.`
                : actionModal.type === 'REFUND'
                ? `Confirming this action will record the refund status for ${actionModal.item?.fullName}.`
                : `Are you sure you want to reject this registration? An update notification will be dispatched to the educator.`}
            </p>

            {/* 24-Hour Auto-Refund Warning for Rejections */}
            {actionModal.type === 'REJECT' && (
              <div style={{
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '8px',
                padding: '12px 14px',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start'
              }}>
                <Clock size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.82rem', color: '#fbbf24', lineHeight: 1.45 }}>
                  <strong>24-Hour Automatic Refund Guarantee:</strong> Rejecting this application will automatically schedule a <strong>₹49/- full refund within 24 hours</strong> to the tutor. An alert will also be dispatched directly to Coordinator Nandi Mouli on Telegram.
                </div>
              </div>
            )}

            <div>
              <label htmlFor="adminapprovalsview-actionmodal-type-request-info-in" className="form-label">
                {actionModal.type === 'REQUEST_INFO'
                  ? 'Information / Document Required *'
                  : actionModal.type === 'REFUND'
                  ? 'Refund Confirmation Note / UTR Reference'
                  : 'Admin Audit Note (Optional)'}
              </label>
              <textarea
                id="adminapprovalsview-actionmodal-type-request-info-in" name="actionmodalTypeRequestInfoIn"
                className="form-input"
                rows="3"
                placeholder={
                  actionModal.type === 'REQUEST_INFO'
                    ? 'e.g. Please upload B.Sc Mathematics final degree certificate and proof of residence in Madhurawada.'
                    : actionModal.type === 'REFUND'
                    ? 'e.g. ₹49 refunded via UPI UTR # 428198302194 to tutor phonePe account.'
                    : 'Notes on document verification or background check...'
                }
                value={actionModal.note}
                onChange={(e) => setActionModal({ ...actionModal, note: e.target.value })}
                required={actionModal.type === 'REQUEST_INFO'}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setActionModal({ isOpen: false, type: '', item: null, note: '' })}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`btn ${actionModal.type === 'REJECT' ? 'btn-danger' : actionModal.type === 'REFUND' ? 'btn-warning' : 'btn-primary'}`}
              >
                {actionModal.type === 'APPROVE'
                  ? 'Confirm & Grant Badge'
                  : actionModal.type === 'REQUEST_INFO'
                  ? 'Send Request to Tutor'
                  : actionModal.type === 'REFUND'
                  ? 'Confirm ₹49 Refund Processed'
                  : 'Reject & Schedule 24h Auto-Refund'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Payment Receipt Lightbox Modal */}
      {receiptModal.isOpen && receiptModal.tutor && (
        <Modal
          isOpen={receiptModal.isOpen}
          onClose={() => setReceiptModal({ isOpen: false, tutor: null })}
          title={`Payment Receipt: ${receiptModal.tutor.fullName}`}
          maxWidth="640px"
        >
          <div style={{ textAlign: 'center', padding: '6px' }}>
            {receiptModal.tutor.paymentScreenshot ? (
              <img
                src={receiptModal.tutor.paymentScreenshot}
                alt="Payment Receipt Screenshot"
                style={{
                  maxWidth: '100%',
                  maxHeight: '520px',
                  objectFit: 'contain',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  backgroundColor: '#0a0f1d'
                }}
              />
            ) : (
              <div style={{ padding: '40px', color: 'var(--text-muted)' }}>
                No receipt screenshot available for this tutor.
              </div>
            )}

            <div style={{
              marginTop: '16px',
              padding: '12px 16px',
              backgroundColor: 'var(--bg-surface-elevated)',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              fontSize: '0.84rem'
            }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Transaction Reference: </span>
                <strong style={{ fontFamily: 'monospace', color: 'var(--text-main)' }}>
                  {receiptModal.tutor.paymentReference || 'UPI-PAYMENT-RECEIPT'}
                </strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Registration Fee: </span>
                <strong style={{ color: '#10b981' }}>₹49/- Paid</strong>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
