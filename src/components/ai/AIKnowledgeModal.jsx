// Arise Tutor — AI Approved Knowledge Base & Platform Guide Modal (Phase 6)
import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Search, HelpCircle, BookOpen, ShieldCheck, CheckCircle } from 'lucide-react';
import { queryApprovedKnowledgeBase, APPROVED_KNOWLEDGE_ARTICLES } from '../../services/ai/aiKnowledgeService';

export const AIKnowledgeModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const res = queryApprovedKnowledgeBase(query);
    setSearchResult(res);
  };

  const handleQuickTopic = (topicQuery) => {
    setQuery(topicQuery);
    const res = queryApprovedKnowledgeBase(topicQuery);
    setSearchResult(res);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Arise Tutor AI Platform Guide">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', margin: 0 }}>
          Ask any question about how Arise Tutor works. Answers are verified and derived strictly from approved platform policies.
        </p>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px' }}>
          <input
            id="aiknowledgemodal-e-g-how-do-i-request-a-tutor-wha" name="eGHowDoIRequestATutorWha"
            type="text"
            className="form-control"
            placeholder="e.g. How do I request a tutor? What is the refund policy?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={16} /> Search
          </button>
        </form>

        {/* Quick Topics */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', alignSelf: 'center' }}>Popular:</span>
          {APPROVED_KNOWLEDGE_ARTICLES.slice(0, 4).map(art => (
            <button
              key={art.id}
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleQuickTopic(art.topic)}
              style={{ fontSize: '0.74rem', padding: '4px 8px' }}
            >
              {art.topic}
            </button>
          ))}
        </div>

        {searchResult && (
          <div style={{
            padding: '16px 18px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(6, 13, 26, 0.45)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.9rem',
            lineHeight: 1.6,
            whiteSpace: 'pre-line'
          }}>
            {searchResult.topic && (
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '6px', textTransform: 'uppercase' }}>
                {searchResult.topic}
              </div>
            )}
            {searchResult.answer}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};
