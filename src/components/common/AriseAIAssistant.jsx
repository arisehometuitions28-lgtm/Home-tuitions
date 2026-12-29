import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, ArrowRight, PhoneCall } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getApiBaseUrl } from '../../services/backendApi';
import { TwinSquaresLoader } from './TwinSquaresLoader';

const QUICK_PROMPTS = [
  { label: 'Book Free Demo', text: 'How can I book a free demo class and what is the fee?' },
  { label: 'Offline / Online Tutor', text: 'How to register as a tutor for offline or online tuition?' },
  { label: 'AP Cities Covered', text: 'Which Andhra Pradesh cities do you provide tutors in?' },
  { label: 'Maths Formula Help', text: 'Explain quadratic equations with formulas simply.' }
];

function buildOfflineFallbackReply(text, language = 'en') {
  const lower = String(text || '').toLowerCase();
  const isTe = language === 'te' || /[\u0C00-\u0C7F]/.test(text);
  if (/(tutor|teach|offline|online)/i.test(lower)) {
    return {
      reply: isTe
        ? [
            'Arise AI: Tutor Registration Guide',
            'Registration Fee: 100% Free',
            'Teaching Modes: Offline Home Tuition / Online Tuition / Both',
            'Next Step: Kindha Register as Tutor tap cheyandi'
          ].join('\n')
        : [
            'Arise AI: Tutor Registration Guide',
            'Registration Fee: 100% Free',
            'Teaching Modes: Offline Home Tuition, Online Tuition, or Both',
            'Next Step: Tap Register as Tutor below to apply'
          ].join('\n'),
      actions: [{ type: 'REGISTER_TUTOR', label: 'Register as Tutor' }]
    };
  }
  if (/(demo|book|fee|city|vizag|visakhapatnam|vijayawada|guntur|tirupati)/i.test(lower)) {
    return {
      reply: isTe
        ? [
            'Arise AI: Free Demo & Coverage',
            'Offline Hubs: Visakhapatnam & Vizianagaram (1-on-1 home tutors)',
            'Online & AP Enquiries: Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry',
            'Direct Call: +91 6300522644'
          ].join('\n')
        : [
            'Arise AI: Free Demo & Coverage',
            'Offline Hubs: Visakhapatnam & Vizianagaram (1-on-1 home tutors)',
            'Online & AP Enquiries: Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry',
            'Direct Call: +91 6300522644'
          ].join('\n'),
      actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }, { type: 'CALL', label: 'Call +91 6300522644' }]
    };
  }
  return {
    reply: isTe
      ? [
          'Arise AI: Namaste!',
          'Help Topics: Free Demo, Tutor Offline/Online Mode, AP Cities & Subject Doubts',
          'Direct Help: +91 6300522644'
        ].join('\n')
      : [
          'Arise AI: Quick Help',
          'Help Topics: Free Demo Class, Tutor Registration (Offline/Online), AP Cities & Subject Doubts',
          'Direct Help: +91 6300522644'
        ].join('\n'),
    actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }]
  };
}

/**
 * Renders structured "Label: Value" lines cleanly without raw markdown asterisks.
 */
function FormattedAiMessage({ text, isUser, isDark }) {
  const cleanText = String(text || '').replace(/\*\*/g, '');
  if (isUser) {
    return <span>{cleanText}</span>;
  }

  const lines = cleanText.split('\n').filter((line) => line.trim() !== '');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      {lines.map((line, idx) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 0 && colonIdx < 36) {
          const label = line.slice(0, colonIdx).trim();
          const value = line.slice(colonIdx + 1).trim();
          const isHeader = label.toLowerCase() === 'arise ai';
          return (
            <div
              key={idx}
              style={{
                fontSize: isHeader ? '0.84rem' : '0.79rem',
                fontWeight: isHeader ? 800 : 500,
                paddingBottom: isHeader ? '4px' : 0,
                borderBottom: isHeader ? '1px solid var(--border-subtle)' : 'none',
                marginBottom: isHeader ? '2px' : 0
              }}
            >
              <strong style={{ color: isDark ? '#7dd3fc' : '#0369a1', fontWeight: 800 }}>
                {label}:
              </strong>{' '}
              <span>{value}</span>
            </div>
          );
        }
        return (
          <div key={idx} style={{ fontSize: '0.79rem' }}>
            {line}
          </div>
        );
      })}
    </div>
  );
}

