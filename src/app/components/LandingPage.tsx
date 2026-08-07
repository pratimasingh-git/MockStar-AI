import { useState, useEffect } from 'react';
import { Zap, ArrowRight, Star, Users, Trophy, Flame } from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
}

const STATS = [
  { icon: Users,  value: '12,400+', label: 'Candidates trained',  color: '#a855f7' },
  { icon: Trophy, value: '94%',     label: 'Interview success rate', color: '#e879f9' },
  { icon: Star,   value: '4.9★',    label: 'Average rating',      color: '#f59e0b' },
  { icon: Flame,  value: '60+ XP',  label: 'Earned per session',  color: '#22d3ee' },
];

const WORDS = ['confidence.', 'clarity.', 'your offer.'];

export function LandingPage({ onLogin }: LandingPageProps) {
  const [wordIdx, setWordIdx] = useState(0);
  const [fading, setFading] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const t = setInterval(() => {
      setFading(true);
      setTimeout(() => { setWordIdx(i => (i + 1) % WORDS.length); setFading(false); }, 350);
    }, 2400);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const move = (e: MouseEvent) => setMousePos({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 });
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  return (
    <>
      <style>{`
        @keyframes orbFloat1 { 0%,100%{transform:translate(0,0) scale(1);} 33%{transform:translate(40px,-30px) scale(1.08);} 66%{transform:translate(-20px,20px) scale(0.95);} }
        @keyframes orbFloat2 { 0%,100%{transform:translate(0,0) scale(1);} 33%{transform:translate(-50px,30px) scale(1.05);} 66%{transform:translate(30px,-40px) scale(0.97);} }
        @keyframes orbFloat3 { 0%,100%{transform:translate(0,0);} 50%{transform:translate(20px,-20px);} }
        @keyframes fadeInUp  { from{opacity:0;transform:translateY(28px);} to{opacity:1;transform:translateY(0);} }
        @keyframes wordFade  { from{opacity:0;transform:translateY(12px);} to{opacity:1;transform:translateY(0);} }
        @keyframes shimBtn   { 0%{left:-100%;} 100%{left:200%;} }
        @keyframes gridLine  { from{opacity:0;} to{opacity:1;} }
        @keyframes floatStat { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-6px);} }
        @keyframes spinRing  { to{transform:rotate(360deg);} }
        @keyframes pulseGlow { 0%,100%{opacity:0.5;} 50%{opacity:1;} }
        @keyframes scanH     { 0%,100%{top:0%;opacity:0;} 5%,95%{opacity:0.4;} 50%{top:100%;} }

        .landing-btn:hover { transform:scale(1.04); box-shadow: 0 0 48px rgba(168,85,247,0.7), 0 0 96px rgba(168,85,247,0.3) !important; }
        .landing-btn:active { transform:scale(0.98); }
        .stat-card:hover { transform:translateY(-4px) scale(1.02); border-color:rgba(168,85,247,0.4) !important; }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#07050f', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', fontFamily: "'DM Sans', sans-serif" }}>

        {/* Dynamic spotlight following mouse */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: `radial-gradient(circle 600px at ${mousePos.x}% ${mousePos.y}%, rgba(168,85,247,0.07) 0%, transparent 70%)`, transition: 'background 0.4s ease' }} />

        {/* Grid overlay */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(168,85,247,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.04) 1px, transparent 1px)', backgroundSize: '60px 60px', pointerEvents: 'none', animation: 'gridLine 1.5s ease-out' }} />

        {/* Animated orbs */}
        <div style={{ position: 'absolute', top: '8%',  left: '12%', width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.18) 0%, transparent 65%)', animation: 'orbFloat1 12s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '8%', width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle, rgba(232,121,249,0.14) 0%, transparent 65%)', animation: 'orbFloat2 15s ease-in-out infinite', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '45%', right: '20%', width: 280, height: 280, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,0.1) 0%, transparent 65%)', animation: 'orbFloat3 9s ease-in-out infinite', pointerEvents: 'none' }} />

        {/* Scan line */}
        <div style={{ position: 'absolute', left: 0, right: 0, height: '1px', background: 'linear-gradient(90deg,transparent,rgba(168,85,247,0.4),transparent)', animation: 'scanH 8s ease-in-out infinite', pointerEvents: 'none' }} />

        {/* Nav */}
        <nav style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 48px', zIndex: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#a855f7,#e879f9)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(168,85,247,0.6)' }}>
              <Zap style={{ width: 18, height: 18, color: '#fff' }} />
            </div>
            <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 20, color: '#f0ebff', letterSpacing: '-0.02em' }}>MockStar</span>
          </div>
          <button
            onClick={onLogin}
            style={{ padding: '9px 22px', borderRadius: 100, border: '1px solid rgba(168,85,247,0.4)', background: 'rgba(168,85,247,0.08)', color: '#c4b5fd', fontSize: 14, fontFamily: "'DM Sans', sans-serif", fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => { (e.target as HTMLElement).style.background = 'rgba(168,85,247,0.18)'; (e.target as HTMLElement).style.borderColor = 'rgba(168,85,247,0.7)'; }}
            onMouseLeave={e => { (e.target as HTMLElement).style.background = 'rgba(168,85,247,0.08)'; (e.target as HTMLElement).style.borderColor = 'rgba(168,85,247,0.4)'; }}
          >
            Sign in
          </button>
        </nav>

        {/* Hero content */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '0 24px', maxWidth: 860 }}>

          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 18px', borderRadius: 100, border: '1px solid rgba(168,85,247,0.4)', background: 'rgba(168,85,247,0.1)', marginBottom: 36, animation: 'fadeInUp 0.6s ease-out 0.1s both' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 8px #4ade80', animation: 'pulseGlow 1.5s ease-in-out infinite' }} />
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, letterSpacing: '0.14em', color: '#c4b5fd', textTransform: 'uppercase' }}>AI-powered interview training</span>
          </div>

          {/* Headline */}
          <h1 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 'clamp(3rem, 7vw, 5.5rem)', lineHeight: 1.0, letterSpacing: '-0.04em', marginBottom: 0, animation: 'fadeInUp 0.6s ease-out 0.2s both' }}>
            <span style={{ color: '#f0ebff' }}>Practice until</span>
            <br />
            <span style={{ background: 'linear-gradient(135deg, #a855f7 0%, #e879f9 50%, #22d3ee 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundSize: '200%', display: 'inline-block', transition: 'opacity 0.35s, transform 0.35s', opacity: fading ? 0 : 1, transform: fading ? 'translateY(10px)' : 'translateY(0)' }}>
              {WORDS[wordIdx]}
            </span>
          </h1>

          {/* One-liner */}
          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: '#8b7aad', lineHeight: 1.6, marginTop: 28, marginBottom: 48, maxWidth: 520, animation: 'fadeInUp 0.6s ease-out 0.35s both' }}>
            Upload your résumé. Face an AI interviewer. Earn XP, climb levels, and land the role you deserve.
          </p>

          {/* CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, animation: 'fadeInUp 0.6s ease-out 0.45s both' }}>
            <button
              onClick={onLogin}
              className="landing-btn"
              style={{ position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 10, padding: '16px 36px', borderRadius: 16, border: 'none', cursor: 'pointer', fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 18, letterSpacing: '-0.01em', color: '#fff', background: 'linear-gradient(135deg, #a855f7, #e879f9)', boxShadow: '0 0 40px rgba(168,85,247,0.5), 0 0 80px rgba(168,85,247,0.2)', transition: 'all 0.25s' }}
            >
              <div style={{ position: 'absolute', top: 0, bottom: 0, width: '45%', background: 'linear-gradient(90deg,transparent,rgba(255,255,255,0.25),transparent)', animation: 'shimBtn 2.5s ease infinite', transform: 'skewX(-15deg)' }} />
              <Zap style={{ width: 20, height: 20, position: 'relative' }} />
              <span style={{ position: 'relative' }}>Start your journey</span>
              <ArrowRight style={{ width: 18, height: 18, position: 'relative' }} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 20px', borderRadius: 14, border: '1px solid rgba(168,85,247,0.2)', background: 'rgba(168,85,247,0.05)', color: '#8b7aad', fontSize: 14 }}>
              <span>No credit card required</span>
            </div>
          </div>

          {/* Decorative ring */}
          <div style={{ position: 'absolute', width: 700, height: 700, borderRadius: '50%', border: '1px solid rgba(168,85,247,0.06)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none', animation: 'spinRing 40s linear infinite' }} />
          <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', border: '1px solid rgba(232,121,249,0.05)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none', animation: 'spinRing 30s linear infinite reverse' }} />
        </div>

        {/* Stats row */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 14, marginTop: 80, padding: '0 24px', flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeInUp 0.6s ease-out 0.6s both' }}>
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className="stat-card"
              style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderRadius: 16, background: 'rgba(15,12,30,0.8)', border: '1px solid rgba(168,85,247,0.18)', backdropFilter: 'blur(12px)', transition: 'all 0.25s', animation: `floatStat 4s ease-in-out infinite ${i * 0.6}s`, cursor: 'default' }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${s.color}18`, border: `1px solid ${s.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <s.icon style={{ width: 17, height: 17, color: s.color }} />
              </div>
              <div>
                <p style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 18, color: '#f0ebff', lineHeight: 1, marginBottom: 2 }}>{s.value}</p>
                <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#8b7aad', letterSpacing: '0.06em' }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <p style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#4b3e72', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
          MOCKSTAR · AI INTERVIEW TRAINING PLATFORM
        </p>
      </div>
    </>
  );
}
