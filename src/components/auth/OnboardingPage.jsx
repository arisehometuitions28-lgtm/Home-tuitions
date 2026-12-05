import React, { useState } from 'react';
import { BrandLogo } from '../common/BrandLogo';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Sparkles,
  GraduationCap,
  Briefcase,
  MapPin,
  CheckCircle2,
  ArrowRight,
  BookOpen
} from 'lucide-react';

export const OnboardingPage = ({ onComplete }) => {
  const { currentUser, currentRole, completeOnboarding } = useAuth();
  const { cities = [], areas = [] } = useData();
  const toast = useToast();

  const isTutor = currentRole === 'TUTOR';

  const [cityId, setCityId] = useState('vizag');
  const availableAreas = areas.filter(a => a.cityId === cityId && a.isActive !== false);
  const [locality, setLocality] = useState(currentUser?.locality || (availableAreas[0]?.name || 'MVP Colony'));
  const [boardGrade, setBoardGrade] = useState('Class 10 CBSE');
  const [subjects, setSubjects] = useState('Mathematics & Science');
  const [qualification, setQualification] = useState('M.Sc. Mathematics');
  const [isLoading, setIsLoading] = useState(false);

  const cityName = cityId === 'vizag' ? 'Visakhapatnam' : 'Vizianagaram';

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      const profileUpdates = isTutor
        ? { city: cityName, locality, qualification, subjects: subjects.split('&').map(s => s.trim()) }
        : { city: cityName, locality, boardGrade, subjectsRequired: subjects.split('&').map(s => s.trim()) };

      completeOnboarding(profileUpdates);
      toast.success('Profile initialized! Entering your offline home tuition workspace.');
      setIsLoading(false);
      if (onComplete) onComplete();
    }, 450);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      backgroundColor: 'var(--bg-app)',
      position: 'relative'
    }}>
      <div className="hero-glow-sunrise" />

      <div className="glass-panel-elevated" style={{
        maxWidth: '540px',
        width: '100%',
        padding: '40px 32px',
        position: 'relative',
        zIndex: 2
      }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{ display: 'inline-flex', marginBottom: '14px' }}>
            <BrandLogo variant="compact" size="md" />
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: 'var(--primary-subtle)',
            color: 'var(--ocean-400)',
            padding: '3px 12px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: 800,
            textTransform: 'uppercase',
            marginBottom: '12px'
          }}>
            <Sparkles size={13} />
            <span>Profile Initialization</span>
          </div>

          <h2 className="text-h2" style={{ color: 'var(--text-main)', marginBottom: '6px' }}>
            Welcome to Arise Home Tuitions, {currentUser?.name || (isTutor ? 'Educator' : 'Student')}!
          </h2>

          <p className="text-body" style={{ fontSize: '0.9rem' }}>
            {isTutor
              ? 'Tell us your preferred localities in Visakhapatnam & Vizianagaram for offline home tuition.'
              : 'Let us know your learning requirements for offline home tuition.'}
          </p>
        </div>

        {/* Guided Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <div className="form-label" style={{ fontSize: '0.85rem', marginBottom: '6px' }}>
              Service City (Andhra Pradesh)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button
                type="button"
                onClick={() => { setCityId('vizag'); setLocality('MVP Colony'); }}
                className={`btn btn-sm ${cityId === 'vizag' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontWeight: 700 }}
              >
                Visakhapatnam
              </button>
              <button
                type="button"
                onClick={() => { setCityId('vzm'); setLocality('Phool Bagh'); }}
                className={`btn btn-sm ${cityId === 'vzm' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontWeight: 700 }}
              >
                Vizianagaram
              </button>
            </div>
          </div>

          <Select
            label={`Primary Residential Locality (${cityName})`}
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            options={(availableAreas.length > 0 ? availableAreas : [
              { name: 'MVP Colony', zone: 'Central' },
              { name: 'Madhurawada', zone: 'North' },
              { name: 'Gajuwaka', zone: 'South' }
            ]).map(h => ({ value: h.name, label: `${h.name} (${h.zone || 'Local'})` }))}
            required
          />

          {!isTutor ? (
            <>
              <Input
                label="Class & Curriculum Board"
                value={boardGrade}
                onChange={(e) => setBoardGrade(e.target.value)}
                placeholder="e.g. Class 10 CBSE / Class 12 State"
                required
              />

              <Input
                label="Target Subjects Needed"
                value={subjects}
                onChange={(e) => setSubjects(e.target.value)}
                placeholder="e.g. Mathematics & Physics"
                required
              />
            </>
          ) : (
            <>
              <Input
                label="Academic Degree & Qualification"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="e.g. M.Sc. Mathematics, B.Ed."
                required
              />

              <Input
                label="Key Subjects You Teach"
                value={subjects}
                onChange={(e) => setSubjects(e.target.value)}
                placeholder="e.g. Mathematics, Physics, Chemistry"
                required
              />
            </>
          )}

          <div style={{
            padding: '14px',
            backgroundColor: 'var(--bg-surface-elevated)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '24px',
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <CheckCircle2 size={18} color="var(--color-success)" style={{ flexShrink: 0 }} />
            <span>You can further refine your full profile and timetable anytime from your workspace settings.</span>
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            isLoading={isLoading}
            style={{ width: '100%', fontWeight: 800 }}
          >
            <span>Complete Setup & Enter Workspace</span>
            <ArrowRight size={18} />
          </Button>
        </form>
      </div>
    </div>
  );
};
