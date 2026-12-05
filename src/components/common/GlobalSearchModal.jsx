import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { Search, X, User, GraduationCap, FileText, ArrowRight } from 'lucide-react';
import { Badge } from './Badge';

export const GlobalSearchModal = ({ isOpen, onClose, onSelectResult }) => {
  const [query, setQuery] = useState('');
  const { students, tutors, tuitionRequests, tuitions } = useData();

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setQuery(''), 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const searchResults = useMemo(() => {
    if (!query.trim() || query.length < 2) return [];

    const q = query.toLowerCase().trim();
    const results = [];

    // Search Students
    students.forEach(s => {
      if (
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.classGrade.toLowerCase().includes(q) ||
        s.areaLocality.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'STUDENT',
          id: s.id,
          title: s.name,
          subtitle: `${s.classGrade} (${s.board}) • ${s.areaLocality} • ${s.phone}`,
          status: s.status,
          raw: s
        });
      }
    });

    // Search Tutors
    tutors.forEach(t => {
      if (
        t.fullName.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.phone.includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.subjects.some(sub => sub.toLowerCase().includes(q)) ||
        t.preferredAreas.some(area => area.toLowerCase().includes(q))
      ) {
        results.push({
          type: 'TUTOR',
          id: t.id,
          title: t.fullName,
          subtitle: `${t.qualification} • ${t.subjects.slice(0, 2).join(', ')} • Rating: ⭐${t.rating}`,
          status: t.verificationStatus,
          raw: t
        });
      }
    });

    // Search Tuition Requests
    tuitionRequests.forEach(r => {
      if (
        r.id.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.studentName.toLowerCase().includes(q) ||
        r.classGrade.toLowerCase().includes(q) ||
        r.areaLocality.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'TUITION_REQUEST',
          id: r.id,
          title: `Request ${r.id}: ${r.subject} (${r.classGrade})`,
          subtitle: `Student: ${r.studentName} • ${r.areaLocality} • Budget: ${r.expectedMonthlyBudget}`,
          status: r.status,
          raw: r
        });
      }
    });

    // Search Active Tuitions
    tuitions.forEach(p => {
      if (
        p.id.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        p.studentName.toLowerCase().includes(q) ||
        p.tutorName.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'TUITION',
          id: p.id,
          title: `Program ${p.id}: ${p.subject}`,
          subtitle: `${p.studentName} ↔ ${p.tutorName} • ${p.progressPercent}% Completed`,
          status: p.status,
          raw: p
        });
      }
    });

    return results.slice(0, 10);
  }, [query, students, tutors, tuitionRequests, tuitions]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '650px', background: 'var(--bg-surface-glass-heavy)' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Search size={20} color="var(--primary)" />
          <input
            id="globalsearchmodal-search-students-tutors-tuition-i" name="searchStudentsTutorsTuitionI"
            type="text"
            placeholder="Search students, tutors, tuition IDs (e.g. TUI-2026-00101), phone, subjects..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '1.05rem',
              color: 'var(--text-main)'
            }}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={16} />
            </button>
          )}
          <span className="kbd-shortcut">ESC</span>
        </div>

        <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '12px 16px' }}>
          {query.trim().length < 2 ? (
            <div style={{ padding: '36px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.9rem', marginBottom: '8px' }}>Type at least 2 characters to search across everything in the system.</p>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <span className="badge badge-neutral">Class 10</span>
                <span className="badge badge-neutral">Mathematics</span>
                <span className="badge badge-neutral">Physics</span>
                <span className="badge badge-neutral">MVP Colony</span>
                <span className="badge badge-neutral">Madhurawada</span>
              </div>
            </div>
          ) : searchResults.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p>No results found matching "<strong>{query}</strong>"</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', padding: '4px 8px' }}>
                Found {searchResults.length} Results
              </div>
              {searchResults.map((item) => (
                <div
                  key={`${item.type}-${item.id}`}
                  onClick={() => {
                    if (onSelectResult) onSelectResult(item);
                    onClose();
                  }}
                  style={{
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--card-bg)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.backgroundColor = 'var(--card-hover-bg)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border-subtle)';
                    e.currentTarget.style.backgroundColor = 'var(--card-bg)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      background: item.type === 'STUDENT' ? 'rgba(99, 102, 241, 0.15)' : item.type === 'TUTOR' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: item.type === 'STUDENT' ? 'var(--primary)' : item.type === 'TUTOR' ? 'var(--accent-emerald)' : 'var(--accent-amber)'
                    }}>
                      {item.type === 'STUDENT' ? <GraduationCap size={18} /> : item.type === 'TUTOR' ? <User size={18} /> : <FileText size={18} />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {item.title}
                        <Badge status={item.status} />
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={16} color="var(--text-muted)" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