export const AriseAIAssistant = ({
  onClose,
  onBookDemo,
  onRegisterStudent,
  onRegisterTutor
}) => {
  const { isDark } = useTheme();
  const [language, setLanguage] = useState('en');
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: [
        'Arise AI: Welcome!',
        'Service: 1-on-1 Home Tuition (Offline & Online)',
        'Active Offline Hubs: Visakhapatnam & Vizianagaram',
        'AP Enquiries & Online: Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry',
        'Ask Me About: Free Demo, Tutor Offline/Online Modes, Fees & Subject Doubts'
      ].join('\n'),
      actions: [
        { type: 'BOOK_DEMO', label: 'Book Free Demo' },
        { type: 'REGISTER_TUTOR', label: 'Register as Tutor' }
      ]
    }
  ]);

  const scrollRef = useRef(null);
  const msgCounterRef = useRef(1);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  const handleActionClick = (act) => {
    if (act.type === 'BOOK_DEMO') onBookDemo?.();
    else if (act.type === 'REGISTER_TUTOR') onRegisterTutor?.();
    else if (act.type === 'REGISTER_STUDENT') onRegisterStudent?.();
    else if (act.type === 'WHATSAPP') window.open('https://wa.me/916300522644', '_blank', 'noopener,noreferrer');
    else if (act.type === 'CALL') window.open('tel:+916300522644', '_self');
  };

  const sendMessage = async (textOverride = null) => {
    const query = (textOverride ?? input).trim();
    if (!query || isSending) return;

    msgCounterRef.current += 1;
    const userMsgId = `u-${msgCounterRef.current}`;
    const userMsg = { id: userMsgId, role: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setIsSending(true);

    try {
      const apiBase = getApiBaseUrl();
      const signal = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(10000)
        : undefined;
      const res = await fetch(`${apiBase}/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language,
          history: messages.slice(-4).map(m => ({ role: m.role, text: m.text }))
        }),
        ...(signal ? { signal } : {})
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success && json?.data?.reply) {
        msgCounterRef.current += 1;
        setMessages(prev => [
          ...prev,
          {
            id: `a-${msgCounterRef.current}`,
            role: 'assistant',
            text: json.data.reply,
            actions: json.data.actions || []
          }
        ]);
      } else {
        throw new Error('AI fallback');
      }
    } catch {
      const fb = buildOfflineFallbackReply(query, language);
      msgCounterRef.current += 1;
      setMessages(prev => [
        ...prev,
        {
          id: `a-${msgCounterRef.current}`,
          role: 'assistant',
          text: fb.reply,
          actions: fb.actions
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Arise AI"
      style={{
        width: 'min(360px, calc(100vw - 24px))',
        height: 'min(480px, calc(100vh - 140px))',
        borderRadius: '18px',
        background: isDark ? '#0F1D38' : '#FFFFFF',
        border: isDark ? '1.5px solid rgba(56, 189, 248, 0.45)' : '1.5px solid #CBD5E1',
        boxShadow: '0 20px 50px rgba(15, 23, 42, 0.32)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '11px 14px',
          background: 'linear-gradient(135deg, #4A3222 0%, #6F4E37 100%)',
          color: '#F8F9FA',
          borderBottom: '1px solid rgba(221, 214, 254, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {/* Mini Robo Icon */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <line x1="12" y1="2" x2="12" y2="5" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
              <circle cx="12" cy="2" r="1.6" fill="#fde047" />
              <rect x="4" y="5" width="16" height="14" rx="5" fill="#FFFFFF" />
              <rect x="6.5" y="8" width="11" height="6" rx="2.5" fill="#0f172a" />
              <circle cx="9.5" cy="11" r="1.3" fill="#DDD6FE" />
              <circle cx="14.5" cy="11" r="1.3" fill="#DDD6FE" />
              <line x1="9.5" y1="16.2" x2="14.5" y2="16.2" stroke="#0284c7" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '0.92rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '4px' }}>
              Arise AI <Sparkles size={13} color="#DDD6FE" />
            </div>
            <div style={{ fontSize: '0.67rem', opacity: 0.92 }}>
              Smart Tuition & Study Robo
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setLanguage(l => (l === 'en' ? 'te' : 'en'))}
            style={{
              border: '1px solid rgba(255,255,255,0.4)',
              background: 'rgba(255,255,255,0.16)',
              color: '#FFFFFF',
              borderRadius: '8px',
              padding: '3px 8px',
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: 'pointer'
            }}
            title="Switch English / Telugu"
          >
            {language === 'en' ? 'తెలుగు' : 'EN'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Arise AI"
            style={{
              background: 'none',
              border: 'none',
              color: '#FFFFFF',
              cursor: 'pointer',
              padding: '3px'
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          background: isDark ? '#0B162C' : '#F8FAFC'
        }}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '90%',
              padding: '10px 12px',
              borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
              background: m.role === 'user'
                ? 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)'
                : (isDark ? '#162442' : '#FFFFFF'),
              color: m.role === 'user' ? '#FFFFFF' : 'var(--text-main)',
              border: m.role === 'user' ? 'none' : '1px solid var(--border-subtle)',
              fontSize: '0.8rem',
              lineHeight: 1.5,
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)'
            }}
          >
            <FormattedAiMessage text={m.text} isUser={m.role === 'user'} isDark={isDark} />
            {Array.isArray(m.actions) && m.actions.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                {m.actions.map((act, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleActionClick(act)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      border: '1px solid rgba(2, 132, 199, 0.35)',
                      background: 'rgba(2, 132, 199, 0.1)',
                      color: isDark ? '#7dd3fc' : '#0369a1',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    {act.type === 'CALL' && <PhoneCall size={11} />}
                    {act.label}
                    <ArrowRight size={11} />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isSending && (
          <div style={{ alignSelf: 'flex-start', fontSize: '0.76rem', color: 'var(--text-muted)', padding: '6px 10px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <TwinSquaresLoader size="xs" />
            <span>Arise AI is thinking...</span>
          </div>
        )}
      </div>

      {/* Quick Chips */}
      <div
        style={{
          padding: '8px 10px 4px',
          display: 'flex',
          gap: '6px',
          overflowX: 'auto',
          borderTop: '1px solid var(--border-subtle)',
          background: isDark ? '#0F1D38' : '#FFFFFF'
        }}
      >
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.label}
            type="button"
            onClick={() => sendMessage(qp.text)}
            style={{
              whiteSpace: 'nowrap',
              padding: '4px 9px',
              borderRadius: '999px',
              border: '1px solid var(--border-subtle)',
              background: isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9',
              color: 'var(--text-secondary)',
              fontSize: '0.7rem',
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            {qp.label}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        style={{
          padding: '8px 10px 10px',
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
          background: isDark ? '#0F1D38' : '#FFFFFF'
        }}
      >
        <input
          id="arise-ai-chat-input"
          name="ariseAiChatInput"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={language === 'te' ? 'Mee question type cheyandi...' : 'Ask Arise AI anything...'}
          aria-label="Ask Arise AI"
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            background: isDark ? '#0B162C' : '#F8FAFC',
            color: 'var(--text-main)',
            fontSize: '0.82rem',
            outline: 'none'
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          aria-label="Send message to Arise AI"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            border: 'none',
            background: 'linear-gradient(135deg, #DDD6FE 0%, #C4B5FD 100%)',
            color: '#2A1C14',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: !input.trim() || isSending ? 'not-allowed' : 'pointer',
            opacity: !input.trim() || isSending ? 0.55 : 1,
            flexShrink: 0
          }}
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
};
