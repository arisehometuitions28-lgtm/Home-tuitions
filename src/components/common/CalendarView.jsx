import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Badge } from './Badge';
import { Modal } from './Modal';

export const CalendarView = () => {
  const { classes, rescheduleClass, cancelClass } = useData();
  const { currentRole, currentUser } = useAuth();
  const toast = useToast();

  const [currentMonthDate, setCurrentMonthDate] = useState(new Date(2026, 3, 1)); // April 2026
  const [selectedClass, setSelectedClass] = useState(null);
  const [isRescheduleModalOpen, setIsRescheduleModalOpen] = useState(false);
  const [rescheduleData, setRescheduleData] = useState({ date: '', time: '' });

  // Filter classes for current role
  const relevantClasses = classes.filter(c => {
    if (currentRole === 'ADMIN') return true;
    if (currentRole === 'STUDENT') return c.studentId === (currentUser?.id || 'STU-1001');
    if (currentRole === 'TUTOR') return c.tutorId === (currentUser?.id || 'TUT-2001');
    return true;
  });

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const monthName = currentMonthDate.toLocaleString('default', { month: 'long' });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysArray = [];
  for (let i = 0; i < firstDay; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (!rescheduleData.date || !rescheduleData.time) {
      toast.error('Please specify both date and time.');
      return;
    }
    rescheduleClass(selectedClass.id, rescheduleData.date, rescheduleData.time);
    toast.success(`Rescheduled Class #${selectedClass.id} to ${rescheduleData.date} at ${rescheduleData.time}`);
    setIsRescheduleModalOpen(false);
    setSelectedClass(null);
  };

  return (
    <div>
      {/* Header */}
      <div className="dashboard-header" style={{ marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CalendarIcon size={24} color="var(--primary)" />
            Tuition Schedule & Calendar
          </h1>
          <p className="dashboard-subtitle">
            Live timetable of in-person home visits and interactive video sessions.
          </p>
        </div>

        {/* Month Selector Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn btn-secondary btn-icon" onClick={handlePrevMonth}>
            <ChevronLeft size={18} />
          </button>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, minWidth: '140px', textAlign: 'center' }}>
            {monthName} {year}
          </span>
          <button className="btn btn-secondary btn-icon" onClick={handleNextMonth}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Calendar Grid View */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '28px' }}>
        {/* Days of Week */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '8px',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          paddingBottom: '12px',
          borderBottom: '1px solid var(--border-subtle)'
        }}>
          <div>SUN</div>
          <div>MON</div>
          <div>TUE</div>
          <div>WED</div>
          <div>THU</div>
          <div>FRI</div>
          <div>SAT</div>
        </div>

        {/* Days cells */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '8px',
          marginTop: '10px'
        }}>
          {daysArray.map((dayNum, idx) => {
            if (!dayNum) {
              return <div key={`empty-${idx}`} style={{ minHeight: '90px', background: 'transparent' }} />;
            }

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayClasses = relevantClasses.filter(c => c.date === dateStr);

            return (
              <div
                key={`day-${dayNum}`}
                style={{
                  minHeight: '90px',
                  background: 'var(--bg-surface-elevated)',
                  border: dayClasses.length > 0 ? '1px solid var(--primary)' : '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  padding: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: dayClasses.length > 0 ? 'var(--primary)' : 'var(--text-muted)' }}>
                  {dayNum}
                </div>

                {dayClasses.map(cls => (
                  <div
                    key={cls.id}
                    onClick={() => setSelectedClass(cls)}
                    style={{
                      background: cls.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.15)' : cls.status === 'CANCELLED' ? 'rgba(239, 68, 68, 0.15)' : 'var(--primary-light)',
                      borderLeft: cls.status === 'COMPLETED' ? '3px solid #10b981' : cls.status === 'CANCELLED' ? '3px solid #ef4444' : '3px solid var(--primary)',
                      padding: '4px 6px',
                      borderRadius: '4px',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}
                    title={`${cls.subject} - ${cls.time} (${cls.studentName})`}
                  >
                    <strong>{cls.time.split(' - ')[0]}</strong> {cls.subject}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming Classes List */}
      <div>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '14px' }}>Session Timetable List</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {relevantClasses.map(cls => (
            <div
              key={cls.id}
              className="glass-panel"
              style={{
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                  minWidth: '70px'
                }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase' }}>
                    {new Date(cls.date).toLocaleDateString('default', { month: 'short' })}
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                    {new Date(cls.date).getDate()}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.76rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>{cls.id}</span>
                    <Badge status={cls.status} />
                    <span className="badge badge-neutral">{cls.mode}</span>
                  </div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                    {cls.subject} • {cls.time}
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Student: <strong>{cls.studentName}</strong> • Educator: <strong>{cls.tutorName}</strong> ({cls.duration})
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedClass(cls)}
                >
                  Session Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Class Detail & Actions Modal */}
      {selectedClass && (
        <Modal
          isOpen={!!selectedClass}
          onClose={() => setSelectedClass(null)}
          title={`Class Session: ${selectedClass.subject}`}
          maxWidth="560px"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.76rem', fontFamily: 'var(--font-mono)', color: 'var(--primary)', fontWeight: 700 }}>
                {selectedClass.id}
              </span>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{selectedClass.subject}</h3>
            </div>
            <Badge status={selectedClass.status} />
          </div>

          <div style={{
            background: 'var(--bg-surface-elevated)',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            fontSize: '0.86rem',
            marginBottom: '16px'
          }}>
            <div><strong>Date:</strong> {selectedClass.date}</div>
            <div><strong>Time:</strong> {selectedClass.time}</div>
            <div><strong>Duration:</strong> {selectedClass.duration}</div>
            <div><strong>Delivery:</strong> {selectedClass.mode}</div>
            <div><strong>Student:</strong> {selectedClass.studentName}</div>
            <div><strong>Educator:</strong> {selectedClass.tutorName}</div>
          </div>

          {selectedClass.topic && (
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Session Topic:</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginTop: '2px' }}>{selectedClass.topic}</div>
            </div>
          )}

          {selectedClass.homework && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#10b981', textTransform: 'uppercase' }}>Homework Assigned:</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{selectedClass.homework}</div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', borderTop: '1px solid var(--border-subtle)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              {selectedClass.status !== 'CANCELLED' && selectedClass.status !== 'COMPLETED' && (
                <>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setRescheduleData({ date: selectedClass.date, time: selectedClass.time });
                      setIsRescheduleModalOpen(true);
                    }}
                  >
                    Reschedule
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      cancelClass(selectedClass.id, 'Cancelled by user request');
                      setSelectedClass(null);
                      toast.warning(`Cancelled Class #${selectedClass.id}`);
                    }}
                  >
                    Cancel Class
                  </button>
                </>
              )}
            </div>

            <button className="btn btn-secondary" onClick={() => setSelectedClass(null)}>Close</button>
          </div>
        </Modal>
      )}

      {/* Reschedule Modal */}
      {isRescheduleModalOpen && (
        <Modal
          isOpen={isRescheduleModalOpen}
          onClose={() => setIsRescheduleModalOpen(false)}
          title="Reschedule Session"
          maxWidth="460px"
        >
          <form onSubmit={handleRescheduleSubmit}>
            <div className="form-group">
              <label htmlFor="calendarview-new-date" className="form-label">New Date *</label>
              <input
                id="calendarview-new-date" name="newDate"
                type="date"
                className="input-field"
                value={rescheduleData.date}
                onChange={(e) => setRescheduleData(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="calendarview-new-time-slot" className="form-label">New Time Slot *</label>
              <input
                id="calendarview-new-time-slot" name="newTimeSlot"
                type="text"
                className="input-field"
                placeholder="e.g. 5:30 PM - 7:00 PM"
                value={rescheduleData.time}
                onChange={(e) => setRescheduleData(prev => ({ ...prev, time: e.target.value }))}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '16px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setIsRescheduleModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Confirm Reschedule
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
