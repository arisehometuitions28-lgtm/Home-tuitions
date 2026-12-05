import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  FileText,
  PlusCircle,
  Trash2,
  Mail,
  MapPin,
  BookOpen,
  HelpCircle,
  Globe
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const AdminCMSView = () => {
  const { cmsData, updateCMSData } = useData();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('SUBJECTS');
  const [isAddSubjectModalOpen, setIsAddSubjectModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', category: 'STEM' });

  const subjects = cmsData?.subjects || [];
  const boards = cmsData?.boards || [];
  const locations = cmsData?.locations || [];
  const emailTemplates = cmsData?.emailNotificationTemplates || [];
  const faqItems = cmsData?.faqItems || [];

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubject.name.trim()) return;

    const created = {
      id: `SUBJ-${Date.now().toString().slice(-4)}`,
      name: newSubject.name.trim(),
      category: newSubject.category,
      popular: true,
      activeTutorsCount: 1
    };

    updateCMSData('subjects', [...subjects, created]);
    toast.success(`Published new academic subject: ${created.name}`);
    setIsAddSubjectModalOpen(false);
    setNewSubject({ name: '', category: 'STEM' });
  };

  const handleDeleteSubject = (subjId) => {
    const updated = subjects.filter(s => s.id !== subjId);
    updateCMSData('subjects', updated);
    toast.info("Removed subject from public directory.");
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={24} color="var(--primary)" />
            Admin CMS & Academic Taxonomy Engine
          </h1>
          <p className="dashboard-subtitle">
            Section 48: Configure standardized academic disciplines, boards, geographic hubs, email notification templates, and FAQ content.
          </p>
        </div>
      </div>

      {/* CMS Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { id: 'SUBJECTS', label: 'Academic Subjects', icon: BookOpen, count: subjects.length },
          { id: 'BOARDS', label: 'Curriculum Boards', icon: Globe, count: boards.length },
          { id: 'LOCATIONS', label: 'Geographic Hubs', icon: MapPin, count: locations.length },
          { id: 'TEMPLATES', label: 'Email Templates', icon: Mail, count: emailTemplates.length },
          { id: 'FAQ', label: 'FAQ Database', icon: HelpCircle, count: faqItems.length }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab(tab.id)}
              style={{ gap: '6px' }}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              <span style={{
                background: activeTab === tab.id ? 'rgba(255,255,255,0.25)' : 'var(--border-subtle)',
                padding: '1px 6px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.7rem'
              }}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 1. SUBJECTS CMS */}
      {activeTab === 'SUBJECTS' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Standardized Subject Taxonomy</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Used by student request wizard and educator matching algorithms</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setIsAddSubjectModalOpen(true)}>
              <PlusCircle size={14} /> Add Academic Discipline
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
            {subjects.map(s => (
              <div
                key={s.id}
                style={{
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{s.name}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Category: {s.category} • {s.activeTutorsCount} Verified Tutors
                  </div>
                </div>
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => handleDeleteSubject(s.id)}
                  title="Remove subject"
                  style={{ color: '#ef4444' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. CURRICULUM BOARDS CMS */}
      {activeTab === 'BOARDS' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>Configured Curriculum Frameworks</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {boards.map(b => (
              <div
                key={b.id}
                style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <strong>{b.name}</strong>
                  <div style={{ fontSize: '0.74rem', color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>CODE: {b.id}</div>
                </div>
                <span className="badge badge-neutral">{b.country}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. LOCATIONS CMS */}
      {activeTab === 'LOCATIONS' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>Supported Metropolitan Geographies</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {locations.map((loc, i) => (
              <div key={i} style={{ background: 'var(--bg-surface-elevated)', padding: '16px', borderRadius: 'var(--radius-lg)' }}>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '8px' }}>
                  {loc.city}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {loc.areas.map(a => (
                    <span key={a} style={{ fontSize: '0.76rem', padding: '2px 8px', borderRadius: 'var(--radius-sm)', background: 'var(--card-bg)', border: '1px solid var(--border-subtle)' }}>
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. EMAIL NOTIFICATION TEMPLATES CMS (Section 49) */}
      {activeTab === 'TEMPLATES' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>Transactional Email & Notification Pipeline</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            Section 49: Standardized lifecycle communication templates for automated event dispatches.
          </p>

          <table className="data-table">
            <thead>
              <tr>
                <th>Template ID</th>
                <th>Notification Headline</th>
                <th>System Trigger Event</th>
                <th>Pipeline Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {emailTemplates.map(tmpl => (
                <tr key={tmpl.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>{tmpl.id}</td>
                  <td><strong>{tmpl.name}</strong></td>
                  <td>{tmpl.trigger}</td>
                  <td><span className="badge badge-success">{tmpl.status}</span></td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => toast.info(`Previewed template ${tmpl.id}`)}
                    >
                      Test Send
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. FAQ CMS */}
      {activeTab === 'FAQ' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '16px' }}>Knowledge Base Articles</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {faqItems.map((item, idx) => (
              <div key={idx} style={{ background: 'var(--bg-surface-elevated)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
                <span className="badge badge-primary" style={{ marginBottom: '6px' }}>{item.category}</span>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', margin: '4px 0' }}>{item.question}</div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{item.answer}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Subject Modal */}
      {isAddSubjectModalOpen && (
        <Modal
          isOpen={isAddSubjectModalOpen}
          onClose={() => setIsAddSubjectModalOpen(false)}
          title="Add New Academic Subject"
          maxWidth="460px"
        >
          <form onSubmit={handleAddSubject}>
            <div className="form-group">
              <label htmlFor="admincmsview-subject-name" className="form-label">Subject Name *</label>
              <input
                id="admincmsview-subject-name" name="subjectName"
                type="text"
                className="input-field"
                placeholder="e.g. Applied Psychology / Robotics"
                value={newSubject.name}
                onChange={(e) => setNewSubject(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="admincmsview-category" className="form-label">Category</label>
              <select
                id="admincmsview-category" name="category"
                className="input-field"
                value={newSubject.category}
                onChange={(e) => setNewSubject(prev => ({ ...prev, category: e.target.value }))}
              >
                <option value="STEM">STEM (Science, Tech, Engineering, Math)</option>
                <option value="Languages">Languages & Linguistics</option>
                <option value="Commerce">Commerce & Economics</option>
                <option value="Humanities">Humanities & Social Sciences</option>
                <option value="Technology">Technology & Coding</option>
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setIsAddSubjectModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Publish Subject</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
