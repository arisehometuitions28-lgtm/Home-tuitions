import React, { useState, useEffect, useRef } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Search,
  X,
  GraduationCap,
  UserCheck,
  Calendar,
  MessageSquare,
  CreditCard,
  Settings,
  FileText,
  PlusCircle,
  Sun,
  Moon,
  LogOut,
  ArrowRight,
  Shield,
  HelpCircle,
  Sparkles
} from 'lucide-react';

export const CommandPalette = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const { students, tutors, tuitionRequests, tuitions } = useData();
  const { currentRole, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        setQuery('');
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Define static quick actions
  const quickActions = [
    {
      id: 'act-find-tutor',
      title: 'Find a Tutor (Search & Filters)',
      category: 'Navigation',
      icon: Search,
      action: () => onNavigate('FIND_TUTOR')
    },
    {
      id: 'act-new-req',
      title: 'Post New Tuition Requirement',
      category: 'Actions',
      icon: PlusCircle,
      action: () => onNavigate('NEW_REQUEST')
    },
    {
      id: 'act-calendar',
      title: 'Open Class Schedule & Calendar',
      category: 'Navigation',
      icon: Calendar,
      action: () => onNavigate('CALENDAR')
    },
    {
      id: 'act-messages',
      title: 'Open Direct Messages',
      category: 'Navigation',
      icon: MessageSquare,
      action: () => onNavigate('MESSAGES')
    },
    {
      id: 'act-billing',
      title: 'Manage Subscription & Invoices',
      category: 'Billing',
      icon: CreditCard,
      action: () => onNavigate('BILLING')
    },
    {
      id: 'act-support',
      title: 'Raise Support Ticket / Complaint',
      category: 'Support',
      icon: HelpCircle,
      action: () => onNavigate('SUPPORT')
    },
    {
      id: 'act-settings',
      title: 'Account Settings & Preferences',
      category: 'System',
      icon: Settings,
      action: () => onNavigate('SETTINGS')
    },
    {
      id: 'act-theme',
      title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
      category: 'Preferences',
      icon: theme === 'dark' ? Sun : Moon,
      action: () => toggleTheme()
    }
  ];

  // Search through students, tutors, tuition IDs
  const searchResults = [];
  const q = query.toLowerCase().trim();

  if (q.length > 0) {
    // Tutors
    tutors.forEach(t => {
      if (
        t.fullName.toLowerCase().includes(q) ||
        t.subjects.some(s => s.toLowerCase().includes(q)) ||
        t.preferredAreas.some(a => a.toLowerCase().includes(q))
      ) {
        searchResults.push({
          id: `tut-${t.id}`,
          title: t.fullName,
          subtitle: `${t.qualification} • ${t.subjects.join(', ')} • Rating: ⭐${t.rating}`,
          category: 'Educator',
          icon: UserCheck,
          action: () => {
            onNavigate('TUTOR_DETAIL', t);
          }
        });
      }
    });

    // Students (for Admin)
    if (currentRole === 'ADMIN') {
      students.forEach(s => {
        if (s.name.toLowerCase().includes(q) || s.classGrade.toLowerCase().includes(q)) {
          searchResults.push({
            id: `stu-${s.id}`,
            title: s.name,
            subtitle: `${s.classGrade} (${s.board}) • ${s.areaLocality}`,
            category: 'Student',
            icon: GraduationCap,
            action: () => onNavigate('STUDENT_DETAIL', s)
          });
        }
      });
    }

    // Tuition Requests
    tuitionRequests.forEach(r => {
      if (r.id.toLowerCase().includes(q) || r.subject.toLowerCase().includes(q)) {
        searchResults.push({
          id: `req-${r.id}`,
          title: `${r.id}: ${r.classGrade} ${r.subject}`,
          subtitle: `Student: ${r.studentName} • Status: ${r.status}`,
          category: 'Tuition Requirement',
          icon: FileText,
          action: () => onNavigate('REQUEST_DETAIL', r)
        });
      }
    });
  }

  const allItems = q.length > 0 ? searchResults : quickActions;

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (allItems.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + allItems.length) % (allItems.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allItems[selectedIndex]) {
        allItems[selectedIndex].action();
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ alignItems: 'flex-start', paddingTop: '12vh' }}>
      <div
        className="glass-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '620px',
          padding: '0',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: '0 25px 60px rgba(0,0,0,0.55)',
          border: '1px solid var(--border-light)'
        }}
      >
        {/* Search Input Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '16px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface-elevated)'
        }}>
          <Search size={20} color="var(--primary)" />
          <input
            id="commandpalette-type-a-command-or-search-student" name="typeACommandOrSearchStudent"
            ref={inputRef}
            type="text"
            className="input-field"
            placeholder="Type a command or search students, tutors, classes..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            style={{
              background: 'transparent',
              border: 'none',
              padding: '0',
              fontSize: '1rem',
              boxShadow: 'none'
            }}
          />
          <button
            onClick={onClose}
            className="btn btn-ghost btn-icon"
            style={{ padding: '4px' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Results / Commands List */}
        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '10px' }}>
          {allItems.length > 0 ? (
            allItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: isSelected ? 'var(--primary-light)' : 'transparent',
                    color: isSelected ? 'var(--text-main)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.1s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      background: isSelected ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                      color: isSelected ? '#ffffff' : 'var(--text-muted)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={16} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 'var(--radius-full)', background: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                      {item.category}
                    </span>
                    {isSelected && <ArrowRight size={14} color="var(--primary)" />}
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              No matches found for "{query}". Try searching for Mathematics, Physics, or an educator name.
            </div>
          )}
        </div>

        {/* Command Palette Footer */}
        <div style={{
          padding: '10px 20px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.74rem',
          color: 'var(--text-muted)',
          background: 'var(--bg-surface-glass)'
        }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <span><strong style={{ color: 'var(--text-main)' }}>↑↓</strong> Navigate</span>
            <span><strong style={{ color: 'var(--text-main)' }}>↵</strong> Select</span>
            <span><strong style={{ color: 'var(--text-main)' }}>ESC</strong> Close</span>
          </div>
          <span>Arise Tutor Command OS</span>
        </div>
      </div>
    </div>
  );
};
