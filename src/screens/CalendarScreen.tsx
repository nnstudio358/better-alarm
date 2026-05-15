import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Trash2, Clock } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { CalendarEvent } from '../types';
import { format12h } from '../utils/time';

const DAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function toDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatDayHeading(year: number, month: number, day: number) {
  return new Date(year, month, day).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export default function CalendarScreen() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  const [events, setEvents] = useLocalStorage<CalendarEvent[]>('calendarEvents', []);
  const [showModal, setShowModal] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formTime, setFormTime] = useState('');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
    setSelectedDay(null);
  };

  const isToday = (day: number) =>
    day === today.getDate() &&
    viewMonth === today.getMonth() &&
    viewYear === today.getFullYear();

  const eventDays = new Set(
    events
      .filter(e => e.date.startsWith(`${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`))
      .map(e => parseInt(e.date.split('-')[2]))
  );

  const selectedDateKey = selectedDay !== null ? toDateKey(viewYear, viewMonth, selectedDay) : null;
  const selectedEvents = (selectedDateKey
    ? events.filter(e => e.date === selectedDateKey)
    : []
  ).sort((a, b) => {
    if (!a.time && !b.time) return 0;
    if (!a.time) return 1;
    if (!b.time) return -1;
    return a.time.localeCompare(b.time);
  });

  const openAdd = () => {
    setEditingEventId(null);
    setFormTitle('');
    setFormTime('');
    setShowModal(true);
  };

  const openEdit = (event: CalendarEvent) => {
    setEditingEventId(event.id);
    setFormTitle(event.title);
    setFormTime(event.time ?? '');
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formTitle.trim() || !selectedDateKey) return;
    const entry: CalendarEvent = {
      id: editingEventId ?? uid(),
      date: selectedDateKey,
      title: formTitle.trim(),
      time: formTime || undefined,
    };
    if (editingEventId) {
      setEvents(prev => prev.map(e => e.id === editingEventId ? entry : e));
    } else {
      setEvents(prev => [...prev, entry]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 20px' }}>

        {/* Month navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0 10px' }}>
          <button onClick={prevMonth} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '8px', lineHeight: 0, borderRadius: '8px', cursor: 'pointer' }}>
            <ChevronLeft size={22} />
          </button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '1.05em' }}>{MONTHS[viewMonth]}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8em', marginTop: '1px' }}>{viewYear}</div>
          </div>
          <button onClick={nextMonth} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '8px', lineHeight: 0, borderRadius: '8px', cursor: 'pointer' }}>
            <ChevronRight size={22} />
          </button>
        </div>

        {/* Day headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '4px' }}>
          {DAY_HEADERS.map(d => (
            <div key={d} style={{ textAlign: 'center', fontSize: '0.7em', fontWeight: 600, color: 'var(--text-muted)', padding: '4px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {d}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
          {cells.map((day, i) => {
            if (day === null) return <div key={`e-${i}`} style={{ aspectRatio: '1' }} />;

            const today_ = isToday(day);
            const selected = selectedDay === day;
            const hasEvents = eventDays.has(day);

            let bg = 'transparent';
            let color = 'var(--text)';
            let fontWeight: number = 400;

            if (today_) { bg = 'var(--accent)'; color = 'var(--accent-text)'; fontWeight = 700; }
            else if (selected) { bg = 'var(--surface-alt)'; fontWeight = 600; }

            return (
              <div
                key={`d-${day}`}
                onClick={() => setSelectedDay(prev => prev === day ? null : day)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  background: bg,
                  color,
                  fontWeight,
                  fontSize: '0.9em',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  outline: selected && !today_ ? '2px solid var(--accent)' : 'none',
                  outlineOffset: '1px',
                }}>
                  {day}
                </div>
                <div style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  marginTop: '2px',
                  background: hasEvents ? 'var(--accent)' : 'transparent',
                }} />
              </div>
            );
          })}
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid var(--border)', margin: '16px 0' }} />

        {/* Selected day section */}
        {selectedDay === null ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88em', padding: '12px 0' }}>
            Tap a day to view or add events.
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95em' }}>
                  {formatDayHeading(viewYear, viewMonth, selectedDay)}
                </div>
                {isToday(selectedDay) && (
                  <div style={{ fontSize: '0.74em', color: 'var(--accent)', fontWeight: 500, marginTop: '2px' }}>Today</div>
                )}
              </div>
              <button
                onClick={openAdd}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '7px 12px',
                  borderRadius: '10px',
                  border: 'none',
                  background: 'var(--accent)',
                  color: 'var(--accent-text)',
                  fontSize: '0.82em',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Plus size={14} /> Add Event
              </button>
            </div>

            {selectedEvents.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85em', padding: '8px 0' }}>
                No events. Tap Add Event to create one.
              </div>
            ) : (
              selectedEvents.map(event => {
                const timeLabel = event.time ? format12h(event.time) : null;
                return (
                  <div
                    key={event.id}
                    onClick={() => openEdit(event)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      marginBottom: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ width: '4px', alignSelf: 'stretch', borderRadius: '2px', background: 'var(--accent)', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 500, fontSize: '0.95em' }}>{event.title}</div>
                      {timeLabel && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', fontSize: '0.78em', marginTop: '3px' }}>
                          <Clock size={11} />
                          {timeLabel.display} {timeLabel.period}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); handleDelete(event.id); }}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '4px', lineHeight: 0, opacity: 0.6 }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Add/Edit event modal */}
      {showModal && selectedDateKey && (
        <div
          style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'flex-end', zIndex: 30 }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{ background: 'var(--bg)', width: '100%', borderRadius: '20px 20px 0 0', padding: '24px 20px 32px' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <h2 style={{ fontWeight: 600, fontSize: '1.1em' }}>
                {editingEventId ? 'Edit Event' : 'New Event'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '4px' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: '0.8em', color: 'var(--text-muted)', marginBottom: '18px' }}>
              {selectedDay !== null && formatDayHeading(viewYear, viewMonth, selectedDay)}
            </div>

            <div style={{ fontSize: '0.78em', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '6px' }}>Title</div>
            <input
              type="text"
              value={formTitle}
              onChange={e => setFormTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
              placeholder="Event title"
              autoFocus
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                fontSize: '1em',
                outline: 'none',
              }}
            />

            <div style={{ height: '14px' }} />
            <div style={{ fontSize: '0.78em', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '6px' }}>
              Time <span style={{ fontWeight: 400 }}>(optional)</span>
            </div>
            <input
              type="time"
              value={formTime}
              onChange={e => setFormTime(e.target.value)}
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                color: 'var(--text)',
                fontSize: '1em',
                outline: 'none',
              }}
            />

            <button
              onClick={handleSave}
              disabled={!formTitle.trim()}
              style={{
                marginTop: '20px',
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                border: 'none',
                background: formTitle.trim() ? 'var(--accent)' : 'var(--surface-alt)',
                color: formTitle.trim() ? 'var(--accent-text)' : 'var(--text-muted)',
                fontSize: '1em',
                fontWeight: 600,
                cursor: formTitle.trim() ? 'pointer' : 'default',
              }}
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
