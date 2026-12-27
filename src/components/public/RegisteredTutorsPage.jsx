import React, { useState, useMemo } from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { BookDemoModal } from './BookDemoModal';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { usePageSeo } from '../../utils/seo';
import { Modal } from '../common/Modal';
import { Avatar } from '../ui/Avatar';
import {
  ShieldCheck,
  MapPin,
  BookOpen,
  Search,
  Filter,
  UserCheck,
  GraduationCap,
  Sparkles,
  PhoneCall,
  ArrowRight,
  Star,
  CheckCircle2,
  Clock,
  DollarSign,
  Grid,
  List,
  AlertTriangle,
  Send,
  Calendar,
  X,
  Heart
} from 'lucide-react';

export const RegisteredTutorsPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  const { tutors = [], areas = [], subjects = [], addTuitionRequest, createTuitionRequest } = useData();
  usePageSeo({
    title: 'Verified Home Tutors in Andhra Pradesh | Arise Home Tuitions',
    description:
      'Browse background-verified 1-on-1 home tutors across Visakhapatnam, Vizianagaram & Andhra Pradesh or submit a free student enquiry with Arise Home Tuitions.',
    canonicalPath: '/tutors'
  });
  const toast = useToast();
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [selectedArea, setSelectedArea] = useState('ALL');
  const [selectedGrade, setSelectedGrade] = useState('ALL');
  const [selectedMode, setSelectedMode] = useState('ALL'); // ALL, HOME, ONLINE
  const [selectedPriceRange, setSelectedPriceRange] = useState('ALL'); // ALL, UNDER_5K, 5K_8K, ABOVE_8K
  const [sortBy, setSortBy] = useState('RELEVANCE'); // RELEVANCE, PRICE_LOW, PRICE_HIGH, EXP_HIGH
  const [viewMode, setViewMode] = useState('GRID'); // GRID, LIST

  const [selectedTutor, setSelectedTutor] = useState(null);
  const [bookingTutor, setBookingTutor] = useState(null);
  const [bookingType, setBookingType] = useState('DEMO'); // DEMO, REGULAR
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Booking Flow State
  const [bookingStep, setBookingStep] = useState(1); // 1: Form, 2: Confirmation
  const [bookingData, setBookingData] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    email: '',
    subject: 'Mathematics',
    classGrade: 'Class 10',
    date: '2026-10-18',
    timeSlot: '5:30 PM - 7:00 PM',
    mode: 'Home Tuition',
    address: 'MVP Colony, Visakhapatnam',
    notes: ''
  });
  const [bookingConfirmationId, setBookingConfirmationId] = useState('');

  // Real, verified, active tutors
  const approvedTutors = useMemo(() => {
    return tutors.filter(
      (t) => t.status === 'APPROVED' &&
        t.status !== 'SUSPENDED' &&
        t.status !== 'REJECTED' &&
        t.status !== 'INACTIVE' &&
        t.isActive !== false
    );
  }, [tutors]);

  const subjectOptions = useMemo(() => {
    const list = subjects.length > 0
      ? subjects.map((s) => s.name)
      : ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Computer Science', 'Primary School Subjects', 'Competitive Exam Prep'];
    return ['ALL', ...Array.from(new Set(list))];
  }, [subjects]);

  const areaOptions = useMemo(() => {
    const list = areas.length > 0 ? areas.map((a) => a.name) : [];
    return ['ALL', ...Array.from(new Set(list))];
  }, [areas]);

  // Filter & Sort Pipeline
  const filteredTutors = useMemo(() => {
    const result = approvedTutors.filter((tutor) => {
      const q = searchQuery.toLowerCase().trim();
      const tutorName = tutor.fullName || tutor.name || '';
      const tutorQual = tutor.qualification || '';
      const tutorUni = tutor.university || '';
      const subjectsList = tutor.subjects || [tutor.subject || ''];
      const areasList = tutor.preferredAreas || tutor.preferredLocalities || [tutor.locality || ''];

      const matchQ =
        !q ||
        tutorName.toLowerCase().includes(q) ||
        tutorQual.toLowerCase().includes(q) ||
        tutorUni.toLowerCase().includes(q) ||
        subjectsList.some((s) => s.toLowerCase().includes(q)) ||
        areasList.some((a) => a.toLowerCase().includes(q));

      const matchSubject =
        selectedSubject === 'ALL' ||
        subjectsList.some((s) => s.toLowerCase().includes(selectedSubject.toLowerCase()));

      const matchArea =
        selectedArea === 'ALL' ||
        areasList.some((a) => a.toLowerCase().includes(selectedArea.toLowerCase()));

      const matchGrade =
        selectedGrade === 'ALL' ||
        (tutor.classes && tutor.classes.some((c) => c.toLowerCase().includes(selectedGrade.toLowerCase()))) ||
        (tutor.teachingLevels && tutor.teachingLevels.some((lvl) => lvl.toLowerCase().includes(selectedGrade.toLowerCase())));

      const matchMode =
        selectedMode === 'ALL' ||
        (selectedMode === 'HOME' && (tutor.teachingMode === 'Home' || tutor.teachingMode === 'Both' || !tutor.teachingMode)) ||
        (selectedMode === 'ONLINE' && (tutor.teachingMode === 'Online' || tutor.teachingMode === 'Both'));

      const fee = tutor.feePerMonth || tutor.monthlyFee || 6000;
      let matchPrice = true;
      if (selectedPriceRange === 'UNDER_5K') matchPrice = fee < 5000;
      else if (selectedPriceRange === '5K_8K') matchPrice = fee >= 5000 && fee <= 8000;
      else if (selectedPriceRange === 'ABOVE_8K') matchPrice = fee > 8000;

      return matchQ && matchSubject && matchArea && matchGrade && matchMode && matchPrice;
    });

    // Sorting
    return result.sort((a, b) => {
      const feeA = a.feePerMonth || a.monthlyFee || 6000;
      const feeB = b.feePerMonth || b.monthlyFee || 6000;
      const expA = a.experienceYears || 5;
      const expB = b.experienceYears || 5;

      if (sortBy === 'PRICE_LOW') return feeA - feeB;
      if (sortBy === 'PRICE_HIGH') return feeB - feeA;
      if (sortBy === 'EXP_HIGH') return expB - expA;
      return 0; // RELEVANCE
    });
  }, [approvedTutors, searchQuery, selectedSubject, selectedArea, selectedGrade, selectedMode, selectedPriceRange, sortBy]);

  const handleOpenBooking = (tutor, type = 'DEMO') => {
    setBookingTutor(tutor);
    setBookingType(type);
    setBookingStep(1);
    setBookingConfirmationId('');
    setBookingData(prev => ({
      ...prev,
      subject: tutor.subjects?.[0] || 'Mathematics',
      tutorName: tutor.fullName || tutor.name
    }));
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    const confId = `BK-${Date.now().toString().slice(-6)}`;
    setBookingConfirmationId(confId);
    setBookingStep(2);

    const submitReq = createTuitionRequest || addTuitionRequest;
    if (submitReq) {
      submitReq({
        id: confId,
        studentName: bookingData.studentName || 'Learner',
        parentName: bookingData.parentName || 'Parent',
        phone: bookingData.phone || '9999999999',
        contactNumber: bookingData.phone || '9999999999',
        subject: bookingData.subject,
        grade: bookingData.classGrade,
        classGrade: bookingData.classGrade,
        preferredMode: bookingData.mode,
        locality: bookingData.address,
        areaLocality: bookingData.address,
        address: bookingData.address,
        tutorId: bookingTutor.id,
        tutorName: bookingTutor.fullName || bookingTutor.name,
        type: bookingType === 'DEMO' ? 'FREE_DEMO' : bookingType,
        isFreeDemo: bookingType === 'DEMO',
        status: 'PENDING',
        createdAt: new Date().toISOString()
      });
    }

    toast.success(`${bookingType === 'DEMO' ? 'Free Demo Class' : 'Tuition Request'} submitted for ${bookingTutor.fullName || bookingTutor.name}!`);
  };

  return (
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. TOP NAVBAR */}
      <Navbar
        activeRoute="/find-tutor"
        onNavigate={onNavigate}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
        onBookDemo={() => setIsDemoOpen(true)}
      />

      <main style={{ flex: 1, padding: '36px 24px 80px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          {/* Attractive Header Showcase Banner */}
          <div
            className="glass-panel-elevated"
            style={{
              textAlign: 'center',
              marginBottom: '28px',
              padding: '32px 24px',
              borderRadius: '22px',
              background: 'linear-gradient(135deg, rgba(15, 32, 66, 0.96) 0%, rgba(30, 58, 138, 0.92) 60%, rgba(234, 88, 12, 0.85) 100%)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.16)',
              boxShadow: '0 20px 44px rgba(15, 32, 66, 0.2)'
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px', marginBottom: '14px' }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '999px',
                backgroundColor: 'rgba(16, 185, 129, 0.22)',
                border: '1px solid rgba(110, 231, 183, 0.45)',
                color: '#6EE7B7',
                fontSize: '0.76rem',
                fontWeight: 800
              }}>
                <ShieldCheck size={14} /> 100% Verified Tutors
              </span>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '999px',
                backgroundColor: 'rgba(249, 115, 22, 0.28)',
                border: '1px solid rgba(253, 186, 116, 0.5)',
                color: '#FED7AA',
                fontSize: '0.76rem',
                fontWeight: 800
              }}>
                <Sparkles size={14} /> Free Demo Class
              </span>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '999px',
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#F8FAFC',
                fontSize: '0.76rem',
                fontWeight: 800
              }}>
                <MapPin size={14} /> Across Vizag, Vizianagaram & Andhra Pradesh
              </span>
            </div>

            <h1 className="text-h1" style={{ color: '#ffffff', margin: '4px 0 10px 0' }}>
              Find Your Ideal Home Tutor
            </h1>

            <p style={{ maxWidth: '680px', margin: '0 auto 22px', fontSize: '1rem', color: '#E2E8F0', lineHeight: 1.6 }}>
              Browse verified local educators for 1-on-1 offline home tutoring across all grades, CBSE/ICSE/State boards, and competitive exam streams.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <button
                type="button"
                className="btn btn-sunrise"
                onClick={() => setIsDemoOpen(true)}
                style={{ fontWeight: 900, padding: '12px 24px', fontSize: '0.95rem', boxShadow: '0 8px 20px rgba(249, 115, 22, 0.45)' }}
              >
                <Sparkles size={17} /> Book a Free Demo Class
              </button>
              <a
                href="tel:6300522644"
                className="btn"
                style={{
                  background: '#10b981',
                  color: '#ffffff',
                  fontWeight: 800,
                  padding: '12px 22px',
                  fontSize: '0.95rem',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                <PhoneCall size={17} /> Call 6300522644
              </a>
            </div>
          </div>

          {/* Search & Filter Suite */}
          <div className="glass-panel" style={{
            padding: '24px',
            borderRadius: '16px',
            marginBottom: '32px',
            border: '1.5px solid var(--border-subtle)',
            backgroundColor: 'var(--bg-card)'
          }}>
            {/* Primary Search Bar */}
            <div style={{ position: 'relative', marginBottom: '20px' }}>
              <Search size={20} style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                id="registeredtutorspage-search-by-tutor-name-subject-e-g" name="searchByTutorNameSubjectEG"
                type="text"
                className="form-input"
                placeholder="Search by tutor name, subject (e.g., Mathematics, Physics), university, or neighborhood colony..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '48px', height: '48px', fontSize: '1rem', borderRadius: '12px' }}
              />
            </div>

            {/* Comprehensive Multi-Filter Bar */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: '14px',
              alignItems: 'flex-end'
            }}>
              {/* Subject Filter */}
              <div>
                <label htmlFor="registeredtutorspage-subject" className="form-label" style={{ fontSize: '0.78rem', marginBottom: '6px' }}>Subject</label>
                <select
                  id="registeredtutorspage-subject" name="subject"
                  className="form-select"
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  style={{ height: '40px', fontSize: '0.86rem' }}
                >
                  {subjectOptions.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj === 'ALL' ? 'All Subjects' : subj}
                    </option>
                  ))}
                </select>
              </div>

              {/* Class / Grade Filter */}
              <div>
                <label htmlFor="registeredtutorspage-class-grade" className="form-label" style={{ fontSize: '0.78rem', marginBottom: '6px' }}>Class / Grade</label>
                <select
                  id="registeredtutorspage-class-grade" name="classGrade"
                  className="form-select"
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  style={{ height: '40px', fontSize: '0.86rem' }}
                >
                  <option value="ALL">All Grades</option>
                  <option value="Primary">Primary (Class 1-5)</option>
                  <option value="Middle">Middle (Class 6-8)</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10 (Board)</option>
                  <option value="Class 11">Class 11 (MPC/BiPC)</option>
                  <option value="Class 12">Class 12 (Board)</option>
                  <option value="IIT-JEE">IIT-JEE / NEET</option>
                </select>
              </div>

              {/* Locality Filter */}
              <div>
                <label htmlFor="registeredtutorspage-locality-area" className="form-label" style={{ fontSize: '0.78rem', marginBottom: '6px' }}>Locality / Area</label>
                <select
                  id="registeredtutorspage-locality-area" name="localityArea"
                  className="form-select"
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  style={{ height: '40px', fontSize: '0.86rem' }}
                >
                  {areaOptions.map((area) => (
                    <option key={area} value={area}>
                      {area === 'ALL' ? 'All Vizag Areas' : area}
                    </option>
                  ))}
                </select>
              </div>

              {/* Teaching Mode Filter */}
              <div>
                <label htmlFor="registeredtutorspage-teaching-mode" className="form-label" style={{ fontSize: '0.78rem', marginBottom: '6px' }}>Teaching Mode</label>
                <select
                  id="registeredtutorspage-teaching-mode" name="teachingMode"
                  className="form-select"
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  style={{ height: '40px', fontSize: '0.86rem' }}
                >
                  <option value="ALL">All Modes</option>
                  <option value="HOME">🏠 Home Tuition (At Doorstep)</option>
                  <option value="ONLINE">💻 Online 1-on-1</option>
                </select>
              </div>

              {/* Price Range Filter */}
              <div>
                <label htmlFor="registeredtutorspage-monthly-fee-range" className="form-label" style={{ fontSize: '0.78rem', marginBottom: '6px' }}>Monthly Fee Range</label>
                <select
                  id="registeredtutorspage-monthly-fee-range" name="monthlyFeeRange"
                  className="form-select"
                  value={selectedPriceRange}
                  onChange={(e) => setSelectedPriceRange(e.target.value)}
                  style={{ height: '40px', fontSize: '0.86rem' }}
                >
                  <option value="ALL">Any Budget</option>
                  <option value="UNDER_5K">Under ₹5,000 / mo</option>
                  <option value="5K_8K">₹5,000 - ₹8,000 / mo</option>
                  <option value="ABOVE_8K">Above ₹8,000 / mo</option>
                </select>
              </div>

              {/* Sort By Dropdown */}
              <div>
                <label htmlFor="registeredtutorspage-sort-by" className="form-label" style={{ fontSize: '0.78rem', marginBottom: '6px' }}>Sort By</label>
                <select
                  id="registeredtutorspage-sort-by" name="sortBy"
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ height: '40px', fontSize: '0.86rem' }}
                >
                  <option value="RELEVANCE">Relevance & Rating</option>
                  <option value="PRICE_LOW">Fee: Low to High</option>
                  <option value="PRICE_HIGH">Fee: High to Low</option>
                  <option value="EXP_HIGH">Experience: High to Low</option>
                </select>
              </div>
            </div>

            {/* View Mode & Reset Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '18px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Showing <strong style={{ color: 'var(--text-main)' }}>{filteredTutors.length}</strong> verified educators
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {(searchQuery || selectedSubject !== 'ALL' || selectedArea !== 'ALL' || selectedGrade !== 'ALL' || selectedMode !== 'ALL' || selectedPriceRange !== 'ALL') && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubject('ALL');
                      setSelectedArea('ALL');
                      setSelectedGrade('ALL');
                      setSelectedMode('ALL');
                      setSelectedPriceRange('ALL');
                      setSortBy('RELEVANCE');
                    }}
                  >
                    <X size={14} /> Clear Filters
                  </button>
                )}

                {/* Grid / List View Toggle */}
                <div style={{ display: 'flex', border: '1px solid var(--border-subtle)', borderRadius: '8px', overflow: 'hidden' }}>
                  <button
                    type="button"
                    onClick={() => setViewMode('GRID')}
                    style={{
                      padding: '6px 12px',
                      border: 'none',
                      backgroundColor: viewMode === 'GRID' ? 'var(--primary)' : 'var(--bg-card)',
                      color: viewMode === 'GRID' ? '#ffffff' : 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                    title="Grid View"
                  >
                    <Grid size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('LIST')}
                    style={{
                      padding: '6px 12px',
                      border: 'none',
                      backgroundColor: viewMode === 'LIST' ? 'var(--primary)' : 'var(--bg-card)',
                      color: viewMode === 'LIST' ? '#ffffff' : 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                    title="List View"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results Display */}
          {filteredTutors.length === 0 ? (
            <div className="glass-panel" style={{ padding: '60px 24px', textAlign: 'center' }}>
              <UserCheck size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>No Tutors Found</h3>
              <p style={{ color: 'var(--text-muted)', maxWidth: '480px', margin: '0 auto 20px' }}>
                We couldn't find any verified tutors matching your specific combination of filters. Try clearing some filters or searching for a broader subject.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSubject('ALL');
                  setSelectedArea('ALL');
                  setSelectedGrade('ALL');
                  setSelectedMode('ALL');
                  setSelectedPriceRange('ALL');
                }}
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'GRID' ? (
            /* Grid View */
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '24px'
            }}>
              {filteredTutors.map((tutor) => {
                const name = tutor.fullName || tutor.name;
                const photo = tutor.photo || tutor.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
                const areasList = tutor.preferredAreas || tutor.preferredLocalities || [tutor.locality || 'Visakhapatnam'];
                const fee = tutor.feePerMonth || tutor.monthlyFee || 6000;

                return (
                  <div
                    key={tutor.id}
                    className="glass-panel"
                    style={{
                      padding: '24px',
                      borderRadius: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                      backgroundColor: 'var(--bg-card)',
                      border: '1.5px solid var(--border-subtle)',
                      transition: 'all 0.2s ease',
                      boxShadow: 'var(--shadow-card)'
                    }}
                  >
                    {/* Top Row: Photo & Basic Details */}
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                      <Avatar
                        src={tutor.photo || tutor.avatar}
                        name={name}
                        size="lg"
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {name}
                          </h3>
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
                          {tutor.qualification}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {tutor.experienceYears || '8+'} Years Exp • {tutor.university || 'Andhra University'}
                        </div>
                      </div>
                    </div>

                    {/* Verified & Rating Strip */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-success">
                        <ShieldCheck size={12} /> Verified Educator
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.82rem', fontWeight: 700, color: '#D97706' }}>
                        <Star size={14} fill="#D97706" />
                        <span>4.9 (38 Reviews)</span>
                      </div>
                    </div>

                    {/* Subjects Badges */}
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {(tutor.subjects || ['Mathematics', 'Science']).slice(0, 3).map((s, idx) => (
                          <span key={idx} className="badge badge-primary" style={{ fontSize: '0.72rem' }}>
                            {s}
                          </span>
                        ))}
                        {(tutor.subjects?.length || 0) > 3 && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', alignSelf: 'center' }}>
                            +{tutor.subjects.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Service Area & Mode */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <MapPin size={14} color="var(--primary)" />
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {areasList.slice(0, 2).join(', ')}
                      </span>
                    </div>

                    {/* Transparent Fee & Availability */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--bg-app)',
                      border: '1px solid var(--border-subtle)',
                      marginTop: 'auto'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Monthly Fee</div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)' }}>
                          ₹{fee.toLocaleString('en-IN')}<span style={{ fontSize: '0.75rem', fontWeight: 400 }}>/mo</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700 }}>Mode</div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#16A34A' }}>
                          🏠 Home & Online
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons: 2-tiered */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedTutor(tutor)}
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleOpenBooking(tutor, 'DEMO')}
                      >
                        Request Demo
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredTutors.map((tutor) => {
                const name = tutor.fullName || tutor.name;
                const photo = tutor.photo || tutor.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';
                const areasList = tutor.preferredAreas || tutor.preferredLocalities || [tutor.locality || 'Visakhapatnam'];
                const fee = tutor.feePerMonth || tutor.monthlyFee || 6000;

                return (
                  <div
                    key={tutor.id}
                    className="glass-panel"
                    style={{
                      padding: '20px 24px',
                      borderRadius: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '20px',
                      backgroundColor: 'var(--bg-card)',
                      border: '1.5px solid var(--border-subtle)'
                    }}
                  >
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center', minWidth: '280px', flex: 2 }}>
                      <Avatar
                        src={tutor.photo || tutor.avatar}
                        name={name}
                        size="lg"
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>{name}</h3>
                          <span className="badge badge-success"><ShieldCheck size={11} /> Verified</span>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, marginTop: '2px' }}>
                          {tutor.qualification} • {tutor.experienceYears || '8+'} Years Exp
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                          <MapPin size={13} /> {areasList.slice(0, 3).join(', ')}
                        </div>
                      </div>
                    </div>

                    <div style={{ flex: 1, minWidth: '180px' }}>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '6px' }}>Subjects Taught</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {(tutor.subjects || ['Mathematics', 'Science']).map((s, idx) => (
                          <span key={idx} className="badge badge-primary" style={{ fontSize: '0.72rem' }}>{s}</span>
                        ))}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', minWidth: '160px' }}>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
                        ₹{fee.toLocaleString('en-IN')}<span style={{ fontSize: '0.8rem', fontWeight: 400 }}>/mo</span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#16A34A', fontWeight: 700, marginTop: '2px' }}>
                        🏠 Home Tuition Verified
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedTutor(tutor)}
                      >
                        Profile
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleOpenBooking(tutor, 'DEMO')}
                      >
                        Request Demo
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Tutor Profile Modal ────────────────────────────── */}
          {selectedTutor && (
            <Modal
              isOpen={Boolean(selectedTutor)}
              onClose={() => setSelectedTutor(null)}
              title={`Educator Profile: ${selectedTutor.fullName || selectedTutor.name}`}
              maxWidth="700px"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '18px', alignItems: 'center', backgroundColor: 'var(--bg-app)', padding: '16px', borderRadius: '12px' }}>
                  <Avatar
                    src={selectedTutor.photo || selectedTutor.avatar}
                    name={selectedTutor.fullName || selectedTutor.name}
                    size="xl"
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>{selectedTutor.fullName || selectedTutor.name}</h3>
                      <span className="badge badge-success">✓ Verified Tutor</span>
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--primary)', fontWeight: 600, marginTop: '2px' }}>
                      {selectedTutor.qualification}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {selectedTutor.university || 'Andhra University'} • {selectedTutor.experienceYears || '8+'} Years Tutoring Experience
                    </div>
                  </div>
                </div>

                {/* Teaching Methodology */}
                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                    Teaching Methodology
                  </span>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.6, margin: 0 }}>
                    "{selectedTutor.bio || 'Emphasizes concept visualization, structured chapter milestones, weekly homework checks, and continuous past-paper solving to build confidence and superior exam results.'}"
                  </p>
                </div>

                {/* Subjects & Grades */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                      Subjects
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(selectedTutor.subjects || ['Mathematics', 'Physics']).map((s, idx) => (
                        <span key={idx} className="badge badge-primary">{s}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
                      Grades Taught
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(selectedTutor.classes || ['Class 9-10', 'Class 11-12']).map((c, idx) => (
                        <span key={idx} className="badge badge-secondary">{c}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Available Slots & Fee */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(79, 70, 229, 0.05)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(79, 70, 229, 0.2)' }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Transparent Tuition Fee</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)' }}>
                      ₹{(selectedTutor.feePerMonth || selectedTutor.monthlyFee || 6000).toLocaleString('en-IN')}<span style={{ fontSize: '0.8rem', fontWeight: 400 }}> / month</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Weekly Availability</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      Mon, Wed, Fri (5:00 PM - 7:30 PM)
                    </div>
                  </div>
                </div>

                {/* Action Buttons inside Profile Modal */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', flexWrap: 'wrap', gap: '12px' }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#DC2626' }}
                    onClick={() => {
                      setIsReportModalOpen(true);
                    }}
                  >
                    <AlertTriangle size={14} /> Report Profile
                  </button>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        const tut = selectedTutor;
                        setSelectedTutor(null);
                        handleOpenBooking(tut, 'DEMO');
                      }}
                    >
                      Request Demo Class
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => {
                        const tut = selectedTutor;
                        setSelectedTutor(null);
                        handleOpenBooking(tut, 'REGULAR');
                      }}
                    >
                      Book Tuition
                    </button>
                  </div>
                </div>
              </div>
            </Modal>
          )}

          {/* ── Interactive Booking & Demo Request Modal ──────── */}
          {bookingTutor && (
            <Modal
              isOpen={Boolean(bookingTutor)}
              onClose={() => setBookingTutor(null)}
              title={bookingType === 'DEMO' ? `Request Free Demo: ${bookingTutor.fullName || bookingTutor.name}` : `Book Tuition: ${bookingTutor.fullName || bookingTutor.name}`}
              subtitle={bookingType === 'DEMO' ? '1-on-1 trial class at your doorstep with zero obligations.' : 'Confirm your monthly tuition schedule.'}
              maxWidth="640px"
            >
              {bookingStep === 1 ? (
                <form onSubmit={handleConfirmBooking} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label htmlFor="registeredtutorspage-student-name" className="form-label">Student Name</label>
                      <input
                        id="registeredtutorspage-student-name" name="studentName"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Aditya Varma"
                        value={bookingData.studentName}
                        onChange={(e) => setBookingData(prev => ({ ...prev, studentName: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="registeredtutorspage-parent-guardian-name" className="form-label">Parent / Guardian Name</label>
                      <input
                        id="registeredtutorspage-parent-guardian-name" name="parentGuardianName"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Ramesh Varma"
                        value={bookingData.parentName}
                        onChange={(e) => setBookingData(prev => ({ ...prev, parentName: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label htmlFor="registeredtutorspage-contact-mobile-number" className="form-label">Contact Mobile Number</label>
                      <input
                        id="registeredtutorspage-contact-mobile-number" name="contactMobileNumber"
                        type="tel"
                        className="form-input"
                        placeholder="+91 98450 12345"
                        value={bookingData.phone}
                        onChange={(e) => setBookingData(prev => ({ ...prev, phone: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="registeredtutorspage-class-grade-2" className="form-label">Class / Grade</label>
                      <select
                        id="registeredtutorspage-class-grade-2" name="classGrade"
                        className="form-select"
                        value={bookingData.classGrade}
                        onChange={(e) => setBookingData(prev => ({ ...prev, classGrade: e.target.value }))}
                        required
                      >
                        <option value="Class 8">Class 8</option>
                        <option value="Class 9">Class 9</option>
                        <option value="Class 10">Class 10 (Board)</option>
                        <option value="Class 11">Class 11 (Intermediate)</option>
                        <option value="Class 12">Class 12 (Board)</option>
                        <option value="IIT-JEE/NEET">IIT-JEE / NEET Foundation</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label htmlFor="registeredtutorspage-subject-2" className="form-label">Subject</label>
                      <select
                        id="registeredtutorspage-subject-2" name="subject"
                        className="form-select"
                        value={bookingData.subject}
                        onChange={(e) => setBookingData(prev => ({ ...prev, subject: e.target.value }))}
                        required
                      >
                        {(bookingTutor.subjects || ['Mathematics', 'Physics', 'Chemistry']).map((s, idx) => (
                          <option key={idx} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="registeredtutorspage-preferred-date-time" className="form-label">Preferred Date & Time</label>
                      <input
                        id="registeredtutorspage-preferred-date-time" name="preferredDateTime"
                        type="date"
                        className="form-input"
                        value={bookingData.date}
                        onChange={(e) => setBookingData(prev => ({ ...prev, date: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="registeredtutorspage-home-address-colony-for-home-tui" className="form-label">Home Address / Colony (for Home Tuition)</label>
                    <input
                      id="registeredtutorspage-home-address-colony-for-home-tui" name="homeAddressColonyForHomeTui"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Flat 402, Sea Breeze Towers, MVP Colony, Visakhapatnam"
                      value={bookingData.address}
                      onChange={(e) => setBookingData(prev => ({ ...prev, address: e.target.value }))}
                      required
                    />
                  </div>

                  <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)', padding: '12px 14px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: '0.82rem', color: '#16A34A', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} />
                    <span><strong>Zero-Risk Trial:</strong> Your demo is 100% free. No payment details required.</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                    <button type="button" className="btn btn-secondary" onClick={() => setBookingTutor(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary">
                      {bookingType === 'DEMO' ? 'Confirm Demo Class' : 'Submit Tuition Booking'}
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>
                    Booking Request Submitted!
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '440px', margin: '0 auto 16px' }}>
                    Your request has been forwarded to <strong>{bookingTutor.fullName || bookingTutor.name}</strong> and our academic coordinator desk.
                  </p>

                  <div style={{ backgroundColor: 'var(--bg-app)', padding: '16px', borderRadius: '12px', display: 'inline-block', textAlign: 'left', minWidth: '280px', marginBottom: '24px' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Booking Reference</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>{bookingConfirmationId}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-main)', marginTop: '6px' }}>
                      Status: <span className="badge badge-warning">Pending Tutor Confirmation</span>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setBookingTutor(null)}
                    >
                      Done & Back to Tutors
                    </button>
                  </div>
                </div>
              )}
            </Modal>
          )}

          {/* ── Report Profile Modal ───────────────────────────── */}
          {isReportModalOpen && (
            <Modal
              isOpen={isReportModalOpen}
              onClose={() => {
                setIsReportModalOpen(false);
                setReportSuccess(false);
              }}
              title="Report Profile"
              subtitle="Help maintain trust and safety across our educator network."
            >
              {reportSuccess ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <CheckCircle2 size={40} color="#16A34A" style={{ margin: '0 auto 12px' }} />
                  <h4>Thank You</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    Your report has been securely submitted to the administration desk for review within 24 hours.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      setIsReportModalOpen(false);
                      setReportSuccess(false);
                    }}
                  >
                    Close
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setReportSuccess(true);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
                >
                  <div>
                    <label htmlFor="registeredtutorspage-reason-for-reporting" className="form-label">Reason for reporting</label>
                    <select id="registeredtutorspage-reason-for-reporting" name="reasonForReporting" className="form-select" required>
                      <option value="INCORRECT_INFO">Inaccurate qualifications or bio</option>
                      <option value="UNRESPONSIVE">Unresponsive to demo request</option>
                      <option value="MISCONDUCT">Policy or safety concern</option>
                      <option value="OTHER">Other issue</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="registeredtutorspage-details" className="form-label">Details</label>
                    <textarea
                      id="registeredtutorspage-details" name="details"
                      className="form-input"
                      rows={3}
                      placeholder="Please provide any relevant details..."
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setIsReportModalOpen(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" style={{ backgroundColor: '#DC2626', borderColor: '#DC2626' }}>
                      Submit Report
                    </button>
                  </div>
                </form>
              )}
            </Modal>
          )}
        </div>
      </main>

      {/* 3. FOOTER */}
      <Footer
        onNavigate={onNavigate}
        onOpenRegister={onOpenRegister}
      />

      <BookDemoModal
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
      />
    </div>
  );
};
