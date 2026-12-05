import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  MapPin,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Edit2,
  Trash2,
  Sparkles,
  Building2,
  Filter,
  Navigation
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { Modal } from '../common/Modal';

export const AdminLocationsView = () => {
  const {
    cities = [],
    areas = [],
    tutors = [],
    addArea,
    updateArea,
    deleteArea,
    toggleAreaActive,
    addCity,
    updateCity
  } = useData();

  const toast = useToast();
  const [selectedCityId, setSelectedCityId] = useState('vizag');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterZone, setFilterZone] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Modal states
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [areaForm, setAreaForm] = useState({
    name: '',
    cityId: 'vizag',
    zone: '',
    pincode: '',
    landmarks: '',
    isPopular: false
  });

  // Calculate stats
  const cityAreas = areas.filter(a => a.cityId === selectedCityId);
  const activeAreasCount = cityAreas.filter(a => a.isActive !== false).length;

  // Extract unique zones for filter
  const zones = Array.from(new Set(cityAreas.map(a => a.zone).filter(Boolean)));

  const filteredAreas = cityAreas.filter(area => {
    const q = searchQuery.toLowerCase().trim();
    const matchQ = !q ||
      area.name.toLowerCase().includes(q) ||
      (area.pincode && area.pincode.includes(q)) ||
      (area.landmarks && area.landmarks.toLowerCase().includes(q));

    const matchZone = filterZone === 'ALL' || area.zone === filterZone;
    const matchStatus = filterStatus === 'ALL' ||
      (filterStatus === 'ACTIVE' && area.isActive !== false) ||
      (filterStatus === 'INACTIVE' && area.isActive === false);

    return matchQ && matchZone && matchStatus;
  });

  const getTutorCountForArea = (areaName) => {
    return tutors.filter(
      t =>
        t.status === 'APPROVED' &&
        t.verificationStatus === 'VERIFIED' &&
        ((t.preferredLocalities && t.preferredLocalities.some(l => l.toLowerCase().includes(areaName.toLowerCase()))) ||
          (t.preferredAreas && t.preferredAreas.some(a => a.toLowerCase().includes(areaName.toLowerCase()))))
    ).length;
  };

  const handleOpenAddModal = () => {
    setEditingArea(null);
    setAreaForm({
      name: '',
      cityId: selectedCityId,
      zone: '',
      pincode: '',
      landmarks: '',
      isPopular: false
    });
    setIsAreaModalOpen(true);
  };

  const handleOpenEditModal = (area) => {
    setEditingArea(area);
    setAreaForm({
      name: area.name,
      cityId: area.cityId,
      zone: area.zone || '',
      pincode: area.pincode || '',
      landmarks: area.landmarks || '',
      isPopular: !!area.isPopular
    });
    setIsAreaModalOpen(true);
  };

  const handleSaveArea = (e) => {
    e.preventDefault();
    if (!areaForm.name.trim()) {
      toast.error('Please provide an area name.');
      return;
    }

    if (editingArea) {
      updateArea(editingArea.id, {
        name: areaForm.name.trim(),
        cityId: areaForm.cityId,
        zone: areaForm.zone.trim(),
        pincode: areaForm.pincode.trim(),
        landmarks: areaForm.landmarks.trim(),
        isPopular: areaForm.isPopular
      });
      toast.success(`Updated area "${areaForm.name}" successfully!`);
    } else {
      addArea({
        name: areaForm.name.trim(),
        cityId: areaForm.cityId,
        zone: areaForm.zone.trim(),
        pincode: areaForm.pincode.trim(),
        landmarks: areaForm.landmarks.trim(),
        isPopular: areaForm.isPopular
      });
      toast.success(`Added new service area "${areaForm.name}"!`);
    }

    setIsAreaModalOpen(false);
  };

  const handleDelete = (area) => {
    if (window.confirm(`Are you sure you want to remove ${area.name} from active service areas?`)) {
      deleteArea(area.id);
      toast.info(`Area "${area.name}" removed.`);
    }
  };

  const currentCity = cities.find(c => c.id === selectedCityId) || { name: 'Visakhapatnam' };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MapPin size={24} color="var(--primary)" />
            Service Locations & Neighborhood Areas
          </h1>
          <p className="dashboard-subtitle">
            Manage coverage areas, residential colonies, and active home tuition dispatch corridors across Visakhapatnam and Vizianagaram.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} /> Add Service Area
        </button>
      </div>

      {/* City Switcher Tabs */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px',
        borderBottom: '1px solid var(--border-subtle)',
        paddingBottom: '16px'
      }}>
        {cities.map(city => {
          const isSelected = selectedCityId === city.id;
          const count = areas.filter(a => a.cityId === city.id).length;

          return (
            <button
              key={city.id}
              onClick={() => {
                setSelectedCityId(city.id);
                setFilterZone('ALL');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.95rem',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: isSelected ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: isSelected ? '0 4px 12px rgba(249, 115, 22, 0.35)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <Building2 size={16} />
              <span>{city.name}</span>
              <span style={{
                fontSize: '0.75rem',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: isSelected ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.06)'
              }}>
                {count} Areas
              </span>
            </button>
          );
        })}
      </div>

      {/* KPI Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '24px' }}>
        <div className="stat-card">
          <div className="stat-card-title">Total Service Areas</div>
          <div className="stat-card-value" style={{ color: 'var(--primary)' }}>{cityAreas.length}</div>
          <div className="stat-card-trend">In {currentCity.name}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Active Coverage</div>
          <div className="stat-card-value" style={{ color: '#10b981' }}>{activeAreasCount}</div>
          <div className="stat-card-trend">Accepting student requests</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Popular Hubs</div>
          <div className="stat-card-value" style={{ color: 'var(--gold-500)' }}>
            {cityAreas.filter(a => a.isPopular).length}
          </div>
          <div className="stat-card-trend">High demand colonies</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Verified Tutors Assigned</div>
          <div className="stat-card-value" style={{ color: '#38bdf8' }}>
            {tutors.filter(t => t.status === 'APPROVED' && t.verificationStatus === 'VERIFIED').length}
          </div>
          <div className="stat-card-trend">Active local educators</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '240px', maxWidth: '380px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            id="adminlocationsview-search-colony-pincode-or-landmar" name="searchColonyPincodeOrLandmar"
            type="text"
            className="form-input"
            placeholder="Search colony, pincode or landmark..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '36px', margin: 0 }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          {zones.length > 0 && (
            <select
              id="adminlocationsview-filterzone" name="filterzone"
              className="form-select"
              value={filterZone}
              onChange={(e) => setFilterZone(e.target.value)}
              style={{ minWidth: '160px', margin: 0 }}
            >
              <option value="ALL">All Zones</option>
              {zones.map(z => (
                <option key={z} value={z}>{z}</option>
              ))}
            </select>
          )}

          <select
            id="adminlocationsview-filterstatus" name="filterstatus"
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

      {/* Areas Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Area / Locality Name</th>
                <th>Zone / Sector</th>
                <th>Pincode</th>
                <th>Key Landmarks & Hubs</th>
                <th>Tutors</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAreas.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    No service areas found matching your query in {currentCity.name}.
                  </td>
                </tr>
              ) : (
                filteredAreas.map(area => {
                  const tutorCount = getTutorCountForArea(area.name);
                  const isActive = area.isActive !== false;

                  return (
                    <tr key={area.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <strong style={{ color: 'var(--text-main)' }}>{area.name}</strong>
                          {area.isPopular && (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px',
                              padding: '2px 6px',
                              borderRadius: 'var(--radius-full)',
                              backgroundColor: 'rgba(249, 115, 22, 0.12)',
                              color: 'var(--primary)',
                              fontSize: '0.68rem',
                              fontWeight: 800
                            }}>
                              <Sparkles size={10} /> Popular
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {area.zone || '—'}
                      </td>
                      <td>
                        <code style={{ fontSize: '0.82rem', color: 'var(--primary)', background: 'var(--primary-subtle)', padding: '2px 6px', borderRadius: '4px' }}>
                          {area.pincode || '—'}
                        </code>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem', maxWidth: '280px' }}>
                        {area.landmarks || '—'}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: tutorCount > 0 ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-surface-elevated)',
                          color: tutorCount > 0 ? '#10b981' : 'var(--text-muted)',
                          fontSize: '0.78rem',
                          fontWeight: 700
                        }}>
                          {tutorCount} Tutors
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => toggleAreaActive(area.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: isActive ? '#10b981' : 'var(--text-muted)',
                            fontSize: '0.8rem',
                            fontWeight: 700
                          }}
                        >
                          {isActive ? <CheckCircle size={15} /> : <XCircle size={15} />}
                          <span>{isActive ? 'ACTIVE' : 'INACTIVE'}</span>
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenEditModal(area)}
                            title="Edit Area"
                            style={{ padding: '5px 8px' }}
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDelete(area)}
                            title="Delete Area"
                            style={{ padding: '5px 8px', color: 'var(--color-error)' }}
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

      {/* Add / Edit Area Modal */}
      {isAreaModalOpen && (
        <Modal
          isOpen={isAreaModalOpen}
          onClose={() => setIsAreaModalOpen(false)}
          title={editingArea ? `Edit Area: ${editingArea.name}` : `Add New Area to ${currentCity.name}`}
        >
          <form onSubmit={handleSaveArea} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label htmlFor="adminlocationsview-city" className="form-label">City</label>
              <select
                id="adminlocationsview-city" name="city"
                className="form-select"
                value={areaForm.cityId}
                onChange={(e) => setAreaForm({ ...areaForm, cityId: e.target.value })}
                required
              >
                {cities.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="adminlocationsview-colony-locality-name" className="form-label">Colony / Locality Name *</label>
              <input
                id="adminlocationsview-colony-locality-name" name="colonyLocalityName"
                type="text"
                className="form-input"
                placeholder="e.g. Madhurawada, Phool Bagh, MVP Colony"
                value={areaForm.name}
                onChange={(e) => setAreaForm({ ...areaForm, name: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label htmlFor="adminlocationsview-zone-sector" className="form-label">Zone / Sector</label>
                <input
                  id="adminlocationsview-zone-sector" name="zoneSector"
                  type="text"
                  className="form-input"
                  placeholder="e.g. North Corridor, Heritage Center"
                  value={areaForm.zone}
                  onChange={(e) => setAreaForm({ ...areaForm, zone: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="adminlocationsview-pincode" className="form-label">Pincode</label>
                <input
                  id="adminlocationsview-pincode" name="pincode"
                  type="text"
                  className="form-input"
                  placeholder="e.g. 530048"
                  value={areaForm.pincode}
                  onChange={(e) => setAreaForm({ ...areaForm, pincode: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="adminlocationsview-key-landmarks-gated-communities" className="form-label">Key Landmarks & Gated Communities</label>
              <input
                id="adminlocationsview-key-landmarks-gated-communities" name="keyLandmarksGatedCommunities"
                type="text"
                className="form-input"
                placeholder="e.g. Near Mithilapuri Colony, Hill Top, Cricket Stadium"
                value={areaForm.landmarks}
                onChange={(e) => setAreaForm({ ...areaForm, landmarks: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 0' }}>
              <input
                name="ispopular"
                type="checkbox"
                id="isPopular"
                checked={areaForm.isPopular}
                onChange={(e) => setAreaForm({ ...areaForm, isPopular: e.target.checked })}
                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
              />
              <label htmlFor="isPopular" style={{ fontSize: '0.88rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                Mark as High-Demand Popular Locality (featured on landing page)
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setIsAreaModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingArea ? 'Save Changes' : 'Create Service Area'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
