import { useState } from 'react';
import { Plus, Bell, Trash2, X } from 'lucide-react';
import type { Alarm, Recurrence } from '../types';
import { format12h } from '../utils/time';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const RECURRENCE_LABELS: Record<Recurrence, string> = {
  once: 'Once',
  daily: 'Every day',
  weekdays: 'Weekdays',
  weekly: 'Weekly',
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

interface Props {
  alarms: Alarm[];
  setAlarms: (v: Alarm[] | ((p: Alarm[]) => Alarm[])) => void;
}

export default function AlarmsScreen({ alarms, setAlarms }: Props) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTime, setFormTime] = useState('07:00');
  const [formLabel, setFormLabel] = useState('');
  const [formRecurrence, setFormRecurrence] = useState<Recurrence>('daily');
  const [formWeekday, setFormWeekday] = useState(1);

  const openAdd = () => {
    setEditingId(null);
    setFormTime('07:00');
    setFormLabel('');
    setFormRecurrence('daily');
    setFormWeekday(1);
    setShowModal(true);
  };

  const openEdit = (alarm: Alarm) => {
    setEditingId(alarm.id);
    setFormTime(alarm.time);
    setFormLabel(alarm.label);
    setFormRecurrence(alarm.recurrence);
    setFormWeekday(alarm.weekday ?? 1);
    setShowModal(true);
  };

  const handleSave = () => {
    const next: Alarm = {
      id: editingId ?? uid(),
      label: formLabel.trim() || 'Alarm',
      time: formTime,
      enabled: alarms.find(a => a.id === editingId)?.enabled ?? true,
      recurrence: formRecurrence,
      weekday: formRecurrence === 'weekly' ? formWeekday : undefined,
    };
    if (editingId) {
      setAlarms(prev => prev.map(a => a.id === editingId ? next : a));
    } else {
      setAlarms(prev => [...prev, next]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const handleToggle = (id: string) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a));
  };

  const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px 16px' }}>
        {sorted.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '80px' }}>
            <Bell size={52} style={{ marginBottom: '14px', opacity: 0.3 }} />
            <p style={{ fontSize: '0.9em' }}>No alarms yet. Tap + to add one.</p>
          </div>
        ) : (
          sorted.map(alarm => (
            <div
              key={alarm.id}
              onClick={() => openEdit(alarm)}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '14px',
                padding: '14px 16px',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                opacity: alarm.enabled ? 1 : 0.45,
                transition: 'opacity 0.2s',
              }}
            >
              <div>
                {(() => {
                  const { display, period } = format12h(alarm.time);
                  return (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px', lineHeight: 1 }}>
                      <span style={{ fontSize: '2.2em', fontWeight: 600, letterSpacing: '-0.02em' }}>{display}</span>
                      <span style={{ fontSize: '0.82em', fontWeight: 500, color: 'var(--text-muted)' }}>{period}</span>
                    </div>
                  );
                })()}
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8em', marginTop: '5px' }}>
                  {alarm.label} · {RECURRENCE_LABELS[alarm.recurrence]}
                  {alarm.recurrence === 'weekly' && alarm.weekday !== undefined
                    ? ` (${DAYS[alarm.weekday]})`
                    : ''}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(alarm.id); }}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '6px', lineHeight: 0 }}
                >
                  <Trash2 size={16} />
                </button>
                <div
                  role="switch"
                  aria-checked={alarm.enabled}
                  onClick={e => { e.stopPropagation(); handleToggle(alarm.id); }}
                  style={{
                    width: '46px',
                    height: '28px',
                    borderRadius: '14px',
                    background: alarm.enabled ? 'var(--accent)' : 'var(--surface-alt)',
                    position: 'relative',
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'background 0.2s',
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: '4px',
                    left: alarm.enabled ? '22px' : '4px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: '#fff',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                    transition: 'left 0.2s',
                  }} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* FAB */}
      <button
        onClick={openAdd}
        style={{
          position: 'absolute',
          bottom: '80px',
          right: '20px',
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          background: 'var(--accent)',
          color: 'var(--accent-text)',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(0,0,0,0.2)',
          zIndex: 10,
        }}
      >
        <Plus size={24} />
      </button>

      {/* Modal */}
      {showModal && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'flex-end',
            zIndex: 30,
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            style={{ background: 'var(--bg)', width: '100%', borderRadius: '20px 20px 0 0', padding: '24px 20px 32px' }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
              <h2 style={{ fontWeight: 600, fontSize: '1.1em' }}>
                {editingId ? 'Edit Alarm' : 'New Alarm'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '4px' }}>
                <X size={20} />
              </button>
            </div>

            <FieldLabel>Time</FieldLabel>
            <input
              type="time"
              value={formTime}
              onChange={e => setFormTime(e.target.value)}
              style={inputStyle()}
            />

            <div style={{ height: '14px' }} />
            <FieldLabel>Label</FieldLabel>
            <input
              type="text"
              value={formLabel}
              onChange={e => setFormLabel(e.target.value)}
              placeholder="Alarm"
              style={inputStyle()}
            />

            <div style={{ height: '14px' }} />
            <FieldLabel>Repeat</FieldLabel>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(['once', 'daily', 'weekdays', 'weekly'] as Recurrence[]).map(r => (
                <button
                  key={r}
                  onClick={() => setFormRecurrence(r)}
                  style={pillStyle(formRecurrence === r)}
                >
                  {RECURRENCE_LABELS[r]}
                </button>
              ))}
            </div>

            {formRecurrence === 'weekly' && (
              <>
                <div style={{ height: '14px' }} />
                <FieldLabel>Day</FieldLabel>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {DAYS.map((day, i) => (
                    <button
                      key={day}
                      onClick={() => setFormWeekday(i)}
                      style={{
                        flex: 1,
                        padding: '7px 0',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        background: formWeekday === i ? 'var(--accent)' : 'var(--surface)',
                        color: formWeekday === i ? 'var(--accent-text)' : 'var(--text)',
                        fontSize: '0.72em',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button onClick={handleSave} style={saveButtonStyle()}>
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: '0.78em', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '6px' }}>
      {children}
    </div>
  );
}

function inputStyle(): React.CSSProperties {
  return {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '10px',
    border: '1px solid var(--border)',
    background: 'var(--surface)',
    color: 'var(--text)',
    fontSize: '1em',
    outline: 'none',
  };
}

function pillStyle(active: boolean): React.CSSProperties {
  return {
    padding: '7px 16px',
    borderRadius: '20px',
    border: '1px solid var(--border)',
    background: active ? 'var(--accent)' : 'var(--surface)',
    color: active ? 'var(--accent-text)' : 'var(--text)',
    fontSize: '0.85em',
    fontWeight: active ? 600 : 400,
    cursor: 'pointer',
  };
}

function saveButtonStyle(): React.CSSProperties {
  return {
    marginTop: '20px',
    width: '100%',
    padding: '14px',
    borderRadius: '12px',
    border: 'none',
    background: 'var(--accent)',
    color: 'var(--accent-text)',
    fontSize: '1em',
    fontWeight: 600,
    cursor: 'pointer',
  };
}
