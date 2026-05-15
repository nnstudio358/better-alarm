import { Bell, CheckSquare, CalendarDays } from 'lucide-react';
import type { TabId } from '../types';

const TABS: { id: TabId; label: string; Icon: React.FC<{ size?: number }> }[] = [
  { id: 'alarms', label: 'Alarms', Icon: Bell },
  { id: 'reminders', label: 'Reminders', Icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
];

interface Props {
  active: TabId;
  onChange: (tab: TabId) => void;
}

export default function BottomNav({ active, onChange }: Props) {
  return (
    <nav
      style={{
        display: 'flex',
        borderTop: '1px solid var(--border)',
        background: 'var(--bg)',
        flexShrink: 0,
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {TABS.map(({ id, label, Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              padding: '10px 0 12px',
              border: 'none',
              background: 'none',
              color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              fontSize: '0.7em',
              fontWeight: isActive ? 600 : 400,
              transition: 'color 0.15s',
            }}
          >
            <Icon size={22} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
