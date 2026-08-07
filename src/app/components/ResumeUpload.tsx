import { Upload, FileText, X, Eye, BarChart2, Sparkles, AlertCircle, Zap, Star } from 'lucide-react';
import { MockStarLogo } from './MockStarLogo';
import { GameHUD } from './GameHUD';
import { SignOutButton } from './SignOutButton';
import { UserBadge } from './UserBadge';
import { getCurrentUser } from '../lib/authUser';
import { useState, useEffect, useRef } from 'react';

interface ResumeUploadProps {
  onResumeUploaded: (resumeData: any) => void;
  onSignOut: () => void;
}

interface AtsResult {
  overall: number;
  format: number;
  keywords: number;
  skills: number;
  readability: number;
  grade: string;
  detectedSkills: string[];
  warnings: string[];
}

const MOCK_ATS: AtsResult = {
  overall: 84,
  format: 91,
  keywords: 78,
  skills: 88,
  readability: 82,
  grade: 'B+',
  detectedSkills: ['Product Strategy', 'Agile', 'SQL', 'Stakeholder Mgmt', 'Figma', 'OKRs', 'A/B Testing'],
  warnings: ['Missing LinkedIn URL', 'Quantify outcomes in 2021 role'],
};

const SKILL_GRADIENTS = [
  'linear-gradient(135deg, #a855f7, #e879f9)',
  'linear-gradient(135deg, #22d3ee, #3b82f6)',
  'linear-gradient(135deg, #4ade80, #22d3ee)',
  'linear-gradient(135deg, #e879f9, #f59e0b)',
  'linear-gradient(135deg, #f59e0b, #f43f5e)',
  'linear-gradient(135deg, #3b82f6, #a855f7)',
  'linear-gradient(135deg, #4ade80, #a855f7)',
];

const BREAKDOWN = [
  { key: 'format', label: 'Format & Structure', color: '#4ade80' },
  { key: 'keywords', label: 'Keyword Density', color: '#f59e0b' },
  { key: 'skills', label: 'Skills Clarity', color: '#22d3ee' },
  { key: 'readability', label: 'Readability', color: '#a855f7' },
];

function useCountUp(target: number, duration = 1200, active = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    setVal(0);
    let t0: number | null = null;
    const tick = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / duration, 1);
      setVal(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [active, target]);
  return val;
}

function AnimatedBorder({ children, spinning = false }: { children: React.ReactNode; spinning?: boolean }) {
  return (
    <div className="relative rounded-2xl" style={{ padding: '1.5px' }}>
      <div className="absolute inset-0 rounded-2xl overflow-hidden">
        {spinning ? (
          <div
            className="absolute"
            style={{
              width: '300%', height: '300%', top: '-100%', left: '-100%',
              background: 'conic-gradient(from 0deg, #a855f7, #e879f9, #22d3ee, #4ade80, #a855f7)',
              animation: 'spinBorder 2s linear infinite',
            }}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'rgba(168,85,247,0.35)' }} />
        )}
      </div>
      <div className="relative rounded-2xl" style={{ background: '#0f0c1e' }}>
        {children}
      </div>
    </div>
  );
}

