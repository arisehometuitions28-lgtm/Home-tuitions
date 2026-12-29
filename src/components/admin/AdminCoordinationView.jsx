import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';
import { Avatar } from '../ui/Avatar';
import {
  Users,
  UserCheck,
  CheckCircle,
  XCircle,
  Clock,
  Phone,
  MessageSquare,
  MapPin,
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  AlertCircle,
  FileText,
  Search,
  Filter
} from 'lucide-react';
import backendApi from '../../services/backendApi';

export const AdminCoordinationView = () => {
  const {
    students = [],
    tuitionRequests = [],
    tutors = [],
    assignTutorToRequest,
    coordinateStudentAndTutor,
    confirmAssignmentAndClearActive,
    updateTutorVerification,
    tutorRespondToAssignment,
    activateTuitionFromRequest,
    cancelTuitionRequest,
    moveToTutorCoordination,
    logActivity
  } = useData();

  const toast = useToast();

  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [selectedTutorDetail, setSelectedTutorDetail] = useState(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [targetTutorToAssign, setTargetTutorToAssign] = useState(null);
  const [coordinationNotes, setCoordinationNotes] = useState('');
  const [tutorSearch, setTutorSearch] = useState('');
  const [coordinationHistory, setCoordinationHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Direct Student <-> Tutor Coordination State
  const [directStudentId, setDirectStudentId] = useState('');
  const [directTutorId, setDirectTutorId] = useState('');
  const [directSchedule, setDirectSchedule] = useState('Mon - Fri, 5:30 PM - 7:00 PM');
  const [directFee, setDirectFee] = useState('5000');
  const [directNotes, setDirectNotes] = useState('');
  const [isCoordinatingDirect, setIsCoordinatingDirect] = useState(false);

  const activeRegisteredStudents = useMemo(() => {
    return (students || []).filter(s => (s?.status || '').toUpperCase() !== 'SUSPENDED');
  }, [students]);

  const activeRegisteredTutors = useMemo(() => {
    return (tutors || []).filter(t => {
      const st = (t?.status || '').toUpperCase();
      const vs = (t?.verificationStatus || '').toUpperCase();
      return st !== 'SUSPENDED' && vs !== 'SUSPENDED' && st !== 'REJECTED' && vs !== 'REJECTED';
    });
  }, [tutors]);

  const selectedDirectStudentId = directStudentId || activeRegisteredStudents[0]?.id || '';
  const selectedDirectTutorId = directTutorId || activeRegisteredTutors[0]?.id || '';

  const handleDirectCoordinate = async (e) => {
    e.preventDefault();
    if (!selectedDirectStudentId || !selectedDirectTutorId) {
      toast.error('Please select both a registered Student and a registered Tutor.');
      return;
    }
    if (!coordinateStudentAndTutor) return;
    setIsCoordinatingDirect(true);
    try {
      const res = await coordinateStudentAndTutor(selectedDirectStudentId, selectedDirectTutorId, {
        schedule: directSchedule,
        monthlyFee: Number(directFee) || 5000,
        notes: directNotes
      });
      if (res?.success) {
        const sObj = activeRegisteredStudents.find(s => s.id === selectedDirectStudentId);
        const tObj = activeRegisteredTutors.find(t => t.id === selectedDirectTutorId);
        toast.success(`Coordinated ${sObj?.studentName || sObj?.name || 'Student'} ↔ ${tObj?.fullName || 'Tutor'} successfully!`);
        setDirectNotes('');
        if (res.request?.id) {
          setSelectedRequestId(res.request.id);
        }
        fetchCoordinationHistory();
      } else {
        toast.error(res?.error || 'Could not coordinate student and tutor.');
      }
    } finally {
      setIsCoordinatingDirect(false);
    }
  };

  const fetchCoordinationHistory = async () => {
    if (!backendApi.getToken()) {
      setLoadingHistory(false);
      return;
    }
    setLoadingHistory(true);
    try {
      const res = await backendApi.getAdminAssignments({ limit: 50 });
      if (res?.success && res?.data?.assignments) {
        setCoordinationHistory(res.data.assignments);
      }
    } catch (err) {
      console.warn('Failed loading coordination history:', err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchCoordinationHistory();
  }, []);

  // Coordination-eligible requests (includes new, accepted, active, and directly coordinated requests)
  const coordinatingRequests = useMemo(() => {
    return tuitionRequests.filter((r) => {
      const st = (r.status || '').toUpperCase();
      return (
        st === 'NEW' ||
        st === 'NEW_REQUEST' ||
        st === 'OPEN' ||
        st === 'UNDER_REVIEW' ||
        st === 'UNDER REVIEW' ||
        st === 'ACCEPTED' ||
        st === 'AWAITING_TUTOR_COORDINATION' ||
        st === 'AWAITING_COORDINATION' ||
        st === 'AWAITING_TUTOR_RESPONSE' ||
        st === 'ASSIGNMENT_CONFIRMED' ||
        st === 'TUITION_ACTIVE' ||
        st === 'ACTIVE' ||
        st === 'MATCHING' ||
        st === 'TUTOR SELECTED'
      );
    });
  }, [tuitionRequests]);

  // Selected active request for coordination
  const activeRequest = useMemo(() => {
    if (selectedRequestId) {
      return tuitionRequests.find((r) => r.id === selectedRequestId);
    }
    return coordinatingRequests[0] || null;
  }, [selectedRequestId, coordinatingRequests, tuitionRequests]);

  // All eligible registered tutors (approved tutors ranked higher, plus pending registered tutors ready to approve & assign)
  const approvedActiveTutors = useMemo(() => {
    return tutors.filter((t) => {
      const isRejectedOrSuspended =
        t.status === 'SUSPENDED' ||
        t.verificationStatus === 'SUSPENDED' ||
        t.status === 'REJECTED' ||
        t.verificationStatus === 'REJECTED';
      return !isRejectedOrSuspended;
    });
  }, [tutors]);

  // Evaluate genuine suitability against active request
  const eligibleTutorsWithMatch = useMemo(() => {
    if (!activeRequest) return [];

    const reqSubject = (activeRequest.subject || '').toLowerCase();
    const reqArea = (activeRequest.areaLocality || '').toLowerCase();
    const reqGrade = (activeRequest.classGrade || '').toLowerCase();

    return approvedActiveTutors
      .map((tutor) => {
        const matchesSubject = (tutor.subjects || []).some((s) =>
          reqSubject.includes(s.toLowerCase()) || s.toLowerCase().includes(reqSubject)
        );
        const matchesArea =
          (tutor.preferredAreas || []).some((a) =>
            reqArea.includes(a.toLowerCase()) || a.toLowerCase().includes(reqArea)
          ) ||
          (tutor.preferredLocalities || []).some((l) =>
            reqArea.includes(l.toLowerCase()) || l.toLowerCase().includes(reqArea)
          ) ||
          (tutor.city && activeRequest.city && tutor.city.toLowerCase() === activeRequest.city.toLowerCase());

        const matchesGrade = (tutor.classesTaught || []).some((c) =>
          reqGrade.includes(c.toLowerCase()) || c.toLowerCase().includes(reqGrade)
        );

        // Calculate genuine qualification match score
        let score = 50;
        if (matchesSubject) score += 30;
        if (matchesArea) score += 15;
        if (matchesGrade) score += 5;

        return {
          ...tutor,
          matchScore: score,
          matchesSubject,
          matchesArea,
          matchesGrade
        };
      })
      .filter((t) => {
        if (!tutorSearch) return true;
        const q = tutorSearch.toLowerCase();
        return (
          t.fullName.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          (t.subjects || []).some((s) => s.toLowerCase().includes(q)) ||
          (t.preferredAreas || []).some((a) => a.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [activeRequest, approvedActiveTutors, tutorSearch]);

  const handleOpenAssignModal = (tutor) => {
    setTargetTutorToAssign(tutor);
    setCoordinationNotes(`Recommended based on verified expertise in ${activeRequest?.subject} and home coverage in ${activeRequest?.areaLocality}.`);
    setIsAssignModalOpen(true);
  };

  const handleConfirmAssignmentDispatch = async () => {
    if (!activeRequest || !targetTutorToAssign) return;

    if (assignTutorToRequest) {
      const res = assignTutorToRequest(activeRequest.id, targetTutorToAssign.id, coordinationNotes);
      if (res && res.error) {
        toast.error(res.error);
        return;
      }
    }

    try {
      const enquiryIdentifier = activeRequest.enquiryId || activeRequest.id;
      const tutorIdentifier = targetTutorToAssign._id || targetTutorToAssign.id;
      await backendApi.assignTutor(enquiryIdentifier, tutorIdentifier, {
        notes: coordinationNotes,
        proposedSchedule: activeRequest.preferredSchedule || activeRequest.preferredDays?.join(', ') || 'Flexible'
      });
    } catch (err) {
      console.warn('Backend tutor assignment dispatch note:', err.message);
    }

    toast.success(`Tuition #${activeRequest.id} directly assigned & activated with ${targetTutorToAssign.fullName}!`);
    setIsAssignModalOpen(false);
    setTargetTutorToAssign(null);
    setCoordinationNotes('');
    fetchCoordinationHistory();
  };

  const handleAdminConfirmDecision = (confirm) => {
    if (!activeRequest) return;
    const tutorId = activeRequest.assignedTutorId || activeRequest.matchedTutorId;
    if (!tutorId) {
      toast.error('No tutor currently assigned to confirm.');
      return;
    }

    if (confirm && confirmAssignmentAndClearActive) {
      confirmAssignmentAndClearActive(activeRequest.id);
    } else if (tutorRespondToAssignment) {
      tutorRespondToAssignment(
        activeRequest.id,
        tutorId,
        confirm ? 'CONFIRM' : 'DECLINE',
        confirm ? 'Assignment manually confirmed by Administrator.' : 'Administrator reset assignment.'
      );
    }
    toast.success(confirm ? 'Assignment confirmed! Active Tuitions updated.' : 'Assignment declined and reset.');
  };

  const handleActivateTuition = () => {
    if (!activeRequest) return;
    if (activateTuitionFromRequest) {
      activateTuitionFromRequest(activeRequest.id);
      toast.success(`Active Tuition Arrangement initiated for #${activeRequest.id}!`);
    }
  };

  const handleReassign = () => {
    if (!activeRequest) return;
    if (moveToTutorCoordination) {
      moveToTutorCoordination(activeRequest.id, 'Reset for re-coordination by administrator.');
      toast.info(`Request #${activeRequest.id} reset for reassignment.`);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>Tutor Coordination Workspace</h1>
          <p className="dashboard-subtitle">
            Central coordination control center: review accepted requirements, manually evaluate verified educators, dispatch assignments, and track confirmations.
          </p>
        </div>
      </div>

      {/* Direct Student <-> Tutor Coordination Card (Always visible for all registered Students & Tutors) */}
      <div className="glass-panel" style={{ padding: '22px', borderRadius: 'var(--radius-lg)', marginBottom: '24px', border: '1px solid rgba(92, 64, 51, 0.25)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} color="var(--primary)" />
              Direct Student ↔ Tutor Coordination
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
              Assign any registered Student ({activeRegisteredStudents.length}) directly to any registered Tutor ({activeRegisteredTutors.length}) — no prior tutor approval or tutor response needed.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px', fontSize: '0.76rem', fontWeight: 700 }}>
            <span className="badge badge-info">{activeRegisteredStudents.length} Students</span>
            <span className="badge badge-success">{activeRegisteredTutors.length} Tutors</span>
          </div>
        </div>

        {activeRegisteredStudents.length === 0 || activeRegisteredTutors.length === 0 ? (
          <div style={{ padding: '16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface-elevated)', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertCircle size={18} color="#f59e0b" />
            <span>
              {activeRegisteredStudents.length === 0 && activeRegisteredTutors.length === 0
                ? 'No registered Students or Tutors found in this browser/database yet. Ensure the user registered while online (or refresh the browser where they registered so offline queue syncs).'
                : activeRegisteredStudents.length === 0
                  ? 'No registered Students found yet. Register or sync a student first.'
                  : 'No registered Tutors found yet. Register or sync a tutor first.'}
            </span>
          </div>
        ) : (
          <form onSubmit={handleDirectCoordinate} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', alignItems: 'end' }}>
            <div>
              <label htmlFor="coord-select-student" className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                1. Select Registered Student
              </label>
              <select
                id="coord-select-student"
                name="directStudentId"
                className="input-field"
                value={selectedDirectStudentId}
                onChange={(e) => setDirectStudentId(e.target.value)}
              >
                {activeRegisteredStudents.map((s) => {
                  const sName = s.studentName || s.name || s.fullName || 'Student';
                  const sClass = s.classGrade || s.academicClass || 'Class';
                  const sPhone = s.phone || s.contactNumber || s.mobileNumber || '';
                  const sArea = s.areaLocality || s.tuitionLocality || s.city || '';
                  return (
                    <option key={s.id} value={s.id}>
                      {sName} ({sClass}{sArea ? ` • ${sArea}` : ''}{sPhone ? ` • ${sPhone}` : ''})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="coord-select-tutor" className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                2. Select Registered Tutor
              </label>
              <select
                id="coord-select-tutor"
                name="directTutorId"
                className="input-field"
                value={selectedDirectTutorId}
                onChange={(e) => setDirectTutorId(e.target.value)}
              >
                {activeRegisteredTutors.map((t) => {
                  const tName = t.fullName || t.name || 'Tutor';
                  const tQual = t.qualification || 'Educator';
                  const tPhone = t.phone || t.contactNumber || t.mobileNumber || '';
                  const tStat = (t.verificationStatus === 'APPROVED' || t.verificationStatus === 'VERIFIED' || t.status === 'APPROVED') ? 'Verified' : 'Pending';
                  return (
                    <option key={t.id} value={t.id}>
                      {tName} ({tQual}{tPhone ? ` • ${tPhone}` : ''}) [{tStat}]
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="coord-schedule" className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                3. Schedule & Fee (₹/mo)
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  id="coord-schedule"
                  name="directSchedule"
                  type="text"
                  className="input-field"
                  value={directSchedule}
                  onChange={(e) => setDirectSchedule(e.target.value)}
                  placeholder="Schedule"
                  style={{ flex: 2 }}
                />
                <input
                  id="coord-fee"
                  name="directFee"
                  type="number"
                  className="input-field"
                  value={directFee}
                  onChange={(e) => setDirectFee(e.target.value)}
                  placeholder="Fee"
                  style={{ flex: 1, minWidth: '80px' }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="coord-notes" className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                4. Coordinator Note (Optional)
              </label>
              <input
                id="coord-notes"
                name="directNotes"
                type="text"
                className="input-field"
                value={directNotes}
                onChange={(e) => setDirectNotes(e.target.value)}
                placeholder="Demo time, landmark, subject focus..."
              />
            </div>

            <div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isCoordinatingDirect}
                style={{ width: '100%', justifyContent: 'center', gap: '6px' }}
              >
                <ArrowRight size={15} />
                {isCoordinatingDirect ? 'Coordinating...' : 'Coordinate Student & Tutor'}
              </button>
            </div>
          </form>
        )}
      </div>

      {coordinatingRequests.length === 0 ? (
        <div className="glass-panel" style={{ padding: '44px 24px', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
          <Users size={40} style={{ opacity: 0.35, color: 'var(--primary)', marginBottom: '10px' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '6px' }}>
            No Separate Requests in Queue Yet
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '520px', margin: '0 auto' }}>
            When you accept student tuition requests from the <strong>Student Requests</strong> queue, they will appear in this workspace for educator matching.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 360px) 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Left Column: Requests in Coordination */}
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>
                Coordination Queue ({coordinatingRequests.length})
              </h3>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Offline Only</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '680px', overflowY: 'auto' }}>
              {coordinatingRequests.map((req) => {
                const isSelected = activeRequest?.id === req.id;
                return (
                  <div
                    key={req.id}
                    onClick={() => setSelectedRequestId(req.id)}
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isSelected ? 'rgba(249, 115, 22, 0.12)' : 'var(--bg-surface-elevated)',
                      border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 800, color: 'var(--primary)' }}>
                        {req.id}
                      </span>
                      <Badge status={req.status} />
                    </div>

                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '2px' }}>
                      {req.studentName}
                    </div>

                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                      {req.subject} • {req.classGrade}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <MapPin size={12} />
                      <span>{req.areaLocality || 'Visakhapatnam'}</span>
                    </div>

                    {req.assignedTutorName && (
                      <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px solid var(--border-subtle)', fontSize: '0.76rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <UserCheck size={12} />
                        <span>Assigned: <strong>{req.assignedTutorName}</strong></span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Selected Request Coordination Detail & Eligible Tutors */}
          {activeRequest && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Active Request Overview Card */}
              <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 800, color: 'var(--primary)' }}>
                        {activeRequest.id}
                      </span>
                      <Badge status={activeRequest.status} />
                    </div>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 2px' }}>
                      {activeRequest.studentName}
                    </h2>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Parent/Guardian: {activeRequest.parentName || 'Direct Request'} • Contact: {activeRequest.phone || '+91 7569202426'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {activeRequest.status === 'ASSIGNMENT_CONFIRMED' && (
                      <button className="btn btn-primary btn-sm" onClick={handleActivateTuition}>
                        <CheckCircle size={14} /> Activate Tuition
                      </button>
                    )}
                    {(activeRequest.status === 'AWAITING_TUTOR_RESPONSE' || activeRequest.assignedTutorId) && (
                      <>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleAdminConfirmDecision(true)}>
                          <CheckCircle size={14} color="#10b981" /> Confirm Assignment
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={handleReassign}>
                          <RotateCcw size={14} /> Reassign
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Details Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', background: 'var(--bg-surface-elevated)', padding: '16px', borderRadius: 'var(--radius-md)', fontSize: '0.84rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Subject & Grade</span>
                    <strong style={{ color: 'var(--text-main)' }}>{activeRequest.subject}</strong> ({activeRequest.classGrade})
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Board & Mode</span>
                    <strong>{activeRequest.board || 'CBSE'}</strong> • <span style={{ color: 'var(--primary)', fontWeight: 700 }}>Offline Home</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Locality / Area</span>
                    <strong>{activeRequest.areaLocality}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Schedule Preference</span>
                    <strong>{activeRequest.preferredDays?.join(', ') || 'Flexible'}</strong> ({activeRequest.preferredTime || 'Evening'})
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Monthly Budget</span>
                    <strong style={{ color: '#10b981' }}>{activeRequest.expectedMonthlyBudget || 'Standard'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.74rem' }}>Assigned Educator</span>
                    <strong>{activeRequest.assignedTutorName || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Pending Selection</span>}</strong>
                  </div>
                </div>

                {/* Coordination Notes or Admin Instructions */}
                {activeRequest.coordinationNotes && (
                  <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(23, 107, 135, 0.1)', border: '1px solid rgba(23, 107, 135, 0.25)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <strong style={{ color: 'var(--primary)' }}>Coordinator Note:</strong> {activeRequest.coordinationNotes}
                  </div>
                )}
              </div>

              {/* Tutor Candidate Selector */}
              <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 4px' }}>
                      Registered Educators ({eligibleTutorsWithMatch.length})
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                      Verified tutors and pending registered tutors ready to approve &amp; assign for home tuition.
                    </p>
                  </div>

                  <div style={{ position: 'relative', width: '240px' }}>
                    <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      id="admincoordinationview-filter-candidates" name="filterCandidates"
                      type="text"
                      className="input-field"
                      placeholder="Filter candidates..."
                      value={tutorSearch}
                      onChange={(e) => setTutorSearch(e.target.value)}
                      style={{ paddingLeft: '32px', height: '34px', fontSize: '0.82rem' }}
                    />
                  </div>
                </div>

                {eligibleTutorsWithMatch.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
                    No verified tutors match the current search. Check the Tutor Approvals tab to review pending registrations.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
                    {eligibleTutorsWithMatch.map((tutor) => {
                      const isCurrentlyAssigned = activeRequest.assignedTutorId === tutor.id || activeRequest.matchedTutorId === tutor.id;

                      return (
                        <div
                          key={tutor.id}
                          className="glass-panel"
                          style={{
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                            borderRadius: 'var(--radius-md)',
                            border: isCurrentlyAssigned ? '2px solid #10b981' : '1px solid var(--border-subtle)',
                            backgroundColor: isCurrentlyAssigned ? 'rgba(16, 185, 129, 0.05)' : 'var(--bg-surface)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', gap: '10px' }}>
                              <Avatar
                                src={tutor.photo}
                                name={tutor.fullName || 'Tutor'}
                                size="md"
                              />
                              <div>
                                <h4 style={{ fontSize: '0.98rem', fontWeight: 800, margin: '0 0 2px' }}>{tutor.fullName}</h4>
                                <div style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 600 }}>{tutor.qualification}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{tutor.university}</div>
                              </div>
                            </div>
                            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: tutor.matchScore >= 80 ? '#10b981' : 'var(--primary)', backgroundColor: 'var(--bg-surface-elevated)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                              {tutor.matchScore}% Match
                            </span>
                          </div>

                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            <div>Subjects: <strong>{(tutor.subjects || []).join(', ')}</strong></div>
                            <div>Areas: <strong>{(tutor.preferredAreas || []).join(', ')}</strong></div>
                            <div>Exp: <strong>{tutor.experienceYears || '3+'} years</strong> • Fee: <strong>₹{tutor.feePerMonth || 6000}/mo</strong></div>
                          </div>

                          {/* Quick Contact & Action Buttons */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <a
                                href={`tel:${tutor.phone || '+917569202426'}`}
                                className="btn btn-secondary btn-sm"
                                title="Call Tutor"
                                style={{ padding: '4px 8px' }}
                              >
                                <Phone size={13} />
                              </a>
                              <a
                                href={`https://wa.me/${(tutor.phone || '917569202426').replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-secondary btn-sm"
                                title="WhatsApp Tutor"
                                style={{ padding: '4px 8px', color: '#10b981' }}
                              >
                                <MessageSquare size={13} />
                              </a>
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => setSelectedTutorDetail(tutor)}
                                style={{ padding: '4px 8px' }}
                              >
                                Dossier
                              </button>
                            </div>

                            {isCurrentlyAssigned ? (
                              <span style={{ fontSize: '0.76rem', color: '#10b981', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '3px' }}>
                                <CheckCircle size={13} /> Assigned
                              </span>
                            ) : (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleOpenAssignModal(tutor)}
                                style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                              >
                                Assign Tutor →
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── REAL POSTGRESQL COORDINATION HISTORY & TIMESTAMPS ── */}
      <div className="glass-panel" style={{ marginTop: '24px', padding: '24px', borderRadius: 'var(--radius-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} color="var(--primary)" />
              Coordination History & Timestamps (PostgreSQL Records)
            </h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
              Complete audit trail of tutor assignments, proposals, coordinator notes, and decision timestamps.
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchCoordinationHistory} disabled={loadingHistory}>
            <RotateCcw size={13} className={loadingHistory ? 'spin' : ''} /> Refresh History
          </button>
        </div>

        {loadingHistory ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading live coordination records...
          </div>
        ) : coordinationHistory.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <FileText size={32} style={{ opacity: 0.35, marginBottom: '8px', color: 'var(--primary)' }} />
            <p style={{ margin: 0 }}>No coordination records or assignments recorded in PostgreSQL yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%' }}>
              <thead>
                <tr>
                  <th>Assignment ID</th>
                  <th>Student & Request</th>
                  <th>Assigned Educator</th>
                  <th>Proposed Schedule / Locality</th>
                  <th>Assigned By</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Last Updated</th>
                </tr>
              </thead>
              <tbody>
                {coordinationHistory.map((item) => {
                  const studentName = item.enquiry?.studentName || item.enquiry?.student?.fullName || 'Student';
                  const tutorName = item.tutor?.fullName || item.tutor?.user?.fullName || 'Tutor';
                  return (
                    <tr key={item.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                        {item.id.slice(0, 8)}...
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{studentName}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          Enquiry #{item.enquiryId ? item.enquiryId.slice(0, 8) : 'N/A'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{tutorName}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {item.tutor?.qualification || 'Verified Educator'}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem' }}>{item.proposedSchedule || 'Flexible'}</div>
                        {item.notes && (
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                            "{item.notes}"
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {item.assignedBy || 'Administrator'}
                      </td>
                      <td>
                        <Badge status={item.status} />
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                      <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {item.updatedAt ? new Date(item.updatedAt).toLocaleString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        }) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Assign Tutor Confirmation Modal */}
      {isAssignModalOpen && targetTutorToAssign && activeRequest && (
        <Modal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          title="Confirm Educator Assignment"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
              You are assigning verified educator <strong>{targetTutorToAssign.fullName}</strong> to home-tuition request <strong>#{activeRequest.id}</strong> ({activeRequest.studentName}).
            </p>

            <div style={{ background: 'var(--bg-surface-elevated)', padding: '14px', borderRadius: 'var(--radius-md)', fontSize: '0.84rem' }}>
              <div><strong>Student:</strong> {activeRequest.studentName}</div>
              <div><strong>Subject & Grade:</strong> {activeRequest.subject} ({activeRequest.classGrade})</div>
              <div><strong>Locality:</strong> {activeRequest.areaLocality} (Offline Home Tuition)</div>
              <div><strong>Educator:</strong> {targetTutorToAssign.fullName} ({targetTutorToAssign.qualification})</div>
            </div>

            <div>
              <label htmlFor="admincoordinationview-internal-coordination-dispatch-n" className="form-label" style={{ fontSize: '0.82rem', marginBottom: '6px' }}>
                Internal Coordination & Dispatch Notes
              </label>
              <textarea
                id="admincoordinationview-internal-coordination-dispatch-n" name="internalCoordinationDispatchN"
                className="input-field"
                rows={3}
                value={coordinationNotes}
                onChange={(e) => setCoordinationNotes(e.target.value)}
                placeholder="Notes for the educator regarding syllabus, timing, or locality landmarks..."
                style={{ resize: 'vertical' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
              <button className="btn btn-secondary" onClick={() => setIsAssignModalOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleConfirmAssignmentDispatch}>
                Dispatch Assignment
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Tutor Dossier Modal */}
      {selectedTutorDetail && (
        <Modal
          isOpen={!!selectedTutorDetail}
          onClose={() => setSelectedTutorDetail(null)}
          title={`Educator Dossier: ${selectedTutorDetail.fullName}`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <img
                src={selectedTutorDetail.photo}
                alt={selectedTutorDetail.fullName}
                style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 2px' }}>{selectedTutorDetail.fullName}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700 }}>{selectedTutorDetail.qualification}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{selectedTutorDetail.university}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
              <div><strong>Teaching Experience:</strong> {selectedTutorDetail.experienceYears} Years</div>
              <div><strong>Rating:</strong> ⭐ {selectedTutorDetail.rating} ({selectedTutorDetail.reviewsCount} reviews)</div>
              <div><strong>Verified Status:</strong> {selectedTutorDetail.verificationStatus}</div>
              <div><strong>Monthly Fee:</strong> ₹{selectedTutorDetail.feePerMonth}/mo</div>
            </div>

            <div>
              <strong style={{ fontSize: '0.85rem' }}>Subjects:</strong>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {(selectedTutorDetail.subjects || []).join(', ')}
              </div>
            </div>

            <div>
              <strong style={{ fontSize: '0.85rem' }}>Preferred Localities (Home Tuition):</strong>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {(selectedTutorDetail.preferredAreas || selectedTutorDetail.preferredLocalities || []).join(', ')}
              </div>
            </div>

            {selectedTutorDetail.shortIntro && (
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                "{selectedTutorDetail.shortIntro}"
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedTutorDetail(null)}>
                Close Dossier
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
