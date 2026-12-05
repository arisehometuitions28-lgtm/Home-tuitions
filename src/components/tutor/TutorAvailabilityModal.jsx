import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../ui/Button';
import { Clock, Plus, Trash2, CheckCircle2, Shield } from 'lucide-react';
import { DAYS_OF_WEEK, DEFAULT_TUTOR_AVAILABILITY } from '../../services/schedulingService';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';

export const TutorAvailabilityModal = ({
  isOpen,
  onClose,
  tutorId
}) => {
  const { tutorAvailabilities, updateTutorAvailability } = useData();
  const toast = useToast();

  const currentSchedule = tutorAvailabilities?.[tutorId] || DEFAULT_TUTOR_AVAILABILITY;
  const [schedule, setSchedule] = useState(() => JSON.parse(JSON.stringify(currentSchedule)));
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleToggleDay = (day) => {
    setSchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        enabled: !prev[day]?.enabled,
        slots: !prev[day]?.enabled && (!prev[day]?.slots || prev[day]?.slots.length === 0)
          ? [{ start: '17:00', end: '19:00' }]
          : prev[day]?.slots
      }
    }));
  };

  const handleSlotChange = (day, index, field, value) => {
    setSchedule(prev => {
      const updatedSlots = [...(prev[day]?.slots || [])];
      updatedSlots[index] = { ...updatedSlots[index], [field]: value };
      return {
        ...prev,
        [day]: {
          ...prev[day],
          slots: updatedSlots
        }
      };
    });
  };

  const handleAddSlot = (day) => {
    setSchedule(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        slots: [...(prev[day]?.slots || []), { start: '19:30', end: '21:00' }]
      }
    }));
  };

  const handleRemoveSlot = (day, index) => {
    setSchedule(prev => {
      const updatedSlots = prev[day]?.slots.filter((_, i) => i !== index);
      return {
        ...prev,
        [day]: {
          ...prev[day],
          slots: updatedSlots
        }
      };
    });
  };

  const handleSave = () => {
    setSaving(true);
    updateTutorAvailability(tutorId, schedule);
    setSaving(false);
    toast.success('Your weekly teaching availability has been updated!');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Teaching Availability & Preferred Slots"
      maxWidth="700px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
          Set your weekly home tutoring visit hours across Visakhapatnam and Vizianagaram. This schedule coordinates verified offline tuition sessions with students.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {DAYS_OF_WEEK.map(day => {
            const dayConfig = schedule[day] || { enabled: false, slots: [] };
            const isEnabled = dayConfig.enabled;

            return (
              <div
                key={day}
                style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-md)',
                  background: isEnabled ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
                  border: `1px solid ${isEnabled ? 'var(--border-highlight)' : 'var(--border-subtle)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      name="inputCheckbox"
                      type="checkbox"
                      id={`day-${day}`}
                      checked={isEnabled}
                      onChange={() => handleToggleDay(day)}
                      style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                    />
                    <label
                      htmlFor={`day-${day}`}
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        color: isEnabled ? 'var(--text-main)' : 'var(--text-muted)',
                        cursor: 'pointer'
                      }}
                    >
                      {day === 'Mon' ? 'Monday' : day === 'Tue' ? 'Tuesday' : day === 'Wed' ? 'Wednesday' : day === 'Thu' ? 'Thursday' : day === 'Fri' ? 'Friday' : day === 'Sat' ? 'Saturday' : 'Sunday'}
                    </label>
                  </div>

                  {isEnabled && (
                    <button
                      type="button"
                      onClick={() => handleAddSlot(day)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--primary)',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <Plus size={14} />
                      <span>Add Slot</span>
                    </button>
                  )}
                </div>

                {/* Time Slots List */}
                {isEnabled && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', paddingLeft: '26px' }}>
                    {dayConfig.slots?.map((slot, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: 'var(--bg-card)',
                          padding: '6px 10px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.84rem'
                        }}
                      >
                        <Clock size={13} color="var(--primary)" />
                        <input
                          id={`avail-${day}-${index}-start`}
                          name={`avail_${day}_${index}_start`}
                          aria-label={`${day} slot ${index + 1} start time`}
                          type="time"
                          value={slot.start}
                          onChange={(e) => handleSlotChange(day, index, 'start', e.target.value)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-main)',
                            fontSize: '0.82rem',
                            fontWeight: 600
                          }}
                        />
                        <span style={{ color: 'var(--text-muted)' }}>–</span>
                        <input
                          id={`avail-${day}-${index}-end`}
                          name={`avail_${day}_${index}_end`}
                          aria-label={`${day} slot ${index + 1} end time`}
                          type="time"
                          value={slot.end}
                          onChange={(e) => handleSlotChange(day, index, 'end', e.target.value)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-main)',
                            fontSize: '0.82rem',
                            fontWeight: 600
                          }}
                        />
                        {dayConfig.slots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(day, index)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: 'var(--color-error)',
                              cursor: 'pointer',
                              padding: '2px'
                            }}
                            title="Remove slot"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Modal Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            <CheckCircle2 size={16} />
            <span>{saving ? 'Saving...' : 'Save Availability Matrix'}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};
