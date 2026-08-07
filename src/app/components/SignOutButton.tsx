import { LogOut } from 'lucide-react';

export function SignOutButton({ onSignOut, compact = false }: { onSignOut: () => void; compact?: boolean }) {
  return (
    <button
      onClick={onSignOut}
      title="Sign out"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: compact ? '6px 10px' : '7px 12px',
        borderRadius: 10,
        border: '1px solid rgba(168,85,247,0.25)',
        background: 'rgba(168,85,247,0.06)',
        color: '#c4b5fd',
        fontSize: compact ? 11.5 : 12.5,
        fontWeight: 600,
        fontFamily: "'DM Sans', sans-serif",
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(239,68,68,0.12)';
        e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)';
        e.currentTarget.style.color = '#fca5a5';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(168,85,247,0.06)';
        e.currentTarget.style.borderColor = 'rgba(168,85,247,0.25)';
        e.currentTarget.style.color = '#c4b5fd';
      }}
    >
      <LogOut style={{ width: compact ? 13 : 14, height: compact ? 13 : 14 }} />
      {!compact && 'Sign out'}
    </button>
  );
}
