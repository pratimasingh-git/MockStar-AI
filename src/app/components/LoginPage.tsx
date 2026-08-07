import { useState } from 'react';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, ChevronLeft, AlertCircle } from 'lucide-react';
import { setSession, type AuthUser } from '../lib/authUser';
import { MockStarLogo } from './MockStarLogo';

interface LoginPageProps {
  onLogin: (user: AuthUser) => void;
  onBack?: () => void;
}

export function LoginPage({ onLogin, onBack }: LoginPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  const inputStyle = (field: string) => ({
    width: '100%', padding: '14px 16px 14px 46px', borderRadius: 14, border: `1.5px solid ${focused === field ? 'rgba(168,85,247,0.7)' : 'rgba(168,85,247,0.2)'}`, background: focused === field ? 'rgba(168,85,247,0.07)' : 'rgba(168,85,247,0.04)', color: '#f0ebff', fontSize: 15, fontFamily: "'DM Sans', sans-serif", outline: 'none', boxSizing: 'border-box' as const, transition: 'all 0.25s', boxShadow: focused === field ? '0 0 0 4px rgba(168,85,247,0.1)' : 'none', caretColor: '#a855f7',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        const signupRes = await fetch('http://localhost:5000/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const signupData = await signupRes.json();
        if (!signupRes.ok) throw new Error(signupData.message || 'Could not create account');
      }

      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Invalid email or password');

      setSession(data.token, data.user);
      onLogin(data.user);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @keyframes orbPulse { 0%,100%{opacity:0.35;transform:scale(1);} 50%{opacity:0.6;transform:scale(1.07);} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(20px);} to{opacity:1;transform:translateY(0);} }
        @keyframes shimBtn { 0%{left:-100%;} 100%{left:200%;} }
        @keyframes spinBorder { to{transform:rotate(360deg);} }
        .switch-link:hover { color:#c4b5fd !important; }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#07050f', display: 'flex', fontFamily: "'DM Sans', sans-serif", position: 'relative', overflow: 'hidden' }}>

        {/* Orbs */}
        <div style={{ position: 'absolute', top: '5%', left: '5%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(168,85,247,0.15) 0%,transparent 65%)', animation: 'orbPulse 7s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '5%', right: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle,rgba(232,121,249,0.12) 0%,transparent 65%)', animation: 'orbPulse 9s ease-in-out infinite 3s', pointerEvents: 'none' }} />

        {/* Grid */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(168,85,247,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.03) 1px, transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none' }} />

        {/* Left — branding panel */}
        <div className="hidden lg:flex" style={{ width: '50%', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '64px', borderRight: '1px solid rgba(168,85,247,0.12)' }}>
            <div style={{ marginBottom: 48 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 48 }}>
                <div style={{ borderRadius: 11, boxShadow: '0 0 24px rgba(168,85,247,0.6)', flexShrink: 0 }}><MockStarLogo size={36} /></div>
                <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 20, color: '#f0ebff' }}>MockStar</span>
              </div>
              <h2 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 44, lineHeight: 1.1, letterSpacing: '-0.03em', color: '#f0ebff', marginBottom: 20 }}>
                Interview practice,<br />
                <span style={{ background: 'linear-gradient(135deg,#a855f7,#e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>done right.</span>
              </h2>
              <p style={{ fontSize: 16, color: '#8b7aad', lineHeight: 1.7, maxWidth: 380 }}>Sign in to pick up your resume analysis, mock interviews, and performance history right where you left off.</p>
            </div>
            {/* Feature list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { emoji: '🎯', text: 'Resume-tailored questions every session' },
                { emoji: '👁', text: 'Live body language scoring via webcam' },
                { emoji: '📊', text: 'Detailed performance report after each run' },
              ].map(f => (
                <div key={f.text} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{f.emoji}</span>
                  <span style={{ fontSize: 14, color: '#c4b5fd' }}>{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — login form */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '100%', maxWidth: 420 }}>

            {onBack && (
              <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#8b7aad', fontSize: 13, fontFamily: "'DM Sans', sans-serif", marginBottom: 36, padding: 0, transition: 'color 0.2s' }}
                onMouseEnter={e => (e.target as HTMLElement).style.color = '#c4b5fd'}
                onMouseLeave={e => (e.target as HTMLElement).style.color = '#8b7aad'}
              >
                <ChevronLeft style={{ width: 15, height: 15 }} />
                Back
              </button>
            )}

            {/* Logo (mobile) */}
            <div className="lg:hidden" style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 36 }}>
              <div style={{ borderRadius: 10, boxShadow: '0 0 20px rgba(168,85,247,0.5)', flexShrink: 0 }}><MockStarLogo size={32} /></div>
              <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 18, color: '#f0ebff' }}>MockStar</span>
            </div>

            {/* Heading */}
            <div style={{ marginBottom: 32, animation: 'fadeInUp 0.4s ease-out' }}>
              <h1 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 32, letterSpacing: '-0.025em', color: '#f0ebff', marginBottom: 8 }}>
                {mode === 'login' ? 'Welcome back.' : 'Create your account.'}
              </h1>
              <p style={{ color: '#8b7aad', fontSize: 15 }}>
                {mode === 'login' ? 'Sign in to continue.' : 'Takes about 30 seconds.'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {mode === 'signup' && (
                <div style={{ position: 'relative' }}>
                  <UserIcon style={{ width: 16, height: 16, color: focused === 'name' ? '#a855f7' : '#4b3e72', position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', transition: 'color 0.2s' }} />
                  <input type="text" placeholder="Full name" value={name} onChange={e => setName(e.target.value)} required
                    onFocus={() => setFocused('name')} onBlur={() => setFocused(null)}
                    style={inputStyle('name')}
                  />
                </div>
              )}

              {/* Email */}
              <div style={{ position: 'relative' }}>
                <Mail style={{ width: 16, height: 16, color: focused === 'email' ? '#a855f7' : '#4b3e72', position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', transition: 'color 0.2s' }} />
                <input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} required
                  onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
                  style={inputStyle('email')}
                />
              </div>

              {/* Password */}
              <div style={{ position: 'relative' }}>
                <Lock style={{ width: 16, height: 16, color: focused === 'password' ? '#a855f7' : '#4b3e72', position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', transition: 'color 0.2s' }} />
                <input type={showPass ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required
                  onFocus={() => setFocused('password')} onBlur={() => setFocused(null)}
                  style={{ ...inputStyle('password'), paddingRight: 48 }}
                />
                <button type="button" onClick={() => setShowPass(v => !v)} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#4b3e72', display: 'flex', transition: 'color 0.2s' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#a855f7'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#4b3e72'}
                >
                  {showPass ? <EyeOff style={{ width: 16, height: 16 }} /> : <Eye style={{ width: 16, height: 16 }} />}
                </button>
              </div>

              {error && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
                  <AlertCircle style={{ width: 14, height: 14, color: '#f87171', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#fca5a5' }}>{error}</span>
                </div>
              )}

              <button
                type="submit" disabled={loading}
                style={{ position: 'relative', overflow: 'hidden', width: '100%', padding: '15px', borderRadius: 14, border: 'none', cursor: loading ? 'not-allowed' : 'pointer', background: 'linear-gradient(135deg,#a855f7,#e879f9)', color: '#fff', fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 16, letterSpacing: '-0.01em', boxShadow: '0 0 32px rgba(168,85,247,0.4)', transition: 'all 0.3s', opacity: loading ? 0.75 : 1, boxSizing: 'border-box' }}
              >
                <div style={{ position: 'absolute', top: 0, bottom: 0, width: '40%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.2),transparent)', animation: 'shimBtn 2s ease infinite', transform: 'skewX(-15deg)' }} />
                <span style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  {loading
                    ? <><div style={{ width: 16, height: 16, borderRadius: '50%', border: '2.5px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', animation: 'spinBorder 0.7s linear infinite' }} /> {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
                    : <>{mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight style={{ width: 17, height: 17 }} /></>
                  }
                </span>
              </button>
            </form>

            {/* Switch mode */}
            <p style={{ textAlign: 'center', fontSize: 14, color: '#8b7aad', marginTop: 24 }}>
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError(null); }}
                className="switch-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#a855f7', fontWeight: 600, fontFamily: "'DM Sans', sans-serif", fontSize: 14, transition: 'color 0.2s' }}
              >
                {mode === 'login' ? 'Sign up free' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
