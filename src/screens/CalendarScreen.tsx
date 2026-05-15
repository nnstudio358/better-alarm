import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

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

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const isToday = (day: number) =>
    day === today.getDate() &&
    viewMonth === today.getMonth() &&
    viewYear === today.getFullYear();

  const isCurrentMonth =
    viewMonth === today.getMonth() && viewYear === today.getFullYear();

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '0 16px 16px' }}>
      {/* Month navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0' }}>
        <button
          onClick={prevMonth}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '8px', lineHeight: 0, borderRadius: '8px' }}
        >
          <ChevronLeft size={22} />
        </button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 600, fontSize: '1.05em' }}>{MONTHS[viewMonth]}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.82em', marginTop: '2px' }}>{viewYear}</div>
        </div>
        <button
          onClick={nextMonth}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '8px', lineHeight: 0, borderRadius: '8px' }}
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '8px' }}>
        {DAY_HEADERS.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: '0.72em', fontWeight: 600, color: 'var(--text-muted)', padding: '4px 0', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', flex: 1 }}>
        {cells.map((day, i) => {
          if (day === null) {
            return <div key={`empty-${i}`} />;
          }
          const today_ = isToday(day);
          return (
            <div
              key={`day-${day}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                aspectRatio: '1',
                borderRadius: '50%',
                background: today_ ? 'var(--accent)' : 'transparent',
                color: today_ ? 'var(--accent-text)' : 'var(--text)',
                fontWeight: today_ ? 700 : 400,
                fontSize: '0.9em',
                maxHeight: '44px',
              }}
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Today label */}
      {isCurrentMonth && (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8em', marginTop: '16px' }}>
          Today is {MONTHS[today.getMonth()]} {today.getDate()}, {today.getFullYear()}
        </div>
      )}
    </div>
  );
}
