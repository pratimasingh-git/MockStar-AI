import { RotateCcw, Download, CheckCircle2, AlertTriangle, Lightbulb, Clock, MessageSquare, Zap, Trophy, Star } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';

interface InterviewResultsProps {
  results: any;
  onRestart: () => void;
}

const METRIC_LABELS: Record<string, string> = {
  eyeContact: 'Eye Contact',
  posture: 'Posture',
  expressiveness: 'Expressiveness',
  confidence: 'Confidence',
};

const METRIC_COLORS: Record<string, string> = {
  eyeContact: '#a855f7',
  posture: '#22d3ee',
  expressiveness: '#e879f9',
  confidence: '#4ade80',
};



function useCountUp(target: number, duration = 1300) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let t0: number | null = null;
    const tick = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / duration, 1);
      setVal(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target]);
  return val;
}

function ScoreRing({ score }: { score: number }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const display = useCountUp(score, 1400);
  const offset = circ - (display / 100) * circ;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 120 120" style={{ width: 160, height: 160, transform: 'rotate(-90deg)' }}>
          <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(168,85,247,0.1)" strokeWidth="10" />
          <circle cx="60" cy="60" r={r} fill="none"
            stroke="url(#ringGrad)" strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.16,1,0.3,1)', filter: 'drop-shadow(0 0 12px rgba(168,85,247,0.7))' }}
          />
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="50%" stopColor="#e879f9" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
        </svg>
        <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 40, background: 'linear-gradient(135deg, #a855f7, #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', lineHeight: 1 }}>{display}</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#8b7aad', marginTop: 2 }}>/ 100</span>
        </div>
      </div>
      <div style={{ marginTop: 14, padding: '6px 18px', borderRadius: 100, background: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(232,121,249,0.1))', border: '1px solid rgba(168,85,247,0.35)', fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#c4b5fd', letterSpacing: '0.05em' }}>
        {score >= 75 ? '⭐ Excellent' : score >= 55 ? '✦ Good' : '△ Keep practicing'}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  return (
    <div style={{ borderRadius: 20, padding: '24px', background: 'linear-gradient(135deg, rgba(168,85,247,0.06) 0%, rgba(232,121,249,0.03) 100%)', border: '1px solid rgba(168,85,247,0.18)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon style={{ width: 15, height: 15, color }} />
        </div>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8b7aad' }}>{label}</span>
      </div>
      <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 32, color: '#f0ebff', letterSpacing: '-0.02em' }}>{value}</span>
    </div>
  );
}

