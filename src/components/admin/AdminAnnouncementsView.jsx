import React, { useState } from 'react';
import {
  Megaphone,
  Plus,
  Sparkles,
  Calendar,
  Pin,
  Trash2,
  Edit2,
  CheckCircle2,
  Eye,
  EyeOff,
  Star,
  Search,
  Filter,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Check
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../common/Modal';

export const AdminAnnouncementsView = () => {
  const {
    announcements = [],
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    togglePinAnnouncement,
    toggleActiveAnnouncement,
    removePresentUpdate,
    clearAllAnnouncements,
    resetToDefaultAnnouncements
  } = useData();
  const toast = useToast();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    content: '',
    category: 'PLATFORM_LAUNCH',
    badgeText: 'Platform Release Tomorrow',
    date: 'October 16, 2026',
    isPinned: true,
    isActive: true
  });

  // Current live announcement on top banner
  const liveBanner = (announcements || []).find(a => a.isActive !== false && a.isPinned) ||
    (announcements || []).find(a => a.isActive !== false);

  const activeCount = (announcements || []).filter(a => a.isActive !== false).length;
  const pinnedCount = (announcements || []).filter(a => a.isPinned && a.isActive !== false).length;

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: '',
      subtitle: '',
      content: '',
      category: 'GENERAL',
      badgeText: 'Announcement',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      isPinned: true,
      isActive: true
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ann) => {
    setEditingId(ann.id);
    setFormData({
      title: ann.title || '',
      subtitle: ann.subtitle || '',
      content: ann.content || '',
      category: ann.category || 'PLATFORM_LAUNCH',
      badgeText: ann.badgeText || 'Update',
      date: ann.date || '',
      isPinned: !!ann.isPinned,
      isActive: ann.isActive !== false
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please enter announcement title and content.');
      return;
    }

    if (editingId) {
      updateAnnouncement(editingId, formData);
      toast.success('Announcement updated successfully!');
    } else {
      addAnnouncement(formData);
      toast.success('New announcement published to the homepage!');
    }

    setIsModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id, title) => {
    if (window.confirm(`Are you sure you want to permanently delete announcement "${title}"?\nThis will remove it completely from the database and website.`)) {
      deleteAnnouncement(id);
      toast.info('Announcement deleted successfully.');
    }
  };

  // Dedicated one-click action to remove the present update from the website
  const handleTakeDownPresentUpdate = () => {
    if (window.confirm('Remove the present active update from the website?\n\nThis will immediately take down the top banner and hide the announcements section from all visitors.')) {
      removePresentUpdate();
      toast.success('Present update taken down from the website successfully.');
    }
  };

  // Pre-seed Saraswathi Devi Avatharam quick post
  const handleQuickPostSaraswathi = () => {
    setEditingId(null);
    setFormData({
      title: 'Grand Website Release Tomorrow (2:00 PM – 3:00 PM) on Sri Saraswathi Devi Avathar of Dussehra',
      subtitle: 'Arise Home Tuitions Officially Releases Tomorrow Between 2:00 PM – 3:00 PM | Sri Saraswathi Devi Avatharam',
      content: 'On the sacred and auspicious occasion of Sri Saraswathi Devi Avathar of Dussehra, Arise Home Tuitions is officially releasing tomorrow between 2:00 PM and 3:00 PM! We bring 100% verified, face-to-face doorstep home tuition to students and parents across Visakhapatnam and Vizianagaram. Enjoy zero registration fees, background-checked mentors, and free trial demo sessions directly at your residence.',
      category: 'PLATFORM_LAUNCH',
      badgeText: 'Release Tomorrow 2:00 PM – 3:00 PM',
      date: 'Tomorrow, 2:00 PM – 3:00 PM • Dussehra Navratri',
      isPinned: true,
      isActive: true
    });
    setIsModalOpen(true);
  };

  const handleClearAll = () => {
    if (window.confirm('DANGER: Delete ALL announcements from the database?\nThis will clear all past logs and take down any announcement on the website.')) {
      clearAllAnnouncements();
      toast.info('All announcements have been removed.');
    }
  };

  const filteredAnnouncements = (announcements || []).filter(a => {
    const matchesSearch = (a.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.content || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'ALL' || a.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header" style={{ marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Megaphone size={24} color="#f59e0b" />
            Platform Updates & Announcements Manager
          </h1>
          <p className="dashboard-subtitle">
            Full administrative control over website banners, festival releases, and platform notices. Add, edit, or remove present updates instantly.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {liveBanner && (
            <button
              className="btn btn-secondary"
              onClick={handleTakeDownPresentUpdate}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: '#dc2626',
                borderColor: '#fca5a5',
                background: '#fef2f2',
                fontWeight: 700
              }}
              title="Immediately remove the current active announcement from the public website"
            >
              <XCircle size={16} />
              Remove Present Update from Website
            </button>
          )}

          <button
            className="btn btn-warning"
            onClick={handleQuickPostSaraswathi}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Sparkles size={16} />
            Post Saraswathi Devi Notice
          </button>

          <button
            className="btn btn-primary"
            onClick={handleOpenCreate}
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={16} />
            New Announcement
          </button>
        </div>
      </div>

      {/* Live Website Status Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '18px 22px',
          marginBottom: '24px',
          borderRadius: 'var(--radius-lg)',
          border: liveBanner ? '1.5px solid rgba(249, 115, 22, 0.4)' : '1px solid var(--border-subtle)',
          background: liveBanner
            ? 'linear-gradient(135deg, rgba(255, 247, 237, 0.95) 0%, rgba(254, 243, 199, 0.7) 100%)'
            : 'var(--bg-card)',
          boxShadow: liveBanner ? '0 4px 18px rgba(249, 115, 22, 0.1)' : 'var(--shadow-sm)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  background: liveBanner ? '#10b981' : '#64748b',
                  color: '#ffffff'
                }}
              >
                {liveBanner ? '🟢 Active on Website' : '⚪ Website Clean / No Live Banner'}
              </span>

              {liveBanner && (
                <span style={{ fontSize: '0.8rem', color: '#b45309', fontWeight: 700 }}>
                  Top Pinned Banner is LIVE on Homepage
                </span>
              )}
            </div>

            {liveBanner ? (
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 4px' }}>
                  {liveBanner.title}
                </h3>
                {liveBanner.subtitle && (
                  <p style={{ fontSize: '0.86rem', color: '#ea580c', fontWeight: 600, margin: 0 }}>
                    {liveBanner.subtitle}
                  </p>
                )}
              </div>
            ) : (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                No announcement is currently visible to public visitors. The homepage top banner and updates section are cleanly hidden.
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {liveBanner ? (
              <>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleOpenEdit(liveBanner)}
                  style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  <Edit2 size={13} /> Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={handleTakeDownPresentUpdate}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    background: '#dc2626',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: 700
                  }}
                >
                  <XCircle size={14} /> Remove Present Update
                </button>
              </>
            ) : (
              <button
                className="btn btn-primary btn-sm"
                onClick={handleOpenCreate}
                style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
              >
                <Plus size={14} /> Publish New Banner
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '24px' }}>
        <div className="stat-card">
          <span className="stat-card-title">Total In System</span>
          <div className="stat-card-value">{announcements.length}</div>
          <div className="stat-card-trend stat-trend-neutral">Admin database records</div>
        </div>

        <div className="stat-card">
          <span className="stat-card-title">Live on Website</span>
          <div className="stat-card-value" style={{ color: activeCount > 0 ? '#10b981' : 'var(--text-muted)' }}>
            {activeCount}
          </div>
          <div className="stat-card-trend stat-trend-up">
            {activeCount > 0 ? 'Visible to public' : 'All hidden'}
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-card-title">Featured Top Banner</span>
          <div className="stat-card-value" style={{ color: pinnedCount > 0 ? '#f59e0b' : 'var(--text-muted)' }}>
            {pinnedCount}
          </div>
          <div className="stat-card-trend stat-trend-up">
            {pinnedCount > 0 ? 'Active top bar' : 'No banner'}
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '16px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '240px' }}>
          <Search size={16} style={{ color: 'var(--text-muted)' }} />
          <input
            id="adminannouncementsview-search-announcements-by-title-or" name="searchAnnouncementsByTitleOr"
            type="text"
            placeholder="Search announcements by title or content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-main)',
              fontSize: '0.88rem'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={15} color="var(--text-muted)" />
            <select
              id="adminannouncementsview-filtercategory" name="filtercategory"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-subtle)',
                background: 'var(--bg-input)',
                color: 'var(--text-main)',
                fontSize: '0.84rem'
              }}
            >
              <option value="ALL">All Categories</option>
              <option value="PLATFORM_LAUNCH">Platform Launch</option>
              <option value="ACADEMIC">Academic Admissions</option>
              <option value="FESTIVAL">Festivals & Holidays</option>
              <option value="GENERAL">General Notice</option>
            </select>
          </div>

          {announcements.length > 0 && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={handleClearAll}
              style={{ color: '#ef4444', fontSize: '0.78rem' }}
              title="Delete all announcements from system"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Announcements List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredAnnouncements.length === 0 ? (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Megaphone size={36} style={{ opacity: 0.35, marginBottom: '10px' }} />
            <p style={{ fontWeight: 600, marginBottom: '12px' }}>No announcements found.</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
                <Plus size={14} /> Create Announcement
              </button>
              <button className="btn btn-secondary btn-sm" onClick={resetToDefaultAnnouncements}>
                <RotateCcw size={14} /> Restore Initial Template
              </button>
            </div>
          </div>
        ) : (
          filteredAnnouncements.map((ann) => {
            const isLive = ann.isActive !== false;
            const isPinned = !!ann.isPinned;

            return (
              <div
                key={ann.id}
                className="glass-panel"
                style={{
                  padding: '22px',
                  borderRadius: 'var(--radius-md)',
                  border: isPinned && isLive
                    ? '1.5px solid rgba(249, 115, 22, 0.5)'
                    : isLive
                      ? '1px solid rgba(16, 185, 129, 0.4)'
                      : '1px solid var(--border-subtle)',
                  background: isPinned && isLive
                    ? 'rgba(249, 115, 22, 0.04)'
                    : 'var(--bg-surface-elevated)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '16px',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ flex: 1, minWidth: '280px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: '9999px',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        background: isPinned && isLive ? 'rgba(249, 115, 22, 0.15)' : 'rgba(2, 132, 199, 0.15)',
                        color: isPinned && isLive ? '#ea580c' : 'var(--primary)',
                        border: isPinned && isLive ? '1px solid rgba(249, 115, 22, 0.3)' : '1px solid rgba(2, 132, 199, 0.3)'
                      }}
                    >
                      {ann.badgeText || ann.category}
                    </span>

                    {isPinned && isLive && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '3px 8px',
                          borderRadius: '9999px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          background: 'rgba(249, 115, 22, 0.15)',
                          color: '#ea580c',
                          border: '1px solid rgba(249, 115, 22, 0.3)'
                        }}
                      >
                        <Pin size={11} /> Featured Top Banner
                      </span>
                    )}

                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: '6px',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        background: isLive ? 'rgba(16, 185, 129, 0.12)' : 'rgba(148, 163, 184, 0.15)',
                        color: isLive ? '#059669' : '#64748b'
                      }}
                    >
                      {isLive ? '● Live on Website' : '○ Hidden from Website'}
                    </span>

                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Date: <strong>{ann.date}</strong>
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.18rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-main)' }}>
                    {ann.title}
                  </h3>

                  {ann.subtitle && (
                    <p style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 600, margin: '0 0 8px' }}>
                      {ann.subtitle}
                    </p>
                  )}

                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '0 0 10px' }}>
                    {ann.content}
                  </p>

                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Author: {ann.author || 'Platform Administrator'}
                  </span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Pin / Unpin Button */}
                  <button
                    className={`btn btn-sm ${isPinned ? 'btn-warning' : 'btn-secondary'}`}
                    onClick={() => {
                      togglePinAnnouncement(ann.id);
                      toast.info(isPinned ? 'Unpinned from top banner.' : 'Pinned as top banner on homepage.');
                    }}
                    title={isPinned ? 'Unpin from Top Banner' : 'Pin to Top Banner'}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Pin size={13} />
                    {isPinned ? 'Pinned' : 'Pin Banner'}
                  </button>

                  {/* Active / Inactive Toggle Button */}
                  <button
                    className={`btn btn-sm ${isLive ? 'btn-success' : 'btn-secondary'}`}
                    onClick={() => {
                      toggleActiveAnnouncement(ann.id);
                      toast.info(isLive ? 'Announcement hidden from website.' : 'Announcement published live to website.');
                    }}
                    title={isLive ? 'Take Down / Hide from Website' : 'Publish / Make Active on Website'}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    {isLive ? <Eye size={13} /> : <EyeOff size={13} />}
                    {isLive ? 'Live' : 'Hidden'}
                  </button>

                  {/* Edit Button */}
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleOpenEdit(ann)}
                    title="Edit Announcement"
                  >
                    <Edit2 size={13} />
                  </button>

                  {/* Delete Button */}
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleDelete(ann.id, ann.title)}
                    style={{ color: '#ef4444' }}
                    title="Permanently Delete Announcement"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal for Creating or Editing Announcements */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Platform Announcement' : 'Publish New Announcement'}
        maxWidth="640px"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label htmlFor="adminannouncementsview-announcement-title" className="form-label">Announcement Title *</label>
            <input
              id="adminannouncementsview-announcement-title" name="announcementTitle"
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Grand Platform Release on the Occasion of Sri Saraswathi Devi Avatharam"
              required
            />
          </div>

          <div>
            <label htmlFor="adminannouncementsview-subtitle-key-tagline" className="form-label">Subtitle / Key Tagline</label>
            <input
              id="adminannouncementsview-subtitle-key-tagline" name="subtitleKeyTagline"
              type="text"
              className="form-input"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              placeholder="e.g. Arise Home Tuitions Officially Releases Tomorrow!"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label htmlFor="adminannouncementsview-category" className="form-label">Category</label>
              <select
                id="adminannouncementsview-category" name="category"
                className="form-input"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="PLATFORM_LAUNCH">Platform Launch</option>
                <option value="FESTIVAL">Festival & Sacred Occasion</option>
                <option value="ACADEMIC">Academic Admissions</option>
                <option value="SCHEDULE_UPDATE">Schedule / Holiday Update</option>
                <option value="GENERAL">General Platform Notice</option>
              </select>
            </div>

            <div>
              <label htmlFor="adminannouncementsview-badge-text" className="form-label">Badge Text</label>
              <input
                id="adminannouncementsview-badge-text" name="badgeText"
                type="text"
                className="form-input"
                value={formData.badgeText}
                onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                placeholder="e.g. Official Release Tomorrow"
              />
            </div>
          </div>

          <div>
            <label htmlFor="adminannouncementsview-effective-date" className="form-label">Effective Date *</label>
            <input
              id="adminannouncementsview-effective-date" name="effectiveDate"
              type="text"
              className="form-input"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              placeholder="e.g. October 16, 2026"
              required
            />
          </div>

          <div>
            <label htmlFor="adminannouncementsview-announcement-full-content" className="form-label">Announcement Full Content *</label>
            <textarea
              id="adminannouncementsview-announcement-full-content" name="announcementFullContent"
              className="form-input"
              rows={5}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Write the full announcement message visible to students, parents, and tutors..."
              required
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginTop: '6px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600 }}>
              <input
                id="adminannouncementsview-setformdata-formdata-ispinned-e-" name="setformdataFormdataIspinnedE-"
                type="checkbox"
                checked={formData.isPinned}
                onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
              />
              Pin as Top Banner on Homepage
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600 }}>
              <input
                id="adminannouncementsview-setformdata-formdata-isactive-e-" name="setformdataFormdataIsactiveE-"
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              />
              Active & Live on Website
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <CheckCircle2 size={16} />
              {editingId ? 'Update Announcement' : 'Publish Announcement'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
