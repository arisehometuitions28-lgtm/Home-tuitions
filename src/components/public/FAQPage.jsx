import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Search, ChevronDown, ChevronUp, HelpCircle, MessageSquare } from 'lucide-react';

export const FAQPage = ({ onContactSupport }) => {
  const { cmsData } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [openIndex, setOpenIndex] = useState(-1);

  const faqItems = cmsData?.faqItems || [
    {
      category: "Students & Parents",
      question: "How does Arise Tutor verify home tutors?",
      answer: "Every tutor on Arise Tutor undergoes our 4-layer Trust & Safety protocol: 1) Government identity validation (Aadhaar/Passport), 2) Degree & certificate verification from accredited universities, 3) In-person/video pedagogical screening, and 4) Police background clearance declaration."
    },
    {
      category: "Students & Parents",
      question: "What happens if my child is not satisfied with the matched tutor?",
      answer: "We offer a 100% Satisfaction Guarantee. If the trial session or initial class doesn't meet your expectations, our Academic Counselors will instantly re-match your requirement with alternative top-ranked mentors with zero replacement fee."
    },
    {
      category: "Tutors",
      question: "How quickly do I get paid for my tutoring sessions?",
      answer: "Arise Tutor processes automated monthly disbursements via direct bank transfer (IMPS/NEFT) on the 1st of every month. Tutors on Tutor Pro also have access to instant bi-weekly payout requests."
    },
    {
      category: "Subscriptions & Billing",
      question: "Can I cancel or switch my subscription at any time?",
      answer: "Yes, you can upgrade, downgrade, or cancel your Arise Tutor subscription at any time directly from your Billing Dashboard. Unused portions of annual plans are eligible for prorated credit."
    },
    {
      category: "Safety & Security",
      question: "Is in-person home tuition safe?",
      answer: "Safety is our number one priority. Guardian contact numbers are verified before tutor dispatch, emergency admin contact is available during all scheduled session windows, and parents receive live notifications when class commences and concludes."
    }
  ];

  const categories = ['ALL', 'Students & Parents', 'Tutors', 'Subscriptions & Billing', 'Safety & Security'];

  const filteredFaqs = faqItems.filter(item => {
    const matchCat = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchQ = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                   item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 24px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '12px' }}>
          Frequently Asked Questions
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', maxWidth: '580px', margin: '0 auto 24px' }}>
          Everything you need to know about our home tutor matching, verification procedures, pricing, and student safety.
        </p>

        {/* Search input */}
        <div style={{ position: 'relative', maxWidth: '480px', margin: '0 auto' }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            id="faqpage-search-questions-e-g-verificatio" name="searchQuestionsEGVerificatio"
            type="text"
            className="input-field"
            placeholder="Search questions (e.g. verification, refund, trial)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '42px', height: '46px', borderRadius: 'var(--radius-full)' }}
          />
        </div>
      </div>

      {/* Category Pills */}
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '32px' }}>
        {categories.map(cat => (
          <button
            key={cat}
            className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedCategory(cat)}
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '40px' }}>
        {filteredFaqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className="glass-panel"
              style={{
                borderRadius: 'var(--radius-lg)',
                border: isOpen ? '1px solid var(--border-highlight)' : '1px solid var(--border-subtle)',
                overflow: 'hidden',
                transition: 'all 0.2s ease'
              }}
            >
              <button
                onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                style={{
                  width: '100%',
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '1.02rem',
                  fontWeight: 700
                }}
              >
                <span>{faq.question}</span>
                {isOpen ? <ChevronUp size={18} color="var(--primary)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
              </button>

              {isOpen && (
                <div style={{
                  padding: '0 20px 20px',
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.6,
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '16px'
                }}>
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}

        {filteredFaqs.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No questions matching "{searchQuery}". Contact our support team below.
          </div>
        )}
      </div>

      {/* Support Callout */}
      <div className="glass-panel" style={{
        padding: '28px',
        textAlign: 'center',
        background: 'var(--bg-surface-elevated)'
      }}>
        <HelpCircle size={32} color="var(--primary)" style={{ margin: '0 auto 10px' }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>Still have questions?</h3>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          Our dedicated Academic Counseling team is available Monday to Saturday (9:00 AM – 8:00 PM).
        </p>
        <button className="btn btn-primary" onClick={onContactSupport}>
          Speak with an Academic Counselor
        </button>
      </div>
    </div>
  );
};
