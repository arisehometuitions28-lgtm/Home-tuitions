import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  BookOpen,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Edit2,
  Trash2,
  Filter,
  GraduationCap,
  Layers,
  Sparkles
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export const AdminSubjectsView = () => {
  const {
    subjects = [],
    educationLevels = [],
    tutors = [],
    addSubject,
    updateSubject,
    deleteSubject,
    toggleSubjectActive,
    addEducationLevel,
    updateEducationLevel,
    toggleEducationLevelActive,
    deleteEducationLevel
  } = useData();

  const toast = useToast();
  const [catalogTab, setCatalogTab] = useState('SUBJECTS'); // 'SUBJECTS' | 'LEVELS'
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Modal states for Subjects
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [subjectForm, setSubjectForm] = useState({
    name: '',
    code: '',
    category: 'High School & Board Exam',
    classes: 'Class 6 - Class 10',
    curriculum: 'CBSE, ICSE, State Board',
    description: '',
    isPopular: false
  });

  // Modal states for Education Levels
  const [isLevelModalOpen, setIsLevelModalOpen] = useState(false);
  const [editingLevel, setEditingLevel] = useState(null);
  const [levelForm, setLevelForm] = useState({
    name: '',
    category: 'SCHOOL',
    description: ''
  });

  const categories = Array.from(new Set(subjects.map(s => s.category).filter(Boolean)));

  const filteredSubjects = subjects.filter(subject => {
    const q = searchQuery.toLowerCase().trim();
    const matchQ = !q ||
      subject.name.toLowerCase().includes(q) ||
      (subject.code && subject.code.toLowerCase().includes(q)) ||
      (subject.curriculum && subject.curriculum.toLowerCase().includes(q)) ||
      (subject.classes && subject.classes.toLowerCase().includes(q));

    const matchCat = filterCategory === 'ALL' || subject.category === filterCategory;
    const matchStatus = filterStatus === 'ALL' ||
      (filterStatus === 'ACTIVE' && subject.isActive !== false) ||
      (filterStatus === 'INACTIVE' && subject.isActive === false);

    return matchQ && matchCat && matchStatus;
  });

  const filteredLevels = educationLevels.filter(lvl => {
    const q = searchQuery.toLowerCase().trim();
    const matchQ = !q ||
      lvl.name.toLowerCase().includes(q) ||
      (lvl.description && lvl.description.toLowerCase().includes(q)) ||
      (lvl.category && lvl.category.toLowerCase().includes(q));

    const matchStatus = filterStatus === 'ALL' ||
      (filterStatus === 'ACTIVE' && lvl.isActive !== false) ||
      (filterStatus === 'INACTIVE' && lvl.isActive === false);

    return matchQ && matchStatus;
  });

  const handleOpenAddModal = () => {
    setEditingSubject(null);
    setSubjectForm({
      name: '',
      code: '',
      category: 'High School & Board Exam',
      classes: 'Class 6 - Class 10',
      curriculum: 'CBSE, ICSE, State Board',
      description: '',
      isPopular: false
    });
    setIsSubjectModalOpen(true);
  };

  const handleOpenEditModal = (subject) => {
    setEditingSubject(subject);
    setSubjectForm({
      name: subject.name || '',
      code: subject.code || '',
      category: subject.category || 'High School & Board Exam',
      classes: subject.classes || '',
      curriculum: subject.curriculum || '',
      description: subject.description || '',
      isPopular: !!subject.isPopular
    });
    setIsSubjectModalOpen(true);
  };

  const handleSaveSubject = (e) => {
    e.preventDefault();
    if (!subjectForm.name.trim()) {
      toast.error('Subject name is required.');
      return;
    }

    if (editingSubject) {
      updateSubject(editingSubject.id, {
        name: subjectForm.name.trim(),
        code: subjectForm.code.trim().toUpperCase(),
        category: subjectForm.category,
        classes: subjectForm.classes,
        curriculum: subjectForm.curriculum,
        description: subjectForm.description,
        isPopular: subjectForm.isPopular
      });
      toast.success(`Updated subject "${subjectForm.name}"!`);
    } else {
      addSubject({
        name: subjectForm.name.trim(),
        code: subjectForm.code.trim().toUpperCase() || subjectForm.name.slice(0, 3).toUpperCase(),
        category: subjectForm.category,
        classes: subjectForm.classes,
        curriculum: subjectForm.curriculum,
        description: subjectForm.description,
        isPopular: subjectForm.isPopular
      });
      toast.success(`Added new academic subject "${subjectForm.name}"!`);
    }

    setIsSubjectModalOpen(false);
  };

  const handleDelete = (subj) => {
    if (window.confirm(`Are you sure you want to delete ${subj.name} from the subject catalog?`)) {
      deleteSubject(subj.id);
      toast.info(`Deleted "${subj.name}".`);
    }
  };

  const handleOpenAddLevelModal = () => {
    setEditingLevel(null);
    setLevelForm({ name: '', category: 'SCHOOL', description: '' });
    setIsLevelModalOpen(true);
  };

  const handleOpenEditLevelModal = (lvl) => {
    setEditingLevel(lvl);
    setLevelForm({
      name: lvl.name || '',
      category: lvl.category || 'ACADEMIC',
      description: lvl.description || ''
    });
    setIsLevelModalOpen(true);
  };

  const handleSaveLevel = (e) => {
    e.preventDefault();
    if (!levelForm.name.trim()) {
      toast.error('Level name is required.');
      return;
    }
    if (editingLevel) {
      updateEducationLevel(editingLevel.id, {
        name: levelForm.name.trim(),
        category: levelForm.category,
        description: levelForm.description
      });
      toast.success(`Updated education level "${levelForm.name}"!`);
    } else {
      addEducationLevel({
        name: levelForm.name.trim(),
        category: levelForm.category,
        description: levelForm.description
      });
      toast.success(`Added new education level "${levelForm.name}"!`);
    }
    setIsLevelModalOpen(false);
  };

  const handleDeleteLevel = (lvl) => {
    if (window.confirm(`Are you sure you want to delete "${lvl.name}"?`)) {
      deleteEducationLevel(lvl.id);
      toast.info(`Removed "${lvl.name}".`);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            {catalogTab === 'SUBJECTS' ? <BookOpen size={24} color="var(--primary)" /> : <GraduationCap size={24} color="var(--gold-500)" />}
            {catalogTab === 'SUBJECTS' ? 'Subject & Curriculum Catalog' : 'Education Levels Catalog'}
          </h1>
          <p className="dashboard-subtitle">
            {catalogTab === 'SUBJECTS'
              ? 'Configure academic syllabi, board alignments (CBSE, ICSE, AP State Board, Intermediate, JEE/NEET), and class groupings.'
              : 'Configure supported education levels across Primary, Middle, High School, Intermediate, University, and Competitive Exams.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            className={`btn ${catalogTab === 'SUBJECTS' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setCatalogTab('SUBJECTS')}
          >
            Subjects ({subjects.length})
          </button>
          <button
            className={`btn ${catalogTab === 'LEVELS' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setCatalogTab('LEVELS')}
          >
            Education Levels ({educationLevels.length})
          </button>
          {catalogTab === 'SUBJECTS' ? (
            <button className="btn btn-primary" onClick={handleOpenAddModal}>
              <Plus size={16} /> Add Subject
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleOpenAddLevelModal}>
              <Plus size={16} /> Add Level
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-card-title">Total Subjects</div>
          <div className="stat-card-value" style={{ color: 'var(--primary)' }}>{subjects.length}</div>
          <div className="stat-card-trend">Across all disciplines</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Education Levels</div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>{educationLevels.length}</div>
          <div className="stat-card-trend">Primary through Advanced</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Active Subjects</div>
          <div className="stat-card-value" style={{ color: '#38bdf8' }}>
            {subjects.filter(s => s.isActive !== false).length}
          </div>
          <div className="stat-card-trend">Visible in offline request portal</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Active Levels</div>
          <div className="stat-card-value" style={{ color: 'var(--gold-500)' }}>
            {educationLevels.filter(l => l.isActive !== false).length}
          </div>
          <div className="stat-card-trend">Selectable by families</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '380px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            id="adminsubjectsview-searchquery" name="searchquery"
            type="text"
            className="form-input"
            placeholder={catalogTab === 'SUBJECTS' ? "Search subjects, codes, or boards..." : "Search education levels..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '36px', margin: 0 }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          {catalogTab === 'SUBJECTS' && (
            <select
              id="adminsubjectsview-filtercategory" name="filtercategory"
              className="form-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              style={{ minWidth: '180px', margin: 0 }}
            >
              <option value="ALL">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}

          <select
            id="adminsubjectsview-filterstatus" name="filterstatus"
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ minWidth: '140px', margin: 0 }}
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* TAB 1: SUBJECTS TABLE */}
      {catalogTab === 'SUBJECTS' && (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subject Name</th>
                  <th>Category</th>
                  <th>Classes / Grades</th>
                  <th>Curriculum / Boards</th>
                  <th>Tutors</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubjects.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      No subjects found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredSubjects.map(subj => {
                    const matchedTutorCount = tutors.filter(t =>
                      t.subjects && t.subjects.some(s => s.toLowerCase() === subj.name.toLowerCase())
                    ).length;

                    return (
                      <tr key={subj.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '8px',
                              background: 'var(--primary-subtle)',
                              color: 'var(--primary)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.8rem'
                            }}>
                              {subj.code || subj.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <strong style={{ color: 'var(--text-main)', display: 'block' }}>
                                {subj.name}
                              </strong>
                              {subj.isPopular && (
                                <span style={{ fontSize: '0.7rem', color: 'var(--gold-500)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                  <Sparkles size={10} /> Popular Choice
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {subj.category}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>
                            {subj.classes || 'All Grades'}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                            {subj.curriculum || 'All Boards'}
                          </span>
                        </td>
                        <td>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: 'var(--radius-full)',
                            background: matchedTutorCount > 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.1)',
                            color: matchedTutorCount > 0 ? '#10b981' : 'var(--accent-rose)'
                          }}>
                            {matchedTutorCount} Active Tutors
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => toggleSubjectActive(subj.id)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                              color: subj.isActive !== false ? '#10b981' : 'var(--text-muted)'
                            }}
                          >
                            {subj.isActive !== false ? (
                              <>
                                <CheckCircle size={14} color="#10b981" /> Active
                              </>
                            ) : (
                              <>
                                <XCircle size={14} color="var(--text-muted)" /> Inactive
                              </>
                            )}
                          </button>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleOpenEditModal(subj)}
                              title="Edit Subject Details"
                              style={{ padding: '6px' }}
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleDelete(subj)}
                              title="Delete Subject"
                              style={{ padding: '6px', color: 'var(--color-error)' }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: EDUCATION LEVELS TABLE */}
      {catalogTab === 'LEVELS' && (
        <div className="glass-panel" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Education Level</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLevels.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      No education levels found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredLevels.map((lvl, idx) => (
                    <tr key={lvl.id || idx}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: 'rgba(233, 185, 73, 0.15)',
                            color: 'var(--gold-500)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8rem'
                          }}>
                            <GraduationCap size={16} />
                          </div>
                          <div>
                            <strong style={{ color: 'var(--text-main)', display: 'block' }}>
                              {lvl.name}
                            </strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              ID: {lvl.id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          {lvl.category || 'ACADEMIC'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>
                          {lvl.description || 'General academic and competitive syllabus'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          #{lvl.displayOrder || idx + 1}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => toggleEducationLevelActive(lvl.id)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: lvl.isActive !== false ? '#10b981' : 'var(--text-muted)'
                          }}
                        >
                          {lvl.isActive !== false ? (
                            <>
                              <CheckCircle size={14} color="#10b981" /> Active
                            </>
                          ) : (
                            <>
                              <XCircle size={14} color="var(--text-muted)" /> Inactive
                            </>
                          )}
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenEditLevelModal(lvl)}
                            title="Edit Level"
                            style={{ padding: '6px' }}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDeleteLevel(lvl)}
                            title="Delete Level"
                            style={{ padding: '6px', color: 'var(--color-error)' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      {isSubjectModalOpen && (
        <Modal
          isOpen={isSubjectModalOpen}
          onClose={() => setIsSubjectModalOpen(false)}
          title={editingSubject ? `Edit Subject: ${editingSubject.name}` : 'Add New Academic Subject'}
        >
          <form onSubmit={handleSaveSubject} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
              <div>
                <label htmlFor="adminsubjectsview-subject-name" className="form-label">Subject Name *</label>
                <input
                  id="adminsubjectsview-subject-name" name="subjectName"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Mathematics, Physics, Chemistry"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <label htmlFor="adminsubjectsview-code-abbr" className="form-label">Code / Abbr</label>
                <input
                  id="adminsubjectsview-code-abbr" name="codeAbbr"
                  type="text"
                  className="form-input"
                  placeholder="e.g. MATH, PHY"
                  value={subjectForm.code}
                  onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminsubjectsview-academic-category" className="form-label">Academic Category</label>
              <select
                id="adminsubjectsview-academic-category" name="academicCategory"
                className="form-select"
                value={subjectForm.category}
                onChange={(e) => setSubjectForm({ ...subjectForm, category: e.target.value })}
                required
              >
                <option value="Primary & Middle School">Primary & Middle School (Class 1–8)</option>
                <option value="High School & Board Exam">High School & Board Exam (Class 9–10)</option>
                <option value="Higher Secondary / Junior College">Higher Secondary / Junior College (Inter / Class 11–12)</option>
                <option value="Competitive & STEM Entrance">Competitive & STEM Entrance (JEE / NEET / EAMCET)</option>
                <option value="Languages & Foundation">Languages & Foundation (Telugu, Hindi, English)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label htmlFor="adminsubjectsview-target-classes-grades" className="form-label">Target Classes / Grades</label>
                <input
                  id="adminsubjectsview-target-classes-grades" name="targetClassesGrades"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Class 8 - Class 10"
                  value={subjectForm.classes}
                  onChange={(e) => setSubjectForm({ ...subjectForm, classes: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="adminsubjectsview-curriculum-boards" className="form-label">Curriculum / Boards</label>
                <input
                  id="adminsubjectsview-curriculum-boards" name="curriculumBoards"
                  type="text"
                  className="form-input"
                  placeholder="e.g. CBSE, ICSE, State Board"
                  value={subjectForm.curriculum}
                  onChange={(e) => setSubjectForm({ ...subjectForm, curriculum: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminsubjectsview-description-scope" className="form-label">Description / Scope</label>
              <textarea
                id="adminsubjectsview-description-scope" name="descriptionScope"
                className="form-input"
                rows="2"
                placeholder="Key concept areas, syllabus topics covered..."
                value={subjectForm.description}
                onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 0' }}>
              <input
                name="issubjectpopular"
                type="checkbox"
                id="isSubjectPopular"
                checked={subjectForm.isPopular}
                onChange={(e) => setSubjectForm({ ...subjectForm, isPopular: e.target.checked })}
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
              />
              <label htmlFor="isSubjectPopular" style={{ fontSize: '0.88rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                Feature as Popular Subject in Discovery and Quick Filters
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsSubjectModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingSubject ? 'Save Changes' : 'Create Subject'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add / Edit Education Level Modal */}
      {isLevelModalOpen && (
        <Modal
          isOpen={isLevelModalOpen}
          onClose={() => setIsLevelModalOpen(false)}
          title={editingLevel ? `Edit Level: ${editingLevel.name}` : 'Add New Education Level'}
        >
          <form onSubmit={handleSaveLevel} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label htmlFor="adminsubjectsview-level-name" className="form-label">Level Name *</label>
              <input
                id="adminsubjectsview-level-name" name="levelName"
                type="text"
                className="form-input"
                placeholder="e.g. Primary school, Intermediate, Postgraduate"
                value={levelForm.name}
                onChange={(e) => setLevelForm({ ...levelForm, name: e.target.value })}
                required
              />
            </div>

            <div>
              <label htmlFor="adminsubjectsview-category" className="form-label">Category</label>
              <select
                id="adminsubjectsview-category" name="category"
                className="form-select"
                value={levelForm.category}
                onChange={(e) => setLevelForm({ ...levelForm, category: e.target.value })}
              >
                <option value="SCHOOL">School Level (Primary - Secondary)</option>
                <option value="COLLEGE">Higher Secondary / Intermediate</option>
                <option value="UNIVERSITY">Undergraduate & Postgraduate</option>
                <option value="COMPETITIVE">Competitive & Entrance Exams</option>
                <option value="ACADEMIC">Advanced Academic Learning</option>
              </select>
            </div>

            <div>
              <label htmlFor="adminsubjectsview-description-stage-scope" className="form-label">Description / Stage Scope</label>
              <textarea
                id="adminsubjectsview-description-stage-scope" name="descriptionStageScope"
                className="form-input"
                rows="2"
                placeholder="Target grades, learning stages, or entrance exams..."
                value={levelForm.description}
                onChange={(e) => setLevelForm({ ...levelForm, description: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsLevelModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingLevel ? 'Save Changes' : 'Create Level'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
