// Arise Tutor — AI Flashcards & Active Recall Practice View (Phase 6)
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  RotateCw,
  Plus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Sparkles,
  BookOpen,
  Award
} from 'lucide-react';
import { Badge } from '../common/Badge';

export const AIFlashcardsView = () => {
  const { currentUser } = useAuth();
  const {
    aiFlashcardDecks = [],
    generateAIFlashcards,
    toggleCardMastered
  } = useData();
  const toast = useToast();

  const [activeDeckIndex, setActiveDeckIndex] = useState(0);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isGenModalOpen, setIsGenModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // New deck form
  const [genSubject, setGenSubject] = useState('Science');
  const [genTopic, setGenTopic] = useState('Acids, Bases & Salts');
  const [genCount, setGenCount] = useState(4);

  const activeDeck = aiFlashcardDecks[activeDeckIndex] || aiFlashcardDecks[0];
  const currentCard = activeDeck?.cards?.[currentCardIndex] || activeDeck?.cards?.[0];
  const totalCards = activeDeck?.cards?.length || 0;
  const masteredCount = (activeDeck?.cards || []).filter(c => c.mastered).length;

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentCardIndex(prev => (prev + 1) % (totalCards || 1));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentCardIndex(prev => (prev - 1 + (totalCards || 1)) % (totalCards || 1));
  };

  const handleShuffle = () => {
    setIsFlipped(false);
    setCurrentCardIndex(Math.floor(Math.random() * (totalCards || 1)));
    toast.info('Cards shuffled');
  };

  const handleGenerateDeck = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      await generateAIFlashcards({
        user: currentUser,
        subject: genSubject,
        topic: genTopic,
        count: parseInt(genCount, 10),
        difficulty: 'MEDIUM'
      });
      setIsGenModalOpen(false);
      setActiveDeckIndex(0);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      toast.success(`Generated flashcard deck for ${genTopic}!`);
    } catch (err) {
      toast.error(err.message || 'Failed to generate flashcards');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div>
      {/* Banner */}
      <div className="glass-panel" style={{
        padding: '24px 28px',
        marginBottom: '24px',
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12) 0%, rgba(245, 158, 11, 0.08) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-primary">Active Recall Studio</span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Spaced Repetition & Cognitive Retrieval</span>
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px' }}>
            AI Curriculum Flashcards
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
            Reinforce definitions, boundary conditions, and chemical formulas through active recall.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => setIsGenModalOpen(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={16} /> Generate New Deck
        </button>
      </div>

      {/* Deck Selector Tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', marginBottom: '20px' }}>
        {aiFlashcardDecks.map((deck, idx) => {
          const isSelected = idx === activeDeckIndex;
          return (
            <button
              key={deck.deckId}
              onClick={() => {
                setActiveDeckIndex(idx);
                setCurrentCardIndex(0);
                setIsFlipped(false);
              }}
              style={{
                padding: '10px 16px',
                borderRadius: 'var(--radius-md)',
                background: isSelected ? 'var(--primary-subtle)' : 'var(--bg-card)',
                border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border-subtle)'}`,
                color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                fontSize: '0.88rem',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'var(--transition-fast)'
              }}
            >
              {deck.topic} ({deck.cardCount || deck.cards?.length || 0})
            </button>
          );
        })}
      </div>

      {activeDeck && currentCard ? (
        <div style={{ maxWidth: '680px', margin: '0 auto' }}>
          {/* Deck Meta */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Card <strong>{currentCardIndex + 1}</strong> of <strong>{totalCards}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600 }}>
                {masteredCount} of {totalCards} Mastered
              </span>
            </div>
          </div>

          {/* Interactive Flip Card Container */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            style={{
              minHeight: '320px',
              borderRadius: '24px',
              padding: '36px 32px',
              background: isFlipped
                ? 'linear-gradient(135deg, rgba(2, 132, 199, 0.22) 0%, rgba(13, 32, 64, 0.85) 100%)'
                : 'linear-gradient(135deg, rgba(13, 32, 64, 0.85) 0%, rgba(6, 13, 26, 0.95) 100%)',
              border: `1px solid ${isFlipped ? 'var(--primary)' : 'var(--border-light)'}`,
              boxShadow: isFlipped ? '0 12px 36px var(--primary-glow)' : '0 10px 30px rgba(0,0,0,0.4)',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              transform: isFlipped ? 'translateY(-2px)' : 'none'
            }}
          >
            {/* Top Indicator */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-primary" style={{ fontSize: '0.74rem' }}>
                {isFlipped ? 'Answer & Explanation' : 'Concept / Question'}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <RotateCw size={12} /> Click to flip
              </span>
            </div>

            {/* Content Text */}
            <div style={{ textAlign: 'center', padding: '24px 8px' }}>
              <h2 style={{
                fontSize: isFlipped ? '1.15rem' : '1.35rem',
                fontWeight: 700,
                lineHeight: 1.5,
                margin: '0 0 12px',
                color: 'var(--text-primary)'
              }}>
                {isFlipped ? currentCard.back : currentCard.front}
              </h2>

              {isFlipped && currentCard.explanation && (
                <div style={{
                  fontSize: '0.88rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                  marginTop: '12px',
                  padding: '10px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(2, 132, 199, 0.1)',
                  display: 'inline-block'
                }}>
                  💡 {currentCard.explanation}
                </div>
              )}
            </div>

            {/* Bottom Actions on Card */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCardMastered(activeDeck.deckId, currentCard.id);
                  toast.success(currentCard.mastered ? 'Card moved to review' : 'Marked as mastered!');
                }}
                className={`btn btn-sm ${currentCard.mastered ? 'btn-primary' : 'btn-secondary'}`}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem' }}
              >
                <CheckCircle2 size={14} color={currentCard.mastered ? '#fff' : 'var(--color-success)'} />
                {currentCard.mastered ? 'Mastered' : 'Mark as Mastered'}
              </button>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {activeDeck.subject}
              </span>
            </div>
          </div>

          {/* Navigation Controls */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '14px', marginTop: '24px' }}>
            <button
              className="btn btn-secondary"
              onClick={handlePrev}
              style={{ padding: '10px 16px' }}
            >
              <ChevronLeft size={18} /> Prev
            </button>
            <button
              className="btn btn-secondary"
              onClick={handleShuffle}
              title="Shuffle"
              style={{ padding: '10px 16px' }}
            >
              <Shuffle size={18} />
            </button>
            <button
              className="btn btn-primary"
              onClick={handleNext}
              style={{ padding: '10px 18px' }}
            >
              Next <ChevronRight size={18} />
            </button>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '48px 16px' }}>
          <BookOpen size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
          <h3>No Flashcards Available</h3>
        </div>
      )}

      {/* Generate Flashcard Modal */}
      {isGenModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h2>Generate AI Flashcards</h2>
              <button className="modal-close-btn" onClick={() => setIsGenModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleGenerateDeck} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label htmlFor="aiflashcardsview-subject" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Subject
                </label>
                <select
                  id="aiflashcardsview-subject" name="subject"
                  className="form-control"
                  value={genSubject}
                  onChange={(e) => setGenSubject(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value="Science">Science (Physics & Chemistry)</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Biology">Biology</option>
                  <option value="Social Studies">Social Studies</option>
                </select>
              </div>

              <div>
                <label htmlFor="aiflashcardsview-topic-or-key-concept" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Topic or Key Concept
                </label>
                <input
                  id="aiflashcardsview-topic-or-key-concept" name="topicOrKeyConcept"
                  type="text"
                  className="form-control"
                  value={genTopic}
                  onChange={(e) => setGenTopic(e.target.value)}
                  placeholder="e.g. Periodic Classification, Newton's Laws"
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label htmlFor="aiflashcardsview-number-of-cards" style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
                  Number of Cards
                </label>
                <select
                  id="aiflashcardsview-number-of-cards" name="numberOfCards"
                  className="form-control"
                  value={genCount}
                  onChange={(e) => setGenCount(e.target.value)}
                  style={{ width: '100%' }}
                >
                  <option value={4}>4 Cards</option>
                  <option value={6}>6 Cards</option>
                  <option value={8}>8 Cards</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsGenModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isGenerating}>
                  {isGenerating ? 'Generating...' : 'Generate Deck'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
