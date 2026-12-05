import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Search,
  MapPin,
  Star,
  ShieldCheck,
  Eye,
  Sparkles,
  Heart,
  Scale,
  Check,
  X
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { Avatar } from '../ui/Avatar';
import { VIZAG_LOCALITIES } from '../../data/vizagData';
import { TutorComparisonModal } from './TutorComparisonModal';
import { calculateDetailedMatch } from '../../services/matchingService';

export const FindTutorView = ({ onRequestTutorDirect, onMessageTutor }) => {
  const { tutors, createTuitionRequest, favoriteTutors = [], toggleFavoriteTutor, areas = [], subjects = [] } = useData();
  const { currentUser } = useAuth();
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [selectedMode, setSelectedMode] = useState('ALL');
  const [selectedArea, setSelectedArea] = useState('ALL');
  const [minRating, setMinRating] = useState(0);
  const [maxBudget, setMaxBudget] = useState(12000);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [selectedTutorDetail, setSelectedTutorDetail] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const subjectsList = useMemo(() => {
    const list = subjects.length > 0 ? subjects.map(s => s.name) : ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English', 'Economics'];
    return ['ALL', ...Array.from(new Set(list))];
  }, [subjects]);

  const areasList = useMemo(() => {
    const list = areas.length > 0 ? areas.map(a => a.name) : VIZAG_LOCALITIES.map(l => l.name);
    return ['ALL', ...Array.from(new Set(list))];
  }, [areas]);

  const studentRequirement = useMemo(() => ({
    subject: selectedSubject !== 'ALL' ? selectedSubject : 'Mathematics',
    classGrade: currentUser?.classGrade || 'Class 10',
    board: currentUser?.board || 'CBSE',
    areaLocality: currentUser?.locality || 'MVP Colony',
    budgetVal: maxBudget || 6000
  }), [selectedSubject, currentUser, maxBudget]);

  const filteredTutors = useMemo(() => {
    return tutors.filter(t => {
      // Strictly enforce: Only APPROVED and VERIFIED tutors appear publicly
      if (t.status !== 'APPROVED' || t.verificationStatus !== 'VERIFIED') return false;

      if (onlyFavorites && !favoriteTutors.includes(t.id)) return false;

      const q = searchQuery.toLowerCase().trim();
      const matchQ = !q ||
        t.fullName.toLowerCase().includes(q) ||
        t.qualification.toLowerCase().includes(q) ||
        t.subjects.some(s => s.toLowerCase().includes(q)) ||
        (t.preferredAreas && t.preferredAreas.some(a => a.toLowerCase().includes(q))) ||
        (t.preferredLocalities && t.preferredLocalities.some(a => a.toLowerCase().includes(q)));

      const matchSubj = selectedSubject === 'ALL' || t.subjects.some(s => s.toLowerCase().includes(selectedSubject.toLowerCase()));
      const matchMode = true; // All verified educators provide Offline Home Tuition
      const matchArea = selectedArea === 'ALL' ||
        (t.preferredAreas && t.preferredAreas.some(a => a.toLowerCase().includes(selectedArea.toLowerCase()))) ||
        (t.preferredLocalities && t.preferredLocalities.some(a => a.toLowerCase().includes(selectedArea.toLowerCase())));
      const matchRating = t.rating >= minRating;
      const matchBudget = (t.feePerMonth || 6000) <= maxBudget;

      return matchQ && matchSubj && matchMode && matchArea && matchRating && matchBudget;
    });
  }, [tutors, searchQuery, selectedSubject, selectedMode, selectedArea, minRating, maxBudget, onlyFavorites, favoriteTutors]);

  const handleToggleCompare = (tutorId) => {
    setCompareList(prev => {
      if (prev.includes(tutorId)) {
        return prev.filter(id => id !== tutorId);
      }
      if (prev.length >= 4) {
        toast.info('You can compare a maximum of 4 educators simultaneously.');
        return prev;
      }
      return [...prev, tutorId];
    });
  };

  const tutorsToCompare = useMemo(() => {
    return tutors.filter(t => compareList.includes(t.id));
  }, [tutors, compareList]);

  const handleRequestThisTutor = (tutor) => {
    if (onRequestTutorDirect) {
      onRequestTutorDirect(tutor);
    } else {
      createTuitionRequest({
        studentId: currentUser?.id || 'STU-NEW',
        studentName: currentUser?.name || 'Registered Student',
        parentName: currentUser?.parentName || 'Parent / Guardian',
        subject: tutor.subjects[0] || 'Mathematics',
        classGrade: currentUser?.classGrade || 'Class 10',
        board: currentUser?.board || 'CBSE',
        expectedMonthlyBudget: `₹${tutor.feePerMonth?.toLocaleString()}/month`,
        budgetVal: tutor.feePerMonth || 6000,
        areaLocality: tutor.preferredAreas[0] || 'Local Area',
        mode: 'Offline Home Tuition',
        matchedTutorId: tutor.id,
        matchedTutorName: tutor.fullName,
        learningObjectives: `Target excellence in ${tutor.subjects[0]} syllabus under mentorship of ${tutor.fullName}.`
      });
      toast.success(`Direct tuition request sent to ${tutor.fullName}! Admin team will confirm timetable.`);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Search size={24} color="var(--primary)" />
            Find Your Ideal Home Tutor
          </h1>
          <p className="dashboard-subtitle">
            Discover verified mentors filtered by subject expertise, academic board, neighborhood locality, and budget.
          </p>
        </div>
      </div>

      {/* Multi-faceted Search & Filter Panel */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '28px' }}>
        {/* Search Bar */}
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            id="findtutorview-search-by-tutor-name-subject-e-g" name="searchByTutorNameSubjectEG"
            type="text"
            className="input-field"
            placeholder="Search by tutor name, subject (e.g. Physics), university, or neighborhood..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '38px', height: '42px', fontSize: '0.9rem' }}
          />
        </div>

        {/* Filter Rows */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          alignItems: 'flex-end'
        }}>
          <div>
            <label htmlFor="findtutorview-subject" className="form-label" style={{ fontSize: '0.78rem' }}>Subject</label>
            <select
              id="findtutorview-subject" name="subject"
              className="input-field"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              style={{ height: '36px', fontSize: '0.82rem' }}
            >
              {subjectsList.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div>
            <div className="form-label" style={{ fontSize: '0.78rem' }}>Delivery Format</div>
            <div
              className="input-field"
              style={{
                height: '36px',
                fontSize: '0.82rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: '#10b981',
                fontWeight: 600,
                background: 'rgba(16, 185, 129, 0.08)'
              }}
            >
              <span>🏠 Offline Home Visit</span>
            </div>
          </div>

          <div>
            <label htmlFor="findtutorview-neighborhood-locality" className="form-label" style={{ fontSize: '0.78rem' }}>Neighborhood Locality</label>
            <select
              id="findtutorview-neighborhood-locality" name="neighborhoodLocality"
              className="input-field"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              style={{ height: '36px', fontSize: '0.82rem' }}
            >
              {areasList.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="findtutorview-minimum-rating" className="form-label" style={{ fontSize: '0.78rem' }}>Minimum Rating</label>
            <select
              id="findtutorview-minimum-rating" name="minimumRating"
              className="input-field"
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              style={{ height: '36px', fontSize: '0.82rem' }}
            >
              <option value={0}>Any Rating</option>
              <option value={4.5}>⭐ 4.5+ Stars</option>
              <option value={4.8}>⭐ 4.8+ Stars (Top Rated)</option>
              <option value={4.9}>⭐ 4.9+ Stars (Elite)</option>
            </select>
          </div>

          <div>
            <label htmlFor="findtutorview-max-budget-maxbudget-tolocalestr" className="form-label" style={{ fontSize: '0.78rem' }}>Max Budget: ₹{maxBudget.toLocaleString()}/mo</label>
            <input
              id="findtutorview-max-budget-maxbudget-tolocalestr" name="maxBudgetMaxbudgetTolocalestr"
              type="range"
              min="4000"
              max="15000"
              step="500"
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
          </div>
        </div>
      </div>

      {/* Results Count & Quick Toggles */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Showing <strong>{filteredTutors.length}</strong> verified tutors matching your preferences
          </div>
          <button
            onClick={() => setOnlyFavorites(prev => !prev)}
            style={{
              background: onlyFavorites ? 'rgba(239, 68, 68, 0.15)' : 'var(--bg-surface-elevated)',
              border: `1px solid ${onlyFavorites ? 'var(--color-error)' : 'var(--border-subtle)'}`,
              color: onlyFavorites ? 'var(--color-error)' : 'var(--text-secondary)',
              borderRadius: 'var(--radius-full)',
              padding: '4px 12px',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Heart size={13} fill={onlyFavorites ? 'currentColor' : 'none'} />
            <span>Saved Mentors ({favoriteTutors.length})</span>
          </button>
        </div>

        {(searchQuery || selectedSubject !== 'ALL' || selectedMode !== 'ALL' || selectedArea !== 'ALL' || minRating > 0 || onlyFavorites) && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedSubject('ALL');
              setSelectedMode('ALL');
              setSelectedArea('ALL');
              setMinRating(0);
              setMaxBudget(12000);
              setOnlyFavorites(false);
            }}
            style={{ fontSize: '0.78rem', color: 'var(--primary)' }}
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Tutor Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '20px'
      }}>
        {filteredTutors.map(tutor => {
          const isFav = favoriteTutors.includes(tutor.id);
          const isComparing = compareList.includes(tutor.id);
          const match = calculateDetailedMatch(studentRequirement, tutor);

          return (
            <div
              key={tutor.id}
              className="glass-panel"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all var(--transition-fast)',
                position: 'relative',
                borderColor: isComparing ? 'var(--primary)' : undefined
              }}
            >
              {/* Header: Photo + Name + Badge */}
              <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', marginBottom: '14px' }}>
                <Avatar
                  src={tutor.photo}
                  name={tutor.fullName}
                  size="lg"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {tutor.fullName}
                    </h3>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: 'rgba(16, 185, 129, 0.12)',
                      border: '1px solid rgba(16, 185, 129, 0.28)',
                      color: '#10b981',
                      fontSize: '0.7rem',
                      fontWeight: 800
                    }}>
                      <ShieldCheck size={12} color="#10b981" />
                      VERIFIED TUTOR
                    </span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                    {tutor.qualification}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {tutor.university} • {tutor.experienceYears} exp
                  </div>
                </div>

                {/* Favorite Heart Button */}
                <button
                  onClick={() => toggleFavoriteTutor(tutor.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: isFav ? 'var(--color-error)' : 'var(--text-muted)',
                    padding: '4px'
                  }}
                  title={isFav ? 'Remove from Saved Mentors' : 'Save Mentor'}
                >
                  <Heart size={18} fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* Match Compatibility & Rating Pill */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'var(--bg-surface-elevated)',
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '12px',
                fontSize: '0.82rem'
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  color: '#10b981'
                }}>
                  🏠 Offline Home Tuition
                </span>
                <span style={{ color: 'var(--text-main)', fontWeight: 800 }}>
                  ₹{tutor.feePerMonth?.toLocaleString()}/mo
                </span>
              </div>

              {/* Rating Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: 'var(--gold-500)', fontWeight: 700, marginBottom: '12px' }}>
                <Star size={13} fill="currentColor" />
                <span>{tutor.rating}</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({tutor.reviewsCount} reviews)</span>
              </div>

              {/* Subjects Tags */}
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                  Teaches:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {tutor.subjects.map(subj => (
                    <span
                      key={subj}
                      style={{
                        fontSize: '0.74rem',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--primary-subtle)',
                        color: 'var(--ocean-400)',
                        fontWeight: 600
                      }}
                    >
                      {subj}
                    </span>
                  ))}
                </div>
              </div>

              {/* Locality & Mode */}
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                  <MapPin size={13} color="var(--primary)" />
                  <span>{tutor.preferredAreas.join(', ')}</span>
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  Mode: <strong>{tutor.mode}</strong>
                </div>
              </div>

              {/* Short Intro Snippet */}
              <p style={{
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.45,
                marginBottom: '16px',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
                "{tutor.shortIntro || tutor.teachingMethodology}"
              </p>

              {/* Compare Toggle Pill */}
              <div style={{ marginBottom: '14px' }}>
                <button
                  type="button"
                  onClick={() => handleToggleCompare(tutor.id)}
                  style={{
                    background: isComparing ? 'var(--primary)' : 'transparent',
                    border: `1px solid ${isComparing ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    color: isComparing ? '#ffffff' : 'var(--text-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '4px 10px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Scale size={12} />
                  <span>{isComparing ? 'Selected to Compare' : '+ Add to Compare'}</span>
                </button>
              </div>

              {/* Card Actions */}
              <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedTutorDetail(tutor)}
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  <Eye size={13} /> View Dossier
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleRequestThisTutor(tutor)}
                  style={{ flex: 1, justifyContent: 'center', gap: '4px' }}
                >
                  <Sparkles size={13} /> Request Tutor
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredTutors.length === 0 && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
          <Search size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>No tutors found matching criteria</h3>
          <p style={{ fontSize: '0.86rem', maxWidth: '420px', margin: '0 auto 20px' }}>
            Try broadening your subject filter, budget range, or locality.
          </p>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setSearchQuery('');
              setSelectedSubject('ALL');
              setSelectedMode('ALL');
              setSelectedArea('ALL');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Tutor Profile Dossier Modal */}
      {selectedTutorDetail && (
        <Modal
          isOpen={!!selectedTutorDetail}
          onClose={() => setSelectedTutorDetail(null)}
          title={`Educator Dossier: ${selectedTutorDetail.fullName}`}
          maxWidth="640px"
        >
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
            <Avatar
              src={selectedTutorDetail.photo}
              name={selectedTutorDetail.fullName}
              size="xl"
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{selectedTutorDetail.fullName}</h3>
                <span className="badge badge-success">Verified Mentor</span>
              </div>
              <div style={{ fontSize: '0.86rem', color: 'var(--primary)', fontWeight: 600 }}>
                {selectedTutorDetail.qualification} ({selectedTutorDetail.university})
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                ⭐ {selectedTutorDetail.rating} Rating • {selectedTutorDetail.completedClasses || 140}+ Sessions Taught
              </div>
            </div>
          </div>

          <div style={{
            background: 'var(--bg-surface-elevated)',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            fontSize: '0.86rem',
            marginBottom: '18px'
          }}>
            <div><strong>Experience:</strong> {selectedTutorDetail.experienceYears}</div>
            <div><strong>Monthly Fee:</strong> ₹{selectedTutorDetail.feePerMonth?.toLocaleString()}/mo</div>
            <div><strong>Delivery Mode:</strong> {selectedTutorDetail.mode}</div>
            <div><strong>Curriculum Boards:</strong> {selectedTutorDetail.boards.join(', ')}</div>
            <div><strong>Areas Served:</strong> {selectedTutorDetail.preferredAreas.join(', ')}</div>
            <div><strong>Classes Taught:</strong> {selectedTutorDetail.classesTaught.join(', ')}</div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>Teaching Methodology</h4>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {selectedTutorDetail.teachingMethodology}
            </p>
          </div>

          {selectedTutorDetail.teachingObjectives && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>Academic Objectives Philosophy</h4>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                {selectedTutorDetail.teachingObjectives}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button className="btn btn-secondary" onClick={() => setSelectedTutorDetail(null)}>Close</button>
            <button
              className="btn btn-primary"
              onClick={() => {
                handleRequestThisTutor(selectedTutorDetail);
                setSelectedTutorDetail(null);
              }}
              style={{ gap: '6px' }}
            >
              <Sparkles size={14} /> Request This Mentor
            </button>
          </div>
        </Modal>
      )}

      {/* Floating Comparison Dock */}
      {compareList.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 90,
          background: 'var(--bg-glass-heavy)',
          backdropFilter: 'blur(16px)',
          border: '1px solid var(--border-highlight)',
          borderRadius: 'var(--radius-full)',
          padding: '10px 22px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Scale size={16} color="var(--primary)" />
            <span>{compareList.length} Mentor{compareList.length > 1 ? 's' : ''} Selected</span>
          </span>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setIsCompareModalOpen(true)}
            style={{ borderRadius: 'var(--radius-full)', padding: '6px 14px' }}
          >
            Compare Now
          </button>
          <button
            onClick={() => setCompareList([])}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Tutor Comparison Modal */}
      {isCompareModalOpen && (
        <TutorComparisonModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          tutors={tutorsToCompare}
          onRemoveTutor={(id) => setCompareList(prev => prev.filter(tId => tId !== id))}
          onRequestTutor={(id) => {
            const t = tutors.find(item => item.id === id);
            if (t) handleRequestThisTutor(t);
          }}
          onMessageTutor={onMessageTutor}
        />
      )}
    </div>
  );
};
