import { X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface Props {
  onClose: () => void;
}

export default function ThemeSelector({ onClose }: Props) {
  const { theme: currentTheme, setThemeId, allThemes } = useTheme();

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(0,0,0,0.4)',
        zIndex: 40,
        display: 'flex',
        alignItems: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--bg)',
          width: '100%',
          borderRadius: '20px 20px 0 0',
          padding: '20px',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontWeight: 600, fontSize: '1em' }}>Theme</span>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
          {allThemes.map(t => {
            const isSelected = t.id === currentTheme.id;
            return (
              <button
                key={t.id}
                onClick={() => { setThemeId(t.id); onClose(); }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 4px',
                  border: isSelected ? `2px solid ${t.swatch}` : '2px solid transparent',
                  borderRadius: '12px',
                  background: isSelected ? 'var(--surface)' : 'none',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: t.swatch,
                    boxShadow: isSelected ? `0 0 0 3px ${t.swatch}40` : 'none',
                  }}
                />
                <span style={{ fontSize: '0.7em', color: 'var(--text)', fontWeight: isSelected ? 600 : 400 }}>
                  {t.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