function GradeRing({ score, active }: { score: number; active: boolean }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const displayScore = useCountUp(score, 1200, active);
  const offset = circ - (displayScore / 100) * circ;

  return (
    <div className="flex flex-col items-center">
      <div className="relative inline-flex items-center justify-center">
        <svg viewBox="0 0 128 128" className="w-40 h-40 -rotate-90">
          <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(168,85,247,0.12)" strokeWidth="10" />
          <circle
            cx="64" cy="64" r={r} fill="none"
            stroke="url(#scoreGrad)" strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1)', filter: 'drop-shadow(0 0 10px rgba(168,85,247,0.7))' }}
          />
          <defs>
            <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#e879f9" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="font-mono text-4xl font-semibold" style={{ background: 'linear-gradient(135deg, #a855f7, #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {displayScore}
          </span>
          <span className="text-xs" style={{ color: '#8b7aad' }}>/ 100</span>
        </div>
      </div>
    </div>
  );
}
function authHeaders() {
  const token = localStorage.getItem('mockstar_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}
<<<<<<< HEAD

=======
>>>>>>> 52bfccd1dfb2309d79f11e40d440b9d6d81863fb


export function ResumeUpload({ onResumeUploaded, onSignOut }: ResumeUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'done'>('idle');
  const [ats, setAts] = useState<AtsResult | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const [chipDelays, setChipDelays] = useState<number[]>([]);
  const [resumeRecord, setResumeRecord] = useState<any>(null);
  const [hoverCard, setHoverCard] = useState<number | null>(null);
  const [targetRole, setTargetRole] = useState('');
  const mousePos = useRef({ x: 0, y: 0 });
  const user = getCurrentUser();

  useEffect(() => {
    const move = (e: MouseEvent) => { mousePos.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);

  const handleFile = async (file: File) => {
    setUploadedFile(file);
    setScanState('scanning');

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('target_role', targetRole);

      const res = await fetch('http://localhost:5000/api/resume/upload', {
        method: 'POST',
        headers: authHeaders(),
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        console.error('Resume upload failed:', data);
        setScanState('idle');
        return;
      }

      setResumeRecord(data.resume);

      const reasons: string[] = JSON.parse(data.resume.strength_reasons || '[]');
      const score = data.resume.strength_score ?? 0;

      const realAts: AtsResult = {
        overall: score,
        format: score,
        keywords: score,
        skills: score,
        readability: score,
        grade: data.resume.ats_strength ?? 'N/A',
        detectedSkills: [],
        warnings: reasons,
      };

      setAts(realAts);
      setScanState('done');
      setChipDelays([]);
    } catch (err) {
      console.error('Failed to upload resume:', err);
      setScanState('idle');
    }
  };
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };
  const handleStart = async () => {
    setIsStarting(true);
    onResumeUploaded({
      id: resumeRecord.id,
      target_role: resumeRecord.target_role,
    });
  };

  const features = [
    { icon: Sparkles, label: 'Resume-Tailored Questions', desc: 'AI reads your background and asks what an actual hiring manager would.' },
    { icon: Eye, label: 'Real-Time Body Language', desc: 'Live scoring of eye contact, posture, and confidence as you speak.' },
    { icon: BarChart2, label: 'Full Performance Report', desc: 'Detailed coaching notes and dimension scores after every session.' },
  ];

  return (
    <>
      <style>{`
        @keyframes spinBorder { to { transform: rotate(360deg); } }
        @keyframes floatUp { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
        @keyframes pulseOrb { 0%,100% { opacity: 0.4; transform: scale(1); } 50% { opacity: 0.7; transform: scale(1.1); } }
        @keyframes gradShift { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        @keyframes shimmerBtn { 0% { left: -100%; } 100% { left: 200%; } }
        @keyframes scanDown { 0% { top: 0%; opacity: 0; } 5% { opacity: 1; } 95% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
        @keyframes popIn { from { opacity: 0; transform: scale(0.6) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
        @keyframes fadeSlide { from { opacity: 0; transform: translateX(-12px); } to { opacity: 1; transform: translateX(0); } }
        .heading-grad {
          background: linear-gradient(135deg, #f0ebff 0%, #d8b4fe 40%, #e879f9 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .card-hover { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .card-hover:hover { transform: translateY(-2px); box-shadow: 0 0 28px rgba(168,85,247,0.22); }
      `}</style>

      <div className="min-h-screen flex" style={{ background: '#07050f', fontFamily: "'DM Sans', sans-serif" }}>
        {/* Ambient orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div style={{ position: 'absolute', top: '10%', left: '15%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 65%)', animation: 'pulseOrb 6s ease-in-out infinite' }} />
          <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(232,121,249,0.12) 0%, transparent 65%)', animation: 'pulseOrb 8s ease-in-out infinite 2s' }} />
          <div style={{ position: 'absolute', top: '60%', left: '5%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,0.08) 0%, transparent 65%)', animation: 'pulseOrb 7s ease-in-out infinite 4s' }} />
        </div>

        {/* Left — brand */}
        <div className="relative z-10 flex flex-col justify-between p-12 lg:p-16 w-full lg:w-1/2" style={{ borderRight: '1px solid rgba(168,85,247,0.12)' }}>

          {/* Logo + HUD */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div style={{ borderRadius: 10, boxShadow: '0 0 20px rgba(168,85,247,0.5)', flexShrink: 0 }}>
                <MockStarLogo size={32} />
              </div>
              <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em', color: '#f0ebff' }}>MockStar</span>
            </div>
            <div className="flex items-center gap-3">
              <UserBadge user={user} />
              <GameHUD />
              <SignOutButton onSignOut={onSignOut} compact />
            </div>
          </div>

          {/* Hero text */}
          <div className="py-10">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 100, border: '1px solid rgba(168,85,247,0.35)', background: 'rgba(168,85,247,0.1)', marginBottom: 24 }}>
              <Star style={{ width: 12, height: 12, color: '#a855f7' }} />
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.12em', color: '#c4b5fd', textTransform: 'uppercase' }}>AI-powered interview coaching</span>
            </div>

            <h1 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 'clamp(2.8rem, 5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.03em', marginBottom: 20 }}>
              <span style={{ color: '#f0ebff' }}>Interview with<br /></span>
              <span className="heading-grad">confidence.</span>
              <br /><span style={{ color: '#f0ebff' }}>Land the role.</span>
            </h1>

            <p style={{ color: '#8b7aad', fontSize: 16, lineHeight: 1.7, maxWidth: 380, marginBottom: 48 }}>
              Upload your resume, get an instant ATS score, then jump into a live AI mock interview with real-time body language coaching.
            </p>

            {/* Feature cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {features.map((f, i) => (
                <div
                  key={f.label}
                  className="card-hover"
                  onMouseEnter={() => setHoverCard(i)}
                  onMouseLeave={() => setHoverCard(null)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 16, padding: '16px 20px',
                    borderRadius: 16,
                    background: hoverCard === i ? 'rgba(168,85,247,0.1)' : 'rgba(168,85,247,0.04)',
                    border: `1px solid ${hoverCard === i ? 'rgba(168,85,247,0.4)' : 'rgba(168,85,247,0.12)'}`,
                    cursor: 'default',
                    animation: `fadeSlide 0.4s ease-out ${i * 0.1}s both`,
                  }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, #a855f7, #e879f9)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: hoverCard === i ? '0 0 16px rgba(168,85,247,0.5)' : 'none', transition: 'box-shadow 0.2s' }}>
                    <f.icon style={{ width: 18, height: 18, color: '#fff' }} />
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 14, color: '#f0ebff', marginBottom: 4, fontFamily: "'Bricolage Grotesque', sans-serif" }}>{f.label}</p>
                    <p style={{ fontSize: 13, color: '#8b7aad', lineHeight: 1.5 }}>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Social proof */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', gap: -8 }}>
              {['#a855f7', '#e879f9', '#22d3ee', '#4ade80', '#f59e0b'].map((c, i) => (
                <div key={i} style={{ width: 30, height: 30, borderRadius: '50%', background: `${c}22`, border: `2px solid #07050f`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: c, marginLeft: i > 0 ? -8 : 0, fontFamily: "'JetBrains Mono', monospace" }}>
                  {['J','A','M','R','S'][i]}
                </div>
              ))}
            </div>
            <span style={{ fontSize: 13, color: '#8b7aad' }}>
              <span style={{ color: '#f0ebff', fontWeight: 600 }}>12,000+</span> candidates coached
            </span>
          </div>
        </div>

        {/* Right — upload + ATS */}
        <div className="relative z-10 flex items-center justify-center p-10 lg:p-14 w-full lg:w-1/2">
          <div style={{ width: '100%', maxWidth: 440 }}>

            {/* Header */}
            <div style={{ marginBottom: 28 }}>
              <h2 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 28, letterSpacing: '-0.02em', color: '#f0ebff', marginBottom: 8 }}>
                {scanState === 'done' ? '✦ ATS Report Ready' : 'Upload your resume'}
              </h2>
              <p style={{ color: '#8b7aad', fontSize: 14, lineHeight: 1.6 }}>
                {scanState === 'done' ? "Here's how your resume scores against applicant tracking systems." : "We'll scan it for ATS compatibility, then build your personalised interview."}
              </p>
            </div>
{scanState === 'idle' && (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: 'block', fontSize: 13, color: '#8b7aad', marginBottom: 8 }}>
      What role are you applying for?
    </label>
    <input
      type="text"
      value={targetRole}
      onChange={(e) => setTargetRole(e.target.value)}
      placeholder="e.g. Senior Product Manager"
      style={{
        width: '100%', padding: '12px 16px', borderRadius: 12,
        background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.25)',
        color: '#f0ebff', fontSize: 14, outline: 'none',
      }}
    />
  </div>
)}
            {/* Drop zone */}
            {scanState === 'idle' && (
              <label style={{ display: 'block', cursor: 'pointer' }}>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  style={{
                    position: 'relative', borderRadius: 20, padding: '1.5px',
                    background: isDragging ? 'conic-gradient(from 0deg, #a855f7, #e879f9, #22d3ee, #a855f7)' : 'rgba(168,85,247,0.25)',
                    transition: 'all 0.3s',
                  }}
                >
                  {isDragging && (
                    <div style={{ position: 'absolute', inset: 0, borderRadius: 20, overflow: 'hidden' }}>
                      <div style={{ position: 'absolute', width: '300%', height: '300%', top: '-100%', left: '-100%', background: 'conic-gradient(from 0deg, #a855f7, #e879f9, #22d3ee, #a855f7)', animation: 'spinBorder 1.5s linear infinite' }} />
                    </div>
                  )}
                  <div style={{ position: 'relative', background: '#0f0c1e', borderRadius: 19, padding: '52px 32px', textAlign: 'center', zIndex: 1 }}>
                    <div style={{ width: 64, height: 64, borderRadius: 16, background: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(232,121,249,0.2))', border: '1px solid rgba(168,85,247,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 0 20px rgba(168,85,247,0.2)' }}>
                      <Upload style={{ width: 28, height: 28, color: '#a855f7' }} />
                    </div>
                    <p style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 18, color: '#f0ebff', marginBottom: 8 }}>
                      {isDragging ? 'Drop it! 🎯' : 'Drop your resume here'}
                    </p>
                    <p style={{ fontSize: 13, color: '#8b7aad', marginBottom: 28 }}>PDF · up to 10 MB · or browse</p>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 12, background: 'linear-gradient(135deg, #a855f7, #e879f9)', color: '#fff', fontWeight: 600, fontSize: 14, boxShadow: '0 0 24px rgba(168,85,247,0.4)', fontFamily: "'DM Sans', sans-serif" }}>
                      <Upload style={{ width: 15, height: 15 }} /> Choose file
                    </div>
                    <input type="file" accept=".pdf,application/pdf" onChange={handleFileInput} style={{ display: 'none' }} />
                  </div>
                </div>
              </label>
            )}

            {/* File card with scan */}
            {scanState !== 'idle' && (
              <AnimatedBorder spinning={scanState === 'scanning'}>
                <div style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{ position: 'relative', width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, rgba(168,85,247,0.2), rgba(232,121,249,0.2))', border: '1px solid rgba(168,85,247,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                      <FileText style={{ width: 22, height: 22, color: '#a855f7', position: 'relative', zIndex: 1 }} />
                      {scanState === 'scanning' && (
                        <div style={{ position: 'absolute', left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, transparent, #e879f9, transparent)', animation: 'scanDown 1.8s ease-in-out infinite' }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: 14, color: '#f0ebff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{uploadedFile?.name}</p>
                      <p style={{ fontSize: 12, color: '#8b7aad', marginTop: 2 }}>{((uploadedFile?.size ?? 0) / 1024).toFixed(1)} KB · PDF</p>
                    </div>
                    {scanState === 'scanning' ? (
                      <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid #a855f7', borderTopColor: 'transparent', animation: 'spinBorder 0.7s linear infinite', flexShrink: 0 }} />
                    ) : (
                      <button onClick={() => { setUploadedFile(null); setScanState('idle'); setAts(null); }} style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(168,85,247,0.1)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <X style={{ width: 14, height: 14, color: '#8b7aad' }} />
                      </button>
                    )}
                  </div>
                  {scanState === 'scanning' && (
                    <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(168,85,247,0.12)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 8 }}>
                        <span style={{ color: '#8b7aad' }}>Running ATS analysis…</span>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#a855f7' }}>Scanning</span>
                      </div>
                      <div style={{ height: 4, borderRadius: 4, background: 'rgba(168,85,247,0.12)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: '70%', borderRadius: 4, background: 'linear-gradient(90deg, #a855f7, #e879f9)', animation: 'gradShift 1.5s ease infinite', backgroundSize: '200% 200%' }} />
                      </div>
                    </div>
                  )}
                </div>
              </AnimatedBorder>
            )}

            {/* ATS reveal */}
            {scanState === 'done' && ats && (
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Score hero */}
                <div style={{ borderRadius: 20, padding: '28px 24px', background: 'linear-gradient(135deg, rgba(168,85,247,0.12) 0%, rgba(232,121,249,0.06) 100%)', border: '1px solid rgba(168,85,247,0.3)', display: 'flex', alignItems: 'center', gap: 24, animation: 'popIn 0.5s ease-out' }}>
                  <GradeRing score={ats.overall} active={scanState === 'done'} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.12em', color: '#8b7aad', textTransform: 'uppercase', marginBottom: 8 }}>ATS Compatibility</p>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 8, background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)', marginBottom: 12 }}>
                      <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 24, background: 'linear-gradient(135deg, #a855f7, #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{ats.grade}</span>
                    </div>
                    <p style={{ fontSize: 12, color: '#8b7aad', lineHeight: 1.5 }}>Your resume is above average for ATS systems. Fix the 2 warnings below to push past 90.</p>
                  </div>
                </div>

                {/* Breakdown */}
                <div style={{ borderRadius: 18, padding: '20px', background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.15)' }}>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.12em', color: '#8b7aad', textTransform: 'uppercase', marginBottom: 14 }}>Breakdown</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {BREAKDOWN.map((item, i) => {
                      const val = ats[item.key as keyof AtsResult] as number;
                      return (
                        <div key={item.key} style={{ animation: `fadeSlide 0.4s ease-out ${200 + i * 100}ms both` }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                            <span style={{ fontSize: 13, color: '#c4b5fd' }}>{item.label}</span>
                            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 600, color: item.color }}>{val}%</span>
                          </div>
                          <div style={{ height: 5, borderRadius: 5, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${val}%`, borderRadius: 5, background: item.color, boxShadow: `0 0 8px ${item.color}88`, transition: 'width 1s cubic-bezier(0.16,1,0.3,1)' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Skills */}
                <div style={{ borderRadius: 18, padding: '20px', background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.15)' }}>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.12em', color: '#8b7aad', textTransform: 'uppercase', marginBottom: 14 }}>
                    {ats.detectedSkills.length} Skills Detected
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {ats.detectedSkills.map((skill, i) => (
                      <span
                        key={skill}
                        style={{
                          padding: '5px 12px', borderRadius: 100, fontSize: 12, fontWeight: 600, color: '#fff',
                          background: SKILL_GRADIENTS[i % SKILL_GRADIENTS.length],
                          animation: `popIn 0.4s ease-out ${chipDelays[i] ?? 300}ms both`,
                          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                        }}
                      >{skill}</span>
                    ))}
                  </div>
                </div>

                {/* Warnings */}
                <div style={{ borderRadius: 16, padding: '16px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {ats.warnings.map((w) => (
                    <div key={w} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <AlertCircle style={{ width: 14, height: 14, color: '#f59e0b', flexShrink: 0 }} />
                      <span style={{ fontSize: 13, color: '#d4a574' }}>{w}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <button
                  onClick={handleStart}
                  disabled={isStarting}
                  style={{
                    position: 'relative', overflow: 'hidden', width: '100%', padding: '16px', borderRadius: 16, border: 'none', cursor: isStarting ? 'not-allowed' : 'pointer',
                    background: 'linear-gradient(135deg, #a855f7, #e879f9)', color: '#fff',
                    fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 16, letterSpacing: '-0.01em',
                    boxShadow: isStarting ? 'none' : '0 0 32px rgba(168,85,247,0.5), 0 0 64px rgba(168,85,247,0.2)',
                    transition: 'all 0.3s',
                    opacity: isStarting ? 0.7 : 1,
                  }}
                >
                  {/* Shimmer */}
                  <div style={{ position: 'absolute', top: 0, bottom: 0, width: '40%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent)', animation: 'shimmerBtn 2s ease infinite', transform: 'skewX(-20deg)' }} />
                  <span style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    {isStarting ? (
                      <><div style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.5)', borderTopColor: '#fff', animation: 'spinBorder 0.7s linear infinite' }} /> Preparing…</>
                    ) : (
                      <><Zap style={{ width: 18, height: 18 }} /> Start Mock Interview →</>
                    )}
                  </span>
                </button>
              </div>
            )}

            {scanState === 'idle' && (
              <div style={{ marginTop: 24, display: 'flex', justifyContent: 'center', gap: 28 }}>
                {[{ icon: Sparkles, label: 'ATS scan' }, { icon: Eye, label: 'AI questions' }, { icon: BarChart2, label: 'Performance report' }].map(item => (
                  <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#8b7aad' }}>
                    <item.icon style={{ width: 13, height: 13, color: '#a855f7' }} />
                    {item.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
