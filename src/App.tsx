import { useState, useEffect, useRef } from 'react';
import { Palette, Bell } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { useLocalStorage } from './hooks/useLocalStorage';
import BottomNav from './components/BottomNav';
import ThemeSelector from './components/ThemeSelector';
import AlarmsScreen from './screens/AlarmsScreen';
import RemindersScreen from './screens/RemindersScreen';
import CalendarScreen from './screens/CalendarScreen';
import type { Alarm, TabId } from './types';
import { format12h } from './utils/time';

const SCREEN_TITLES: Record<TabId, string> = {
  alarms: 'Alarms',
  reminders: 'Reminders',
  calendar: 'Calendar',
};

function startAlarmAudio(): { stop: () => void } {
  let active = true;
  let ctx: AudioContext | null = null;

  const beep = () => {
    if (!active) return;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.55);
      setTimeout(beep, 1400);
    } catch {
      // Audio blocked by browser — visual-only alarm
    }
  };

  beep();

  return {
    stop: () => {
      active = false;
      ctx?.close().catch(() => {});
    },
  };
}

function AppInner() {
  const [activeTab, setActiveTab] = useState<TabId>('alarms');
  const [showThemes, setShowThemes] = useState(false);
  const [alarms, setAlarms] = useLocalStorage<Alarm[]>('alarms', []);
  const [firingAlarm, setFiringAlarm] = useState<Alarm | null>(null);

  const audioRef = useRef<{ stop: () => void } | null>(null);
  const firedRef = useRef<Set<string>>(new Set());
  const snoozeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Alarm check loop — runs every second regardless of active tab
  useEffect(() => {
    const interval = setInterval(() => {
      if (firingAlarm) return;
      const now = new Date();
      if (now.getSeconds() > 2) return; // only check in first 3s of each minute

      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const dateStr = now.toDateString();
      const day = now.getDay();

      for (const alarm of alarms) {
        if (!alarm.enabled || alarm.time !== timeStr) continue;
        const key = `${alarm.id}|${dateStr}|${timeStr}`;
        if (firedRef.current.has(key)) continue;

        let fire = false;
        switch (alarm.recurrence) {
          case 'once':
          case 'daily': fire = true; break;
          case 'weekdays': fire = day >= 1 && day <= 5; break;
          case 'weekly': fire = alarm.weekday === day; break;
        }

        if (fire) {
          firedRef.current.add(key);
          setFiringAlarm(alarm);
          if (alarm.recurrence === 'once') {
            setAlarms(prev => prev.map(a => a.id === alarm.id ? { ...a, enabled: false } : a));
          }
          break;
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [alarms, firingAlarm, setAlarms]);

  // Sound on/off with alarm
  useEffect(() => {
    if (firingAlarm) {
      audioRef.current = startAlarmAudio();
    } else {
      audioRef.current?.stop();
      audioRef.current = null;
    }
  }, [firingAlarm?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDismiss = () => {
    if (snoozeRef.current) clearTimeout(snoozeRef.current);
    setFiringAlarm(null);
  };

  const handleSnooze = () => {
    const alarm = firingAlarm!;
    setFiringAlarm(null);
    snoozeRef.current = setTimeout(() => setFiringAlarm(alarm), 5 * 60 * 1000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg)', color: 'var(--text)', fontFamily: 'var(--font-family)', fontSize: 'var(--font-size-base)', position: 'relative', overflow: 'hidden' }}>
      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '14px 20px',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        <h1 style={{ fontWeight: 700, fontSize: '1.2em', letterSpacing: '-0.01em' }}>
          {SCREEN_TITLES[activeTab]}
        </h1>
        <button
          onClick={() => setShowThemes(true)}
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '10px',
            padding: '8px 10px',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.78em',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          <Palette size={15} />
          Theme
        </button>
      </header>

      {/* Screen content */}
      <main style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {activeTab === 'alarms' && <AlarmsScreen alarms={alarms} setAlarms={setAlarms} />}
        {activeTab === 'reminders' && <RemindersScreen />}
        {activeTab === 'calendar' && <CalendarScreen />}
      </main>

      {/* Bottom nav */}
      <BottomNav active={activeTab} onChange={setActiveTab} />

      {/* Theme selector */}
      {showThemes && <ThemeSelector onClose={() => setShowThemes(false)} />}

      {/* Alarm firing overlay */}
      {firingAlarm && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'var(--accent)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '32px',
        }}>
          <Bell size={56} color="var(--accent-text)" style={{ marginBottom: '24px', opacity: 0.9 }} />
          {(() => {
            const { display, period } = format12h(firingAlarm.time);
            return (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                <span style={{ fontSize: '4.5em', fontWeight: 700, color: 'var(--accent-text)', letterSpacing: '-0.03em', lineHeight: 1 }}>
                  {display}
                </span>
                <span style={{ fontSize: '1.6em', fontWeight: 600, color: 'var(--accent-text)', opacity: 0.85 }}>
                  {period}
                </span>
              </div>
            );
          })()}
          <div style={{ color: 'var(--accent-text)', opacity: 0.8, marginTop: '12px', fontSize: '1.1em', fontWeight: 500 }}>
            {firingAlarm.label}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '52px', width: '100%', maxWidth: '280px' }}>
            <button
              onClick={handleSnooze}
              style={{
                padding: '15px',
                borderRadius: '14px',
                border: '2px solid rgba(255,255,255,0.5)',
                background: 'rgba(255,255,255,0.15)',
                color: 'var(--accent-text)',
                fontSize: '1em',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'var(--font-family)',
              }}
            >
              Snooze 5 min
            </button>
            <button
              onClick={handleDismiss}
              style={{
                padding: '15px',
                borderRadius: '14px',
                border: 'none',
                background: 'var(--accent-text)',
                color: 'var(--accent)',
                fontSize: '1em',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'var(--font-family)',
              }}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}
