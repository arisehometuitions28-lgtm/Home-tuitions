// Arise Tutor — AI Tutor & Homework Learning Interface (Phase 6)
import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  Sparkles,
  Send,
  Plus,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  Paperclip,
  Lightbulb,
  BookOpen,
  GraduationCap,
  HelpCircle,
  Award,
  Zap,
  Globe,
  Sliders,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  Info
} from 'lucide-react';
import { AI_LANGUAGES, AI_EXPLANATION_LEVELS, AI_TUTOR_MODES } from '../../services/ai/aiConfig';
import { wrapDocumentContentSafely } from '../../services/ai/aiSafetyService';
import { AIFeedbackModal } from './AIFeedbackModal';
import { AIProviderConfigModal } from './AIProviderConfigModal';

export const AIChatInterface = ({ initialSubject = 'Mathematics', initialTopic = '', onNavigateTab }) => {
  const { currentUser } = useAuth();
  const {
    aiConversations = [],
    aiMessages = [],
    aiConfig,
    updateAIConfig,
    sendAIMessage,
    createAIConversation,
    deleteAIConversation,
    submitAIFeedback
  } = useData();
  const toast = useToast();

  const [activeConversationId, setActiveConversationId] = useState(() => {
    return aiConversations[0]?.id || null;
  });

  const [inputPrompt, setInputPrompt] = useState('');
  const [selectedMode, setSelectedMode] = useState('EXPLAIN');
  const [selectedLevel, setSelectedLevel] = useState('STANDARD');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isSending, setIsSending] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const [feedbackTargetMessage, setFeedbackTargetMessage] = useState(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [attachedDocName, setAttachedDocName] = useState(null);
  const [attachedDocText, setAttachedDocText] = useState('');

  const messagesEndRef = useRef(null);

  // Active conversation
  const activeConversation = aiConversations.find(c => c.id === activeConversationId) || aiConversations[0];
  const activeSubject = activeConversation?.subject || initialSubject;
  const activeTopic = activeConversation?.topic || initialTopic || 'Curriculum Overview';

  // Filter messages for active conversation
  const currentMessages = aiMessages.filter(m => m.conversationId === activeConversation?.id);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages, isSending]);

  const handleCreateNewConversation = () => {
    const newConv = createAIConversation({
      studentId: currentUser?.id || 'STU-1001',
      subject: activeSubject,
      topic: 'New Study Topic',
      title: `${activeSubject}: Quick Session`
    });
    setActiveConversationId(newConv.id);
    toast.success('Started a fresh learning thread');
  };

  const handleSendMessage = async (customPrompt = null) => {
    const promptToSend = customPrompt || inputPrompt;
    if (!promptToSend.trim() && !attachedDocText) return;

    let fullPrompt = promptToSend.trim();
    if (attachedDocText) {
      fullPrompt = `${wrapDocumentContentSafely(attachedDocText)}\n\n${fullPrompt || 'Please explain and guide me through the problem above step-by-step.'}`;
    }

    let targetConvId = activeConversation?.id;
    if (!targetConvId) {
      const created = createAIConversation({
        studentId: currentUser?.id || 'STU-1001',
        subject: activeSubject,
        topic: activeTopic,
        title: promptToSend.slice(0, 30) + '...'
      });
      targetConvId = created.id;
      setActiveConversationId(created.id);
    }

    setInputPrompt('');
    setAttachedDocName(null);
    setAttachedDocText('');
    setIsSending(true);

    try {
      const response = await sendAIMessage({
        user: currentUser,
        conversationId: targetConvId,
        prompt: fullPrompt,
        mode: selectedMode,
        level: selectedLevel,
        language: selectedLanguage,
        subject: activeSubject,
        topic: activeTopic
      });

      if (!response.success) {
        toast.error(response.error || 'Failed to process learning query');
      }
    } catch (e) {
      toast.error('AI Tutor is temporarily unavailable. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const handleAttachSampleProblem = () => {
    const sample = `[Sample Homework Problem]
A motor boat whose speed is 18 km/h in still water takes 1 hour more to go 24 km upstream than to return downstream to the same spot. Find the speed of the stream.`;
    setAttachedDocName('NCERT_Exercise_4.3_Problem.txt');
    setAttachedDocText(sample);
    toast.info('Attached sample textbook problem with security sandbox');
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  return (
    <div className="glass-panel" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 160px)', minHeight: '620px' }}>
      {/* Top Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        background: 'rgba(6, 13, 26, 0.4)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--ocean-500) 0%, var(--saffron-500) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)'
          }}>
            <Sparkles size={20} color="#fff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                Arise AI Learning Companion
              </h2>
              <span className="badge badge-primary" style={{ fontSize: '0.72rem', padding: '3px 8px' }}>
                {aiConfig?.provider === 'mock' ? 'Dev Sandbox' : aiConfig?.model || 'Production LLM'}
              </span>
            </div>
            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {activeSubject} • {activeTopic}
            </p>
          </div>
        </div>

        {/* Controls: Mode, Level, Language & Provider Settings */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {/* Socratic indicator toggle */}
          <button
            type="button"
            className={`btn btn-sm ${selectedMode === 'SOCRATIC' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSelectedMode(selectedMode === 'SOCRATIC' ? 'EXPLAIN' : 'SOCRATIC')}
            title="Socratic inquiry guides you with questions rather than just answers"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <HelpCircle size={14} />
            Socratic Mode
          </button>

          {/* Mode Selector */}
          <select
            id="aichatinterface-selectedmode" name="selectedmode"
            className="form-control"
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            style={{ fontSize: '0.82rem', padding: '6px 10px', height: 'auto' }}
          >
            {AI_TUTOR_MODES.map(m => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>

          {/* Level Selector */}
          <select
            id="aichatinterface-selectedlevel" name="selectedlevel"
            className="form-control"
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            style={{ fontSize: '0.82rem', padding: '6px 10px', height: 'auto' }}
          >
            {AI_EXPLANATION_LEVELS.map(l => (
              <option key={l.id} value={l.id}>{l.label} Level</option>
            ))}
          </select>

          {/* Language Selector */}
          <select
            id="aichatinterface-selectedlanguage" name="selectedlanguage"
            className="form-control"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            style={{ fontSize: '0.82rem', padding: '6px 10px', height: 'auto' }}
          >
            {AI_LANGUAGES.map(lang => (
              <option key={lang.id} value={lang.id}>{lang.native} ({lang.label})</option>
            ))}
          </select>

          {/* Config Gear */}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setIsConfigModalOpen(true)}
            title="Configure AI Provider & Sandbox Parameters"
            style={{ padding: '7px 10px' }}
          >
            <Sliders size={15} />
          </button>
        </div>
      </div>

      {/* Main Body: Left Conversations Sidebar + Right Message Stream */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left Threads Column */}
        <div style={{
          width: '260px',
          borderRight: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          background: 'rgba(6, 13, 26, 0.25)'
        }}>
          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Learning Threads
            </span>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleCreateNewConversation}
              style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Plus size={13} /> New
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {aiConversations.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '24px 8px' }}>
                No active conversations. Start a new one!
              </p>
            ) : (
              aiConversations.map(conv => (
                <div
                  key={conv.id}
                  onClick={() => setActiveConversationId(conv.id)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-sm)',
                    marginBottom: '6px',
                    cursor: 'pointer',
                    background: conv.id === activeConversation?.id ? 'var(--primary-subtle)' : 'transparent',
                    border: `1px solid ${conv.id === activeConversation?.id ? 'var(--primary)' : 'transparent'}`,
                    transition: 'var(--transition-fast)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px'
                  }}
                >
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {conv.title || conv.topic}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {conv.subject} • {conv.messageCount || 0} msgs
                    </div>
                  </div>
                  {aiConversations.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteAIConversation(conv.id);
                        if (activeConversationId === conv.id) {
                          const remaining = aiConversations.filter(c => c.id !== conv.id);
                          if (remaining[0]) setActiveConversationId(remaining[0].id);
                        }
                      }}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
                      title="Delete Thread"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Privacy badge at bottom of sidebar */}
          <div style={{ padding: '12px', borderTop: '1px solid var(--border-subtle)', background: 'rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              <ShieldCheck size={14} color="var(--color-success)" />
              Privacy-First Context Engine
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
              Zero password/payment leakage. Authorized learning data only.
            </p>
          </div>
        </div>

        {/* Right Messages Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          {/* Scrollable Message List */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {currentMessages.length === 0 ? (
              <div style={{ textAlign: 'center', margin: 'auto', maxWidth: '480px', padding: '24px' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'var(--primary-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}>
                  <Sparkles size={28} color="var(--primary)" />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '8px' }}>
                  What would you like to master today?
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '20px' }}>
                  Ask questions, upload homework problems for step-by-step guidance, or test your understanding with Socratic inquiry.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleSendMessage('Explain the discriminant in quadratic equations.')}
                  >
                    Explain Quadratic Discriminant
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleSendMessage('How do I balance redox chemical reactions?')}
                  >
                    Balancing Redox Reactions
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setSelectedMode('SOCRATIC');
                      handleSendMessage('Walk me through solving $x^2 - 5x + 6 = 0$ using guiding questions.');
                    }}
                  >
                    Socratic Inquiry Drill
                  </button>
                </div>
              </div>
            ) : (
              currentMessages.map(msg => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignSelf: msg.sender === 'USER' ? 'flex-end' : 'flex-start',
                    maxWidth: msg.sender === 'USER' ? '80%' : '88%'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '4px',
                    justifyContent: msg.sender === 'USER' ? 'flex-end' : 'flex-start'
                  }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: msg.sender === 'USER' ? 'var(--ocean-400)' : 'var(--saffron-400)' }}>
                      {msg.sender === 'USER' ? (currentUser?.name || 'You') : 'Arise AI Tutor'}
                    </span>
                    {msg.mode && msg.mode !== 'EXPLAIN' && (
                      <span className="badge badge-neutral" style={{ fontSize: '0.68rem', padding: '1px 6px' }}>
                        {msg.mode}
                      </span>
                    )}
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div
                    style={{
                      padding: '16px 20px',
                      borderRadius: msg.sender === 'USER' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      background: msg.sender === 'USER' ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.25) 0%, rgba(13, 32, 64, 0.7) 100%)' : 'rgba(13, 32, 64, 0.75)',
                      border: `1px solid ${msg.sender === 'USER' ? 'rgba(2, 132, 199, 0.35)' : 'rgba(255, 255, 255, 0.1)'}`,
                      backdropFilter: 'blur(16px)',
                      color: 'var(--text-primary)',
                      fontSize: '0.92rem',
                      lineHeight: 1.6,
                      whiteSpace: 'pre-line'
                    }}
                  >
                    {msg.content}
                  </div>

                  {/* AI Response Action Buttons */}
                  {msg.sender === 'AI' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px', marginLeft: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleCopyText(msg.content, msg.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem' }}
                        title="Copy text"
                      >
                        {copiedMsgId === msg.id ? <Check size={13} color="var(--color-success)" /> : <Copy size={13} />}
                        {copiedMsgId === msg.id ? 'Copied' : 'Copy'}
                      </button>

                      <button
                        type="button"
                        onClick={() => submitAIFeedback({ messageId: msg.id, rating: 'UP', category: 'HELPFUL' })}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: msg.feedback?.rating === 'UP' ? 'var(--color-success)' : 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.74rem'
                        }}
                        title="Helpful explanation"
                      >
                        <ThumbsUp size={13} /> Helpful
                      </button>

                      <button
                        type="button"
                        onClick={() => setFeedbackTargetMessage(msg)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: msg.feedback?.rating === 'DOWN' ? 'var(--color-error)' : 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.74rem'
                        }}
                        title="Report issue with explanation"
                      >
                        <ThumbsDown size={13} /> Report Issue
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}

            {isSending && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 18px', background: 'rgba(13, 32, 64, 0.5)', borderRadius: '14px', width: 'fit-content' }}>
                <RefreshCw size={16} className="animate-spin" color="var(--primary)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Analyzing curriculum concept and calibrating explanation...
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action Chips */}
          <div style={{
            padding: '8px 20px',
            borderTop: '1px solid var(--border-subtle)',
            background: 'rgba(6, 13, 26, 0.4)',
            display: 'flex',
            gap: '8px',
            overflowX: 'auto',
            whiteSpace: 'nowrap'
          }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => handleSendMessage('Give me a simple real-world analogy for this.')}
              style={{ fontSize: '0.78rem', padding: '4px 10px' }}
            >
              💡 Simple Analogy
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => handleSendMessage('Show me the step-by-step derivation.')}
              style={{ fontSize: '0.78rem', padding: '4px 10px' }}
            >
              📐 Step-by-Step Proof
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSelectedMode('HINT');
                handleSendMessage('Give me a hint for the next step without revealing the answer.');
              }}
              style={{ fontSize: '0.78rem', padding: '4px 10px' }}
            >
              🔍 Give a Hint
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateTab ? onNavigateTab('AI_QUIZ') : handleSendMessage('Quiz me on this concept.')}
              style={{ fontSize: '0.78rem', padding: '4px 10px' }}
            >
              📝 Diagnostic Quiz
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigateTab ? onNavigateTab('AI_FLASHCARDS') : handleSendMessage('Create flashcards for this.')}
              style={{ fontSize: '0.78rem', padding: '4px 10px' }}
            >
              📇 Flashcards
            </button>
          </div>

          {/* Attachment chip indicator if attached */}
          {attachedDocName && (
            <div style={{
              padding: '6px 20px',
              background: 'rgba(2, 132, 199, 0.1)',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
              color: 'var(--ocean-400)'
            }}>
              <span>📎 Sandboxed Document: <strong>{attachedDocName}</strong></span>
              <button
                type="button"
                onClick={() => { setAttachedDocName(null); setAttachedDocText(''); }}
                style={{ background: 'none', border: 'none', color: 'var(--color-error)', cursor: 'pointer', fontSize: '0.75rem' }}
              >
                Remove
              </button>
            </div>
          )}

          {/* Composer */}
          <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border-subtle)', background: 'rgba(6, 13, 26, 0.6)' }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleAttachSampleProblem}
                title="Attach homework problem / textbook question"
                style={{ padding: '10px 12px' }}
              >
                <Paperclip size={18} />
              </button>

              <input
                id="aichatinterface-inputprompt" name="inputprompt"
                type="text"
                className="form-control"
                placeholder={
                  selectedMode === 'SOCRATIC'
                    ? "Ask a question or state your current step (Socratic mentor active)..."
                    : "Ask your AI Tutor (e.g. 'Explain quadratic roots with an example')..."
                }
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                disabled={isSending}
                style={{ flex: 1, padding: '12px 16px', fontSize: '0.92rem' }}
              />

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSending || (!inputPrompt.trim() && !attachedDocText)}
                style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Send size={16} />
                <span>Ask AI</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      <AIFeedbackModal
        isOpen={Boolean(feedbackTargetMessage)}
        onClose={() => setFeedbackTargetMessage(null)}
        message={feedbackTargetMessage}
        onSubmitFeedback={(payload) => {
          submitAIFeedback(payload);
          toast.success('Thank you for reporting this response.');
        }}
      />

      {/* Provider Config Modal */}
      <AIProviderConfigModal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        currentConfig={aiConfig}
        onSaveConfig={(newConfig) => {
          updateAIConfig(newConfig);
          toast.success('AI Provider configuration updated');
        }}
      />
    </div>
  );
};