export function InterviewResults({ results, onRestart }: InterviewResultsProps) {
  const [confetti, setConfetti] = useState(false);
  const [tab, setTab] = useState<'breakdown' | 'answers'>('breakdown');

  const FEEDBACK = [
  { icon: CheckCircle2, color: '#4ade80', bg: 'rgba(74,222,128,0.07)', border: 'rgba(74,222,128,0.2)', label: 'Strengths', emoji: '💪', body: JSON.parse(results.report.strengths).join(' ') },
  { icon: AlertTriangle, color: '#f59e0b', bg: 'rgba(245,158,11,0.07)', border: 'rgba(245,158,11,0.2)', label: 'Areas to Improve', emoji: '🎯', body: JSON.parse(results.report.weaknesses).join(' ') },
  { icon: Lightbulb, color: '#22d3ee', bg: 'rgba(34,211,238,0.07)', border: 'rgba(34,211,238,0.2)', label: 'Next Steps', emoji: '🚀', body: JSON.parse(results.report.improvement_tips).join(' ') },
];

  useEffect(() => {
    setConfetti(true);
    setTimeout(() => setConfetti(false), 3000);
  }, []);
  function handleExportPDF() {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    const addWrappedText = (text: string, x: number, maxWidth: number, lineHeight = 6) => {
      const lines = doc.splitTextToSize(text, maxWidth);
      doc.text(lines, x, y);
      y += lines.length * lineHeight;
    };

    // Header
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('MockStar — Interview Report', 20, y);
    y += 12;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, y);
    y += 12;

    // Overall score
    doc.setTextColor(0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`Overall Score: ${results.overallScore} / 100`, 20, y);
    y += 10;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Duration: ${Math.floor(results.duration / 60)}m ${results.duration % 60}s`, 20, y);
    y += 6;
    doc.text(`Questions Answered: ${results.answers.length}`, 20, y);
    y += 12;

    // Body language breakdown
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Body Language Breakdown', 20, y);
    y += 8;

    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    Object.entries(results.bodyLanguageScore).forEach(([key, val]: [string, any]) => {
      doc.text(`${METRIC_LABELS[key] ?? key}: ${Math.floor(val)}%`, 20, y);
      y += 6;
    });
    y += 8;

    // Feedback sections
    FEEDBACK.forEach(item => {
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFontSize(13);
      doc.setFont('helvetica', 'bold');
      doc.text(item.label, 20, y);
      y += 7;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      addWrappedText(item.body, 20, pageWidth - 40);
      y += 6;
    });

    // Answers
    if (y > 250) { doc.addPage(); y = 20; }
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Your Answers', 20, y);
    y += 8;

    results.answers.forEach((ans: string, i: number) => {
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`Q${i + 1}:`, 20, y);
      y += 6;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      addWrappedText(ans || 'No answer recorded', 20, pageWidth - 40);
      y += 6;
    });

    doc.save('mockstar-interview-report.pdf');
  }

  const radarData = Object.entries(results.bodyLanguageScore).map(([key, val]: [string, any]) => ({
    metric: METRIC_LABELS[key] ?? key,
    value: Math.floor(val),
    fullMark: 100,
  }));

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
  };

  return (
    <>
      <style>{`
        @keyframes confettiDrop { 0% { transform: translateY(-20px) rotate(var(--r)); opacity: 1; } 100% { transform: translateY(110vh) rotate(calc(var(--r) + 540deg)); opacity: 0; } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spinBorder { to { transform: rotate(360deg); } }
        @keyframes pulseGlow { 0%,100% { box-shadow: 0 0 20px rgba(168,85,247,0.3); } 50% { box-shadow: 0 0 40px rgba(168,85,247,0.6); } }
        @keyframes gradShift { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        .fade-up { animation: fadeUp 0.5s ease-out both; }
        .tab-btn { transition: all 0.2s; }
      `}</style>

      {/* Confetti */}
      {confetti && (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 100, overflow: 'hidden' }}>
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} style={{
              position: 'absolute',
              left: `${Math.random() * 100}%`,
              top: '-16px',
              width: Math.random() > 0.5 ? 8 : 6,
              height: Math.random() > 0.5 ? 12 : 8,
              borderRadius: Math.random() > 0.5 ? '50%' : 2,
              background: ['#a855f7', '#e879f9', '#22d3ee', '#4ade80', '#f59e0b', '#f43f5e'][i % 6],
              '--r': `${Math.random() * 360}deg` as any,
              animation: `confettiDrop ${1.5 + Math.random() * 1}s ease-in ${Math.random() * 0.8}s forwards`,
            }} />
          ))}
        </div>
      )}

      <div style={{ minHeight: '100vh', background: '#07050f', fontFamily: "'DM Sans', sans-serif" }}>
        {/* Ambient */}
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '5%', right: '10%', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 65%)' }} />
          <div style={{ position: 'absolute', bottom: '10%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,0.07) 0%, transparent 65%)' }} />
        </div>

        {/* Nav */}
        <nav style={{ position: 'sticky', top: 0, zIndex: 10, padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(168,85,247,0.15)', backdropFilter: 'blur(20px)', background: 'rgba(7,5,15,0.85)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, #a855f7, #e879f9)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(168,85,247,0.5)' }}>
              <Zap style={{ width: 14, height: 14, color: '#fff' }} />
            </div>
            <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 16, color: '#f0ebff' }}>MockStar</span>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleExportPDF} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px', borderRadius: 10, border: '1px solid rgba(168,85,247,0.25)', background: 'transparent', cursor: 'pointer', color: '#8b7aad', fontSize: 13, fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}>
              <Download style={{ width: 13, height: 13 }} /> Export PDF
            </button>
            <button onClick={onRestart} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 18px', borderRadius: 10, border: 'none', background: 'linear-gradient(135deg, #a855f7, #e879f9)', cursor: 'pointer', color: '#fff', fontSize: 13, fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, boxShadow: '0 0 16px rgba(168,85,247,0.4)' }}>
              <RotateCcw style={{ width: 13, height: 13 }} /> Practice Again
            </button>
          </div>
        </nav>

        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 32px 80px', position: 'relative', zIndex: 1 }}>

          {/* Hero */}
          <div style={{ textAlign: 'center', marginBottom: 48, animation: 'fadeUp 0.5s ease-out' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 18px', borderRadius: 100, border: '1px solid rgba(168,85,247,0.35)', background: 'rgba(168,85,247,0.1)', marginBottom: 20 }}>
              <Trophy style={{ width: 14, height: 14, color: '#e879f9' }} />
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.15em', color: '#c4b5fd', textTransform: 'uppercase' }}>Session Complete</span>
            </div>
            <h1 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 'clamp(2rem, 4vw, 3rem)', color: '#f0ebff', letterSpacing: '-0.03em', marginBottom: 12 }}>
              Here's your <span style={{ background: 'linear-gradient(135deg, #a855f7, #e879f9, #22d3ee)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>performance report</span>
            </h1>
            <p style={{ color: '#8b7aad', fontSize: 16, maxWidth: 480, margin: '0 auto' }}>
              Detailed coaching notes across communication, body language, and answer quality.
            </p>
          </div>

          {/* Score + stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20, animation: 'fadeUp 0.5s ease-out 0.1s both' }}>
            {/* Score card spanning first column + 2 rows via CSS */}
            <div style={{ gridRow: '1 / span 2', borderRadius: 24, padding: '36px 24px', background: 'linear-gradient(135deg, rgba(168,85,247,0.1) 0%, rgba(232,121,249,0.05) 100%)', border: '1px solid rgba(168,85,247,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, animation: 'pulseGlow 4s ease-in-out infinite' }}>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b7aad', marginBottom: 24 }}>Overall Score</p>
              <ScoreRing score={results.overallScore} />
            </div>

            <StatCard icon={Clock} label="Duration" value={fmt(results.duration)} color="#22d3ee" />
            <StatCard icon={MessageSquare} label="Questions" value={`${results.answers.length}`} color="#e879f9" />

            {/* Body language mini-cards */}
            {Object.entries(results.bodyLanguageScore).slice(0, 2).map(([key, val]: [string, any]) => {
              const c = METRIC_COLORS[key] ?? '#a855f7';
              const pct = Math.floor(val);
              return (
                <div key={key} style={{ borderRadius: 18, padding: '18px 20px', background: 'rgba(168,85,247,0.05)', border: `1px solid ${c}25` }}>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: '0.1em', color: '#8b7aad', textTransform: 'uppercase', marginBottom: 10 }}>{METRIC_LABELS[key]}</p>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 28, color: c }}>{pct}%</span>
                    <div style={{ width: 48, height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: c, boxShadow: `0 0 6px ${c}` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Second row of body language metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20, animation: 'fadeUp 0.5s ease-out 0.15s both' }}>
            {Object.entries(results.bodyLanguageScore).slice(2).map(([key, val]: [string, any]) => {
              const c = METRIC_COLORS[key] ?? '#a855f7';
              const pct = Math.floor(val);
              return (
                <div key={key} style={{ borderRadius: 18, padding: '18px 20px', background: 'rgba(168,85,247,0.05)', border: `1px solid ${c}25` }}>
                  <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: '0.1em', color: '#8b7aad', textTransform: 'uppercase', marginBottom: 10 }}>{METRIC_LABELS[key]}</p>
                  <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 28, color: c }}>{pct}%</span>
                    <div style={{ width: 48, height: 4, borderRadius: 4, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: c, boxShadow: `0 0 6px ${c}` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Radar + Feedback */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20, animation: 'fadeUp 0.5s ease-out 0.2s both' }}>
            <div style={{ borderRadius: 24, padding: '28px', background: 'rgba(168,85,247,0.05)', border: '1px solid rgba(168,85,247,0.18)' }}>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b7aad', marginBottom: 20 }}>Body Language Profile</p>
              <ResponsiveContainer width="100%" height={230}>
                <RadarChart data={radarData} outerRadius={85}>
                  <PolarGrid stroke="rgba(168,85,247,0.1)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: '#8b7aad', fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }} />
                  <Radar dataKey="value" stroke="#a855f7" fill="#a855f7" fillOpacity={0.18} strokeWidth={2.5} dot={{ fill: '#e879f9', r: 3 }} />
                  <Tooltip contentStyle={{ background: '#0f0c1e', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 12, fontSize: 12, color: '#f0ebff' }} formatter={(v: any) => [`${v}%`, '']} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {FEEDBACK.map((item, i) => (
                <div key={item.label} style={{ borderRadius: 18, padding: '18px 20px', background: item.bg, border: `1px solid ${item.border}`, animation: `fadeUp 0.5s ease-out ${0.25 + i * 0.1}s both` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 16 }}>{item.emoji}</span>
                    <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 14, color: item.color }}>{item.label}</span>
                  </div>
                  <p style={{ fontSize: 13, color: '#8b7aad', lineHeight: 1.6 }}>{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tabs: Answers */}
          <div style={{ borderRadius: 24, overflow: 'hidden', border: '1px solid rgba(168,85,247,0.18)', background: 'rgba(168,85,247,0.04)', animation: 'fadeUp 0.5s ease-out 0.35s both' }}>
            <div style={{ padding: '20px 24px 0', borderBottom: '1px solid rgba(168,85,247,0.12)', display: 'flex', gap: 4 }}>
              {(['breakdown', 'answers'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="tab-btn"
                  style={{
                    padding: '10px 18px', borderRadius: '10px 10px 0 0', border: 'none', cursor: 'pointer', fontSize: 13,
                    fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, letterSpacing: '-0.01em',
                    background: tab === t ? 'rgba(168,85,247,0.15)' : 'transparent',
                    color: tab === t ? '#c4b5fd' : '#8b7aad',
                    borderBottom: tab === t ? '2px solid #a855f7' : '2px solid transparent',
                    transition: 'all 0.2s',
                  }}
                >
                  {t === 'breakdown' ? '✦ Score Breakdown' : '💬 Your Answers'}
                </button>
              ))}
            </div>

            <div style={{ padding: '24px' }}>
              {tab === 'breakdown' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {Object.entries(results.bodyLanguageScore).map(([key, val]: [string, any]) => {
                    const pct = Math.floor(val);
                    const c = METRIC_COLORS[key] ?? '#a855f7';
                    return (
                      <div key={key}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 14, color: '#f0ebff' }}>{METRIC_LABELS[key]}</span>
                          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: c, fontWeight: 600 }}>{pct}%</span>
                        </div>
                        <div style={{ height: 8, borderRadius: 8, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, borderRadius: 8, background: c, boxShadow: `0 0 10px ${c}66`, transition: 'width 1s ease-out' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {tab === 'answers' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {results.answers.map((ans: string, i: number) => (
                    <div key={i} style={{ paddingBottom: 20, borderBottom: i < results.answers.length - 1 ? '1px solid rgba(168,85,247,0.1)' : 'none' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                        <div style={{ width: 24, height: 24, borderRadius: 8, background: 'linear-gradient(135deg, #a855f7, #e879f9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600, color: '#fff', flexShrink: 0 }}>{i + 1}</div>
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#8b7aad', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Question {i + 1}</span>
                      </div>
                      <p style={{ fontSize: 14, color: '#c4b5fd', lineHeight: 1.7, paddingLeft: 34 }}>
                        {ans || <span style={{ fontStyle: 'italic', color: '#4b3e72' }}>No answer recorded</span>}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CTA */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 40, animation: 'fadeUp 0.5s ease-out 0.4s both' }}>
            <button
              onClick={onRestart}
              style={{ position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 8, padding: '14px 32px', borderRadius: 16, border: 'none', cursor: 'pointer', fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: '-0.01em', background: 'linear-gradient(135deg, #a855f7, #e879f9)', color: '#fff', boxShadow: '0 0 32px rgba(168,85,247,0.5)' }}
            >
              <RotateCcw style={{ width: 16, height: 16 }} />
              Practice Again
            </button>
           <button onClick={handleExportPDF} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 28px', borderRadius: 16, border: '1px solid rgba(168,85,247,0.25)', background: 'transparent', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 14, color: '#8b7aad' }}>
              <Download style={{ width: 15, height: 15 }} /> Download Report
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
