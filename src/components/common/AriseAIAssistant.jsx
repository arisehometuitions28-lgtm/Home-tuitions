import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, X, ArrowRight, PhoneCall, Bot } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getApiBaseUrl } from '../../services/backendApi';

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
        ? 'Arise Home Tuitions lo Tutor registration 100% Free. Meeru Offline Home Tuition, Online Tuition, leda Both select chesi register avvochu.'
        : 'Tutor registration is 100% Free! You can choose Offline Home Tuition, Online Tuition, or Both (Offline & Online) on the Tutor Register page.',
      actions: [{ type: 'REGISTER_TUTOR', label: 'Register as Tutor' }]
    };
  }
  if (/(demo|book|fee|city|vizag|visakhapatnam|vijayawada|guntur|tirupati)/i.test(lower)) {
    return {
      reply: isTe
        ? 'Visakhapatnam & Vizianagaram lo verified 1-on-1 offline home tutors unnaru. Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry kosam Online & Enquiries unnay. Free Demo book cheyandi leda +91 6300522644 ki call cheyandi.'
        : 'Active 1-on-1 offline home tutors are available in Visakhapatnam & Vizianagaram, with Online Home Tuition & Enquiries across Vijayawada, Guntur, Tirupati, Kakinada & Rajahmundry. Call +91 6300522644 or Book a Free Demo!',
      actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }, { type: 'CALL', label: 'Call +91 6300522644' }]
    };
  }
  return {
    reply: isTe
      ? 'Namaste! Free Demo class, Tutor registration (Offline/Online), leda subject doubts gurinchi adagandi. Direct help kosam +91 6300522644 ki call cheyandi.'
      : 'Ask me about booking a Free Demo, Tutor registration (Offline/Online), AP city coverage, or any Maths/Science concept. Direct help: +91 6300522644.',
    actions: [{ type: 'BOOK_DEMO', label: 'Book Free Demo' }]
  };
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
      text: 'Hi! I am **Arise AI Assistant**. Ask me about 1-on-1 Home Tuition (Offline / Online), Free Demo booking, Tutor registration, or any school/Inter subject doubt!',
      actions: [
        { type: 'BOOK_DEMO', label: 'Book Free Demo' },
        { type: 'REGISTER_TUTOR', label: 'Register as Tutor' }
      ]
    }
  ]);

  const scrollRef = useRef(null);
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
    else if (act.type === 'CALL') window.location.href = 'tel:+916300522644';
  };

  const sendMessage = async (textOverride = null) => {
    const query = (textOverride ?? input).trim();
    if (!query || isSending) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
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
        setMessages(prev => [
          ...prev,
          {
            id: `a-${Date.now()}`,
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
      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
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
      aria-label="Arise AI Assistant"
      style={{
        width: 'min(360px, calc(100vw - 24px))',
        height: 'min(490px, calc(100vh - 150px))',
        borderRadius: '18px',
        background: isDark ? '#0F1D38' : '#FFFFFF',
        border: isDark ? '1.5px solid rgba(99, 102, 241, 0.45)' : '1.5px solid #CBD5E1',
        boxShadow: '0 20px 50px rgba(15, 23, 42, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '12px 14px',
          background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Bot size={18} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '4px' }}>
              Arise AI Assistant <Sparkles size={13} color="#fde047" />
            </div>
            <div style={{ fontSize: '0.68rem', opacity: 0.9 }}>
              Instant Tuition & Academic Helper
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
            aria-label="Close AI Assistant"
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
              maxWidth: '88%',
              padding: '10px 12px',
              borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
              background: m.role === 'user'
                ? 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)'
                : (isDark ? '#162442' : '#FFFFFF'),
              color: m.role === 'user' ? '#FFFFFF' : 'var(--text-main)',
              border: m.role === 'user' ? 'none' : '1px solid var(--border-subtle)',
              fontSize: '0.8rem',
              lineHeight: 1.5,
              whiteSpace: 'pre-line',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)'
            }}
          >
            {m.text}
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
          <div style={{ alignSelf: 'flex-start', fontSize: '0.76rem', color: 'var(--text-muted)', padding: '4px 8px' }}>
            Arise AI is thinking...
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
          aria-label="Ask Arise AI Assistant"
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
            background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
            color: '#FFFFFF',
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
