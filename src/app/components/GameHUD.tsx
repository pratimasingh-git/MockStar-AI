import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';

const XP_KEY = 'mockstar_xp';
const STREAK_KEY = 'mockstar_streak';

export function getXP(): number {
  return parseInt(localStorage.getItem(XP_KEY) || '0', 10);
}

export function addXP(amount: number): number {
  const next = Math.max(0, getXP() + amount);
  localStorage.setItem(XP_KEY, String(next));
  window.dispatchEvent(new Event('mockstar-xp-changed'));
  return next;
}

export function getStreak(): number {
  return parseInt(localStorage.getItem(STREAK_KEY) || '0', 10);
}

export function bumpStreak(): number {
  const next = getStreak() + 1;
  localStorage.setItem(STREAK_KEY, String(next));
  window.dispatchEvent(new Event('mockstar-xp-changed'));
  return next;
}

export function resetStreak() {
  localStorage.setItem(STREAK_KEY, '0');
  window.dispatchEvent(new Event('mockstar-xp-changed'));
}

export function levelFromXP(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const progress = xp % 100;
  return { level, progress };
}

export function GameHUD({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const sync = () => {
      setXp(getXP());
      setStreak(getStreak());
    };
    sync();
    window.addEventListener('mockstar-xp-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('mockstar-xp-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const { level, progress } = levelFromXP(xp);
  const small = size === 'sm';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div
        title={`${xp} XP`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: small ? '5px 10px' : '6px 12px',
          borderRadius: 100,
          background: 'linear-gradient(135deg, rgba(168,85,247,0.16), rgba(232,121,249,0.1))',
          border: '1px solid rgba(168,85,247,0.32)',
        }}
      >
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
            fontSize: small ? 10.5 : 11.5,
            color: '#e879f9',
            letterSpacing: '0.02em',
          }}
        >
          LV {level}
        </span>
        <div
          style={{
            width: small ? 44 : 60,
            height: 5,
            borderRadius: 3,
            background: 'rgba(255,255,255,0.08)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #a855f7, #e879f9)',
              borderRadius: 3,
              transition: 'width 0.6s ease',
              boxShadow: '0 0 8px rgba(232,121,249,0.6)',
            }}
          />
        </div>
      </div>
      {streak > 0 && (
        <div
          title={`${streak} interview streak`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            color: '#fb923c',
            fontSize: small ? 11 : 12,
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700,
          }}
        >
          <Flame style={{ width: small ? 13 : 14, height: small ? 13 : 14 }} />
          {streak}
        </div>
      )}
    </div>
  );
}
