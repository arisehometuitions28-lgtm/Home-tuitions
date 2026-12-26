import React, { useState, useEffect } from 'react';
import { Navbar } from '../common/Navbar';
import { Footer } from '../common/Footer';
import { useToast } from '../../context/ToastContext';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';
import backendApi from '../../services/backendApi';
import { sendTelegramNotification } from '../../services/telegramService';
import { InstagramIcon } from '../common/InstagramIcon';
import {
  Phone,
  MessageSquare,
  Send,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Clock,
  Sparkles,
  Users,
  Copy,
  Check,
  Building2,
  Lock,
  Zap,
  GraduationCap,
  BookOpen,
  Calendar,
  CheckCircle,
  HelpCircle,
  ChevronDown,
  ArrowRight,
  UserCheck,
  Mail,
  ExternalLink
} from 'lucide-react';

export const LetsConnectPage = ({
  onNavigate,
  onOpenLogin,
  onOpenRegister
}) => {
  const toast = useToast();
  const { createSupportTicket } = useData();
  const { isDark } = useTheme();

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    role: 'STUDENT',
    city: 'Visakhapatnam',
    classGrade: 'Class 10',
    board: 'CBSE',
    timing: 'Evening (5:00 PM - 7:00 PM)',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedEnquiryId, setSavedEnquiryId] = useState('');
  const [copiedField, setCopiedField] = useState(null);
  const [activeFaq, setActiveFaq] = useState(null);

  // Ensure page always opens from top to bottom
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const timer = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  const copyToClipboard = (text, fieldName) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(fieldName);
    toast.success(`Copied ${fieldName} to clipboard!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = formData.name.trim();
    const cleanMobile = formData.mobile.trim().replace(/\D/g, '');

    if (!cleanName || cleanName.length < 2) {
      toast.error('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!cleanMobile || cleanMobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    const enqId = `ENQ-${Date.now().toString().slice(-6)}`;

    try {
      const formattedMessage = [
        formData.message ? `Requirements: ${formData.message.trim()}` : '',
        `Curriculum: ${formData.board}`,
        `Preferred Timing: ${formData.timing}`
      ].filter(Boolean).join(' | ');

      const enquiryPayload = {
        id: enqId,
        enquiryId: enqId,
        name: cleanName,
        studentName: cleanName,
        mobile: cleanMobile,
        contactNumber: cleanMobile,
        role: formData.role,
        userType: formData.role === 'TUTOR' ? 'Tutor / Educator' : 'Student / Parent',
        city: formData.city || 'Visakhapatnam',
        areaLocality: formData.city || 'Visakhapatnam',
        classGrade: formData.role === 'STUDENT' ? formData.classGrade : 'School/College Level',
        board: formData.board,
        timing: formData.timing,
        preferredTime: formData.timing,
        subjects: formData.message.trim() ? [formData.message.trim()] : ['General Academics'],
        message: formattedMessage,
        remarks: formattedMessage,
        userRemarks: formattedMessage
      };

      // 1. Dispatch real-time Telegram alert directly to Arise18bot (NMouli)
      let telegramDelivered = false;
      try {
        const tgRes = await sendTelegramNotification(enquiryPayload);
        if (tgRes?.success) {
          telegramDelivered = true;
        }
      } catch (tgErr) {
        console.warn('Direct Telegram Bot notification note:', tgErr);
      }

      // 2. Store in local DataContext support ticket for administrative tracking
      if (createSupportTicket) {
        createSupportTicket({
          userId: enqId,
          userName: `${cleanName} (${cleanMobile})`,
          userRole: formData.role,
          subject: `Academic Inquiry — ${formData.city} (${formData.classGrade})`,
          category: 'Inquiry',
          priority: 'HIGH',
          message: `[Inquirer: ${cleanName}] Mobile: ${cleanMobile} | Role: ${formData.role} | City: ${formData.city} | Grade: ${formData.classGrade} | Board: ${formData.board}\nTiming: ${formData.timing}\nRequirements: ${formData.message || 'General Home Tuition Guidance'}\nTelegram Status: ${telegramDelivered ? 'Delivered to @Arise18bot' : 'Pending'}`
        });
      }

      // 3. Sync with backend API if online
      try {
        await backendApi.submitEnquiry(enquiryPayload);
      } catch (_) {
        // Backend offline graceful fallback
      }

      setSavedEnquiryId(enqId);
      setIsSubmitted(true);
      toast.success(
        telegramDelivered
          ? 'Inquiry submitted! Real-time Telegram alert dispatched to Coordinator Nandi Mouli.'
          : 'Inquiry submitted! Our coordinator desk has received your request.'
      );
    } catch (err) {
      toast.error(err.message || 'Unable to submit enquiry. Please call Coordinator Nandi Mouli directly at 6300522644.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqs = [
    {
      q: 'How quickly will Coordinator Nandi Mouli reach out?',
      a: 'Inquiries submitted to this desk trigger an automated, 256-bit encrypted Telegram alert directly to Coordinator Nandi Mouli via @Arise18bot. Our guaranteed Service Level Agreement (SLA) response time is within 120 minutes during operational hours (8:00 AM – 9:00 PM).'
    },
    {
      q: 'How are tutors background-verified before home visits?',
      a: 'Every educator in our network undergoes mandatory physical Aadhaar identification, university graduation certificate verification, local residential address check, and pedagogical assessment. Parents can inspect the educator dossier before starting classes.'
    },
    {
      q: 'Is there any fee to submit an academic inquiry or get guidance?',
      a: 'No. Academic counseling, curriculum guidance, and tutor matching coordination are 100% free of charge for students and parents. You only pay the agreed tuition fee once a tutor is officially assigned.'
    },
    {
      q: 'Can we schedule a demo class before confirming monthly tuition?',
      a: 'Yes. Coordinator Nandi Mouli arranges a free trial demo session in your home so you can assess the tutor’s teaching style, communication, and subject clarity before confirming ongoing sessions.'
    }
  ];

  return (
    <div className="landing-page-root" style={{ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-app)' }}>
      {/* 1. NAVBAR */}
      <Navbar
        activeRoute="/contact"
        onNavigate={onNavigate}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
      />

      <main style={{ flex: 1, padding: '40px 20px 80px', position: 'relative' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>

          {/* ── ENTERPRISE HERO HEADER ───────────────────────────────── */}
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 16px',
              borderRadius: 'var(--radius-full, 9999px)',
              backgroundColor: isDark ? 'rgba(2, 132, 199, 0.15)' : 'rgba(249, 115, 22, 0.10)',
              border: isDark ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(249, 115, 22, 0.28)',
              marginBottom: '16px',
              boxShadow: isDark ? '0 2px 12px rgba(2, 132, 199, 0.15)' : 'none'
            }}>
              <Building2 size={15} color={isDark ? '#38bdf8' : '#ea580c'} />
              <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#38bdf8' : '#c2410c' }}>
                Enterprise Academic Coordination Desk • Visakhapatnam & Vizianagaram
              </span>
            </div>

            <h1 className="text-h1" style={{ fontSize: 'clamp(2rem, 4vw, 2.85rem)', fontWeight: 900, color: 'var(--text-main)', marginTop: '4px', marginBottom: '16px', letterSpacing: '-0.02em' }}>
              Academic Inquiry & Tuition Desk
            </h1>

            <p className="text-body" style={{ maxWidth: '720px', margin: '0 auto 28px', fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Direct offline home tuition advisory for parents, students, and educators. Submissions trigger an encrypted real-time Telegram notification to Coordinator Nandi Mouli with a guaranteed 2-hour SLA callback.
            </p>

            {/* Enterprise SLA & Trust Badges Strip */}
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '12px',
              maxWidth: '920px',
              margin: '0 auto'
            }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '8px', background: isDark ? 'rgba(16, 185, 129, 0.15)' : 'rgba(5, 150, 105, 0.08)', border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(5, 150, 105, 0.2)', fontSize: '0.82rem', fontWeight: 700, color: isDark ? '#34d399' : '#047857' }}>
                <Zap size={14} /> 120-Min SLA Response
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '8px', background: isDark ? 'rgba(2, 132, 199, 0.15)' : 'rgba(15, 32, 66, 0.06)', border: isDark ? '1px solid rgba(2, 132, 199, 0.3)' : '1px solid rgba(15, 32, 66, 0.15)', fontSize: '0.82rem', fontWeight: 700, color: isDark ? '#38bdf8' : 'var(--primary)' }}>
                <ShieldCheck size={14} /> 100% Background-Vetted Tutors
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '8px', background: isDark ? 'rgba(245, 158, 11, 0.15)' : 'rgba(217, 119, 6, 0.08)', border: isDark ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(217, 119, 6, 0.2)', fontSize: '0.82rem', fontWeight: 700, color: isDark ? '#fbbf24' : '#b45309' }}>
                <Lock size={14} /> 256-Bit Encrypted Data Privacy
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '8px', background: isDark ? 'rgba(99, 102, 241, 0.15)' : 'rgba(249, 115, 22, 0.08)', border: isDark ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid rgba(249, 115, 22, 0.25)', fontSize: '0.82rem', fontWeight: 700, color: isDark ? '#818cf8' : '#c2410c' }}>
                <Send size={14} /> Telegram Dispatched (@Arise18bot)
              </div>
            </div>
          </div>

          {/* ── 2-COLUMN ENTERPRISE LAYOUT ───────────────────────────── */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 'clamp(20px, 4vw, 36px)',
            alignItems: 'start',
            marginBottom: '64px'
          }}>

            {/* ── LEFT COLUMN: COORDINATOR DOSSIER & REGIONAL DESK ───── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>

              {/* Master Coordinator Profile Card */}
              <div className="glass-panel" style={{
                padding: 'clamp(20px, 4vw, 28px)',
                borderRadius: '20px',
                border: '1px solid var(--border-subtle)',
                background: isDark
                  ? 'linear-gradient(135deg, rgba(15, 29, 56, 0.95) 0%, rgba(21, 38, 72, 0.85) 100%)'
                  : 'var(--bg-card)',
                boxShadow: isDark ? '0 12px 36px rgba(0, 0, 0, 0.35)' : 'var(--shadow-card)',
                position: 'relative'
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, #0F2042 0%, #1E3A8A 50%, #F97316 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(15, 32, 66, 0.25)'
                  }}>
                    <UserCheck size={30} color="#ffffff" />
                  </div>
                  <span style={{
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    color: isDark ? '#34d399' : '#059669',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    padding: '4px 10px',
                    borderRadius: '6px'
                  }}>
                    🟢 Live Coordinator
                  </span>
                </div>

                <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#38bdf8' : 'var(--secondary)', display: 'block', marginBottom: '2px' }}>
                  Central Tuition Coordinator
                </span>
                <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 4px', letterSpacing: '-0.01em' }}>
                  Nandi Mouli
                </h2>
                <div style={{ fontSize: '0.88rem', color: 'var(--secondary)', marginBottom: '14px', fontWeight: 700 }}>
                  Home Tuition Coordinator • Arise Home Tuitions
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.6 }}>
                  Direct coordinator dedicated to helping families connect with trusted, verified local home tutors across Visakhapatnam and Vizianagaram.
                </p>

                {/* Direct Action Channels */}
                <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {/* Phone Hotline */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: isDark ? 'rgba(15, 29, 56, 0.6)' : 'var(--bg-app)',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', flexShrink: 0 }}>
                        <Phone size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700 }}>Coordinator Hotline</div>
                        <a href="tel:6300522644" style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-main)', textDecoration: 'none' }}>
                          +91 6300522644
                        </a>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <a
                        href="tel:6300522644"
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Call Coordinator"
                        style={{ color: '#10b981' }}
                      >
                        <Phone size={15} />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('6300522644', 'Phone')}
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Copy Phone"
                      >
                        {copiedField === 'Phone' ? <Check size={15} color="#10b981" /> : <Copy size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Official WhatsApp */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: isDark ? 'rgba(15, 29, 56, 0.6)' : 'var(--bg-app)',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(37, 211, 102, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#25D366', flexShrink: 0 }}>
                        <MessageSquare size={18} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700 }}>WhatsApp Coordinator</div>
                        <a
                          href="https://wa.me/916300522644"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          +91 6300522644
                          <ExternalLink size={13} color="#25D366" />
                        </a>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <a
                        href="https://wa.me/916300522644"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Chat on WhatsApp"
                        style={{ color: '#25D366' }}
                      >
                        <ExternalLink size={15} />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('6300522644', 'WhatsApp')}
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Copy WhatsApp"
                      >
                        {copiedField === 'WhatsApp' ? <Check size={15} color="#10b981" /> : <Copy size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Official Coordinator Email */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: isDark ? 'rgba(15, 29, 56, 0.6)' : 'var(--bg-app)',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(2, 132, 199, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isDark ? '#38bdf8' : '#0284c7', flexShrink: 0 }}>
                        <Mail size={18} />
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700 }}>Coordinator Mail ID</div>
                        <a
                          href="mailto:arisehometuitions28@gmail.com"
                          style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main)', textDecoration: 'none', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}
                        >
                          arisehometuitions28@gmail.com
                        </a>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <a
                        href="mailto:arisehometuitions28@gmail.com"
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Send Email"
                        style={{ color: isDark ? '#38bdf8' : '#0284c7' }}
                      >
                        <ExternalLink size={15} />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('arisehometuitions28@gmail.com', 'Email')}
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Copy Email"
                        style={{ flexShrink: 0 }}
                      >
                        {copiedField === 'Email' ? <Check size={15} color="#10b981" /> : <Copy size={15} />}
                      </button>
                    </div>
                  </div>

                  {/* Instagram Page */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: isDark ? 'rgba(15, 29, 56, 0.6)' : 'var(--bg-app)',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(244, 63, 94, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e', flexShrink: 0 }}>
                        <InstagramIcon size={18} color="#f43f5e" />
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700 }}>Official Instagram</div>
                        <a
                          href="https://www.instagram.com/arise_home_tuitions/"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: '0.86rem', fontWeight: 800, color: 'var(--text-main)', textDecoration: 'none', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          arise_home_tuitions
                          <ExternalLink size={13} color="#f43f5e" />
                        </a>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <a
                        href="https://www.instagram.com/arise_home_tuitions/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Open Instagram Profile"
                        style={{ color: '#f43f5e' }}
                      >
                        <ExternalLink size={15} />
                      </a>
                      <button
                        type="button"
                        onClick={() => copyToClipboard('arise_home_tuitions', 'Instagram')}
                        className="btn btn-ghost btn-icon btn-sm"
                        title="Copy Instagram Username"
                        style={{ flexShrink: 0 }}
                      >
                        {copiedField === 'Instagram' ? <Check size={15} color="#10b981" /> : <Copy size={15} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Standards & Quality Charter */}
              <div className="glass-panel" style={{
                padding: '24px',
                borderRadius: '18px',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)',
                background: isDark ? 'linear-gradient(135deg, rgba(15, 29, 56, 0.7) 0%, rgba(21, 38, 72, 0.5) 100%)' : 'var(--bg-card)',
                boxShadow: isDark ? '0 8px 24px rgba(0, 0, 0, 0.25)' : 'var(--shadow-card)'
              }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ShieldCheck size={18} color="var(--primary, #0284c7)" />
                  Enterprise Coordination Standards
                </h3>

                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.84rem' }}>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <CheckCircle size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--text-main)' }}>Real Offline In-Person Tuition:</strong> Dedicated 1-on-1 personalized home tutoring without screen fatigue.
                    </span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <CheckCircle size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--text-main)' }}>Strict Physical Verification:</strong> Complete background checks including degrees and Aadhaar verification.
                    </span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <CheckCircle size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--text-main)' }}>Free Trial Session:</strong> Compatibility trial evaluation class before monthly arrangement.
                    </span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                    <CheckCircle size={16} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-secondary)' }}>
                      <strong style={{ color: 'var(--text-main)' }}>Encrypted Telegram Alerts:</strong> Direct instant alerts to coordinator (@Arise18bot).
                    </span>
                  </li>
                </ul>
              </div>

              {/* Regional Coverage Centers */}
              <div className="glass-panel" style={{
                padding: '24px',
                borderRadius: '18px',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)',
                background: isDark ? 'linear-gradient(135deg, rgba(15, 29, 56, 0.7) 0%, rgba(21, 38, 72, 0.5) 100%)' : 'var(--bg-card)',
                boxShadow: isDark ? '0 8px 24px rgba(0, 0, 0, 0.25)' : 'var(--shadow-card)'
              }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={18} color="var(--secondary, #f59e0b)" />
                  Regional Operating Centers
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.82rem' }}>
                  <div>
                    <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
                      📍 Visakhapatnam District Network:
                    </strong>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      100% coverage across Total Visakhapatnam District — all towns, urban zones, suburbs, and mandals.
                    </span>
                  </div>

                  <div>
                    <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
                      📍 Vizianagaram District Network:
                    </strong>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      100% coverage across Total Vizianagaram District — all towns, municipal belts, and mandals.
                    </span>
                  </div>

                  <div style={{ paddingTop: '8px', borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '6px', color: isDark ? '#38bdf8' : 'var(--primary, #0284c7)', fontWeight: 600 }}>
                    <Clock size={14} /> Operating Hours: 8:00 AM – 9:00 PM IST (Mon – Sun)
                  </div>
                </div>
              </div>

            </div>

            {/* ── RIGHT COLUMN: ENTERPRISE INQUIRY FORM ─────────────── */}
            <div className="glass-panel" style={{
              padding: 'clamp(20px, 4vw, 36px) clamp(16px, 4vw, 32px)',
              borderRadius: '24px',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid var(--border-subtle)',
              background: isDark
                ? 'linear-gradient(135deg, rgba(15, 29, 56, 0.95) 0%, rgba(21, 38, 72, 0.85) 100%)'
                : 'var(--bg-card)',
              boxShadow: isDark ? '0 20px 50px rgba(0, 0, 0, 0.35)' : 'var(--shadow-card)',
              position: 'relative'
            }}>
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#38bdf8' : 'var(--secondary, #F97316)', display: 'block', marginBottom: '4px' }}>
                  Priority Intake Desk
                </span>
                <h2 style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 6px' }}>
                  Send an Academic Requirement
                </h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Fill in your details below and Coordinator Nandi Mouli will reach out within 2 hours.
                </p>
              </div>

              {isSubmitted ? (
                /* Success Confirmation State */
                <div style={{
                  textAlign: 'center',
                  padding: '48px 24px',
                  background: isDark ? 'rgba(16, 185, 129, 0.08)' : 'rgba(16, 185, 129, 0.06)',
                  border: '1px solid rgba(16, 185, 129, 0.28)',
                  borderRadius: '16px',
                  animation: 'fadeIn 0.3s ease-out'
                }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#10b981' }}>
                    <CheckCircle2 size={36} />
                  </div>

                  <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '8px' }}>
                    Inquiry Dispatched Successfully!
                  </h3>

                  {savedEnquiryId && (
                    <div style={{
                      display: 'inline-block',
                      fontFamily: 'var(--font-mono, monospace)',
                      fontSize: '0.85rem',
                      fontWeight: 800,
                      color: isDark ? '#38bdf8' : 'var(--primary, #0284c7)',
                      background: isDark ? 'rgba(2, 132, 199, 0.15)' : 'rgba(2, 132, 199, 0.08)',
                      padding: '4px 12px',
                      borderRadius: '6px',
                      border: '1px solid rgba(56, 189, 248, 0.3)',
                      marginBottom: '14px'
                    }}>
                      Reference ID: {savedEnquiryId}
                    </div>
                  )}

                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 auto 20px', maxWidth: '420px', lineHeight: 1.6 }}>
                    An automated priority alert has been delivered to <strong>Coordinator Nandi Mouli</strong> on Telegram. You will receive a direct phone call within 2 hours.
                  </p>

                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <a
                      href="tel:7569202426"
                      className="btn btn-primary"
                      style={{ padding: '10px 20px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Phone size={15} /> Call Coordinator Now
                    </a>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setIsSubmitted(false);
                        setSavedEnquiryId('');
                        setFormData({
                          name: '',
                          mobile: '',
                          role: 'STUDENT',
                          city: 'Visakhapatnam',
                          classGrade: 'Class 10',
                          board: 'CBSE',
                          timing: 'Evening (5:00 PM - 7:00 PM)',
                          message: ''
                        });
                      }}
                      style={{ padding: '10px 18px' }}
                    >
                      Submit Another Requirement
                    </button>
                  </div>
                </div>
              ) : (
                /* The Enterprise Form */
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  {/* Category Switcher Pill */}
                  <div>
                    <div className="form-label" style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>
                      I am Inquiring As:
                    </div>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '8px',
                      background: isDark ? 'rgba(15, 29, 56, 0.6)' : 'var(--bg-app)',
                      padding: '4px',
                      borderRadius: '12px',
                      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)'
                    }}>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: 'STUDENT' })}
                        style={{
                          padding: '10px',
                          borderRadius: '8px',
                          border: 'none',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          background: formData.role === 'STUDENT' ? 'var(--primary, #0284c7)' : 'transparent',
                          color: formData.role === 'STUDENT' ? '#ffffff' : isDark ? 'var(--text-muted)' : 'var(--text-secondary)',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <GraduationCap size={16} /> Student / Parent
                      </button>

                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: 'TUTOR' })}
                        style={{
                          padding: '10px',
                          borderRadius: '8px',
                          border: 'none',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          background: formData.role === 'TUTOR' ? 'var(--primary, #0284c7)' : 'transparent',
                          color: formData.role === 'TUTOR' ? '#ffffff' : isDark ? 'var(--text-muted)' : 'var(--text-secondary)',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <UserCheck size={16} /> Tutor / Educator
                      </button>
                    </div>
                  </div>

                  {/* Full Name & Phone Number Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                    <div>
                      <label htmlFor="letsconnectpage-your-full-name" className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', display: 'block' }}>
                        Your Full Name *
                      </label>
                      <input
                        id="letsconnectpage-your-full-name" name="yourFullName"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Ramesh Varma"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        style={{ width: '100%', height: '42px', margin: 0 }}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="letsconnectpage-mobile-number" className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', display: 'block' }}>
                        Mobile Number *
                      </label>
                      <input
                        id="letsconnectpage-mobile-number" name="mobileNumber"
                        type="tel"
                        className="form-input"
                        placeholder="10-digit mobile number"
                        value={formData.mobile}
                        maxLength={10}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
                          setFormData({ ...formData, mobile: digitsOnly });
                        }}
                        style={{ width: '100%', height: '42px', margin: 0 }}
                        required
                      />
                    </div>
                  </div>

                  {/* City & Academic Level Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                    <div>
                      <label htmlFor="letsconnectpage-city-district" className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', display: 'block' }}>
                        City / District
                      </label>
                      <select
                        id="letsconnectpage-city-district" name="cityDistrict"
                        className="form-select"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        style={{ width: '100%', height: '42px', margin: 0 }}
                      >
                        <option value="Visakhapatnam">Visakhapatnam (Vizag)</option>
                        <option value="Vizianagaram">Vizianagaram</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="letsconnectpage-class-grade" className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', display: 'block' }}>
                        Class / Grade
                      </label>
                      <select
                        id="letsconnectpage-class-grade" name="classGrade"
                        className="form-select"
                        value={formData.classGrade}
                        onChange={(e) => setFormData({ ...formData, classGrade: e.target.value })}
                        style={{ width: '100%', height: '42px', margin: 0 }}
                      >
                        <option value="Class 10">Class 10 (Secondary)</option>
                        <option value="Class 9">Class 9</option>
                        <option value="Class 8">Class 8</option>
                        <option value="Class 7">Class 7</option>
                        <option value="Class 6">Class 6</option>
                        <option value="Class 1-5">Class 1 to 5 (Primary)</option>
                        <option value="Class 11 / Inter 1st Year">Class 11 / Inter 1st Year</option>
                        <option value="Class 12 / Inter 2nd Year">Class 12 / Inter 2nd Year</option>
                        <option value="Degree / Engineering">Degree / Engineering / Foundation</option>
                      </select>
                    </div>
                  </div>

                  {/* Curriculum Board & Preferred Timing Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                    <div>
                      <label htmlFor="letsconnectpage-curriculum-board" className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', display: 'block' }}>
                        Curriculum / Board
                      </label>
                      <select
                        id="letsconnectpage-curriculum-board" name="curriculumBoard"
                        className="form-select"
                        value={formData.board}
                        onChange={(e) => setFormData({ ...formData, board: e.target.value })}
                        style={{ width: '100%', height: '42px', margin: 0 }}
                      >
                        <option value="CBSE">CBSE Board</option>
                        <option value="ICSE">ICSE / ISC Board</option>
                        <option value="State Board">AP State Board (SSC/BIEAP)</option>
                        <option value="IIT-JEE / NEET Foundation">IIT-JEE / NEET Foundation</option>
                        <option value="Cambridge / IB">Cambridge / IB Curriculum</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="letsconnectpage-preferred-timing" className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', display: 'block' }}>
                        Preferred Timing
                      </label>
                      <select
                        id="letsconnectpage-preferred-timing" name="preferredTiming"
                        className="form-select"
                        value={formData.timing}
                        onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                        style={{ width: '100%', height: '42px', margin: 0 }}
                      >
                        <option value="Evening (5:00 PM - 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
                        <option value="Evening (6:30 PM - 8:30 PM)">Evening (6:30 PM – 8:30 PM)</option>
                        <option value="Morning (6:30 AM - 8:00 AM)">Morning (6:30 AM – 8:00 AM)</option>
                        <option value="Flexible / Negotiable">Flexible / Negotiable</option>
                        <option value="Weekends Only">Weekends Only</option>
                      </select>
                    </div>
                  </div>

                  {/* Subject Requirements / Message */}
                  <div>
                    <label htmlFor="letsconnectpage-subject-requirements-specific-go" className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '6px', display: 'block' }}>
                      Subject Requirements & Specific Goals
                    </label>
                    <textarea
                      id="letsconnectpage-subject-requirements-specific-go" name="subjectRequirementsSpecificGo"
                      className="form-input"
                      rows={3}
                      placeholder="e.g. Need Class 10 CBSE Maths & Science tutor in Visakhapatnam / Vizianagaram District. Student needs concept clarity for upcoming board exams."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      style={{ width: '100%', padding: '10px 14px', margin: 0 }}
                    />
                  </div>

                  {/* Enterprise Privacy Notice */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.76rem',
                    color: isDark ? 'var(--text-muted)' : 'var(--text-secondary)',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: isDark ? 'rgba(255, 255, 255, 0.03)' : 'var(--bg-app)',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid var(--border-subtle)'
                  }}>
                    <ShieldCheck size={16} color="#10b981" style={{ flexShrink: 0 }} />
                    <span>Your phone number is confidential. Used solely by Coordinator Nandi Mouli for offline tuition coordination.</span>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                    style={{
                      padding: '14px',
                      fontSize: '1rem',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      opacity: isSubmitting ? 0.75 : 1,
                      cursor: isSubmitting ? 'not-allowed' : 'pointer',
                      borderRadius: '12px',
                      boxShadow: '0 6px 20px rgba(2, 132, 199, 0.35)'
                    }}
                  >
                    <Send size={16} />
                    {isSubmitting ? 'Transmitting to Telegram Desk...' : 'Submit Inquiry to Coordinator'}
                  </button>
                </form>
              )}
            </div>

          </div>

          {/* ── ENTERPRISE FAQ ACCORDION ─────────────────────────────── */}
          <div style={{ maxWidth: '860px', margin: '0 auto 40px' }}>
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: isDark ? '#38bdf8' : 'var(--secondary, #F97316)' }}>
                Clarity & Transparency
              </span>
              <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: 'var(--text-main)', margin: '4px 0 8px' }}>
                Frequently Answered Questions
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {faqs.map((faq, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div
                    key={idx}
                    className="glass-panel"
                    style={{
                      borderRadius: '14px',
                      border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--border-subtle)',
                      background: isDark ? 'linear-gradient(135deg, rgba(15, 29, 56, 0.7) 0%, rgba(21, 38, 72, 0.5) 100%)' : 'var(--bg-card)',
                      overflow: 'hidden',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFaq(isOpen ? null : idx)}
                      style={{
                        width: '100%',
                        padding: '16px 20px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-main)',
                        fontSize: '0.94rem',
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        size={18}
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
                          transition: 'transform 0.2s ease',
                          color: isOpen ? (isDark ? '#38bdf8' : 'var(--primary)') : 'var(--text-muted)'
                        }}
                      />
                    </button>
                    {isOpen && (
                      <div style={{ padding: '0 20px 18px', fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </main>

      {/* 3. ENTERPRISE FOOTER */}
      <Footer
        onNavigate={onNavigate}
        onOpenRegister={onOpenRegister}
      />
    </div>
  );
};
