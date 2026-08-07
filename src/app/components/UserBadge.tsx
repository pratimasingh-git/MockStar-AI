import { getInitials, type AuthUser } from '../lib/authUser';

export function UserBadge({ user, compact = false }: { user: AuthUser | null; compact?: boolean }) {
  if (!user) return null;

  const size = compact ? 26 : 32;

  return (
    <div
      title={user.email}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: compact ? '4px 10px 4px 4px' : '5px 14px 5px 5px',
        borderRadius: 100,
        background: 'rgba(168,85,247,0.06)',
        border: '1px solid rgba(168,85,247,0.18)',
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          flexShrink: 0,
          background: 'linear-gradient(135deg, #a855f7, #e879f9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 700,
          fontSize: compact ? 10 : 11.5,
          color: '#fff',
          letterSpacing: '0.02em',
        }}
      >
        {getInitials(user.name)}
      </div>
      <span
        style={{
          fontSize: compact ? 12.5 : 13.5,
          fontWeight: 600,
          color: '#f0ebff',
          fontFamily: "'DM Sans', sans-serif",
          maxWidth: compact ? 100 : 140,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {user.name}
      </span>
    </div>
  );
}
