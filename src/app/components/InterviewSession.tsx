import { useState, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, ChevronRight, Clock, Zap, Sparkles } from 'lucide-react';

interface InterviewSessionProps {
  resumeData: any;
  onComplete: (results: any) => void;
}

const QUESTIONS = [
  "Walk me through your career so far — what drew you to product management, and what's shaped how you think about the role?",
  "Tell me about the B2B Analytics Platform you built. What was the core problem you were solving, and how did you validate the direction?",
  "Describe a time you had to push back on a stakeholder whose request conflicted with what users actually needed.",
  "How do you decide when something is good enough to ship versus when it needs another iteration?",
  "Where do you want your career to be in three to five years, and how does this role fit into that?",
];

const METRICS = [
  { key: 'eyeContact', label: 'Eye Contact', color: '#a855f7', emoji: '👁' },
  { key: 'posture', label: 'Posture', color: '#22d3ee', emoji: '🎯' },
  { key: 'expressiveness', label: 'Expression', color: '#e879f9', emoji: '✨' },
  { key: 'confidence', label: 'Confidence', color: '#4ade80', emoji: '💪' },
];

function RadarRing({ size, delay }: { size: number; delay: number }) {
  return (
    <div style={{
      position: 'absolute', top: '50%', left: '50%',
      width: size, height: size,
      marginLeft: -size / 2, marginTop: -size / 2,
      borderRadius: '50%',
      border: '1px solid rgba(168,85,247,0.25)',
      animation: `radarPulse 3s ease-out ${delay}s infinite`,
    }} />
  );
}

export function InterviewSession({ resumeData, onComplete }: InterviewSessionProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [isRecording, setIsRecording] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [answers, setAnswers] = useState<string[]>([]);
  const [answer, setAnswer] = useState('');
  const [timer, setTimer] = useState(0);
  const [blink, setBlink] = useState(true);
  const [qVisible, setQVisible] = useState(true);
  const [scores, setScores] = useState({ eyeContact: 74, posture: 66, expressiveness: 60, confidence: 72 });

  useEffect(() => {
    const t = setInterval(() => {
      setTimer(s => s + 1);
      setScores({
        eyeContact: 58 + Math.random() * 38,
        posture: 52 + Math.random() * 40,
        expressiveness: 48 + Math.random() * 44,
        confidence: 60 + Math.random() * 36,
      });
    }, 1300);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const b = setInterval(() => setBlink(v => !v), 750);
    return () => clearInterval(b);
  }, []);

  const avg = Math.floor(Object.values(scores).reduce((a, b) => a + b, 0) / 4);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const next = () => {
    const upd = [...answers, answer];
    setAnswers(upd);
    setAnswer('');
    if (currentQ < QUESTIONS.length - 1) {
      setQVisible(false);
      setTimeout(() => { setCurrentQ(q => q + 1); setQVisible(true); }, 250);
    } else {
      onComplete({ answers: upd, bodyLanguageScore: scores, duration: timer, overallScore: avg });
    }
  };

  const isLast = currentQ === QUESTIONS.length - 1;

  const getHintColor = () => {
    if (answer.length === 0) return '#8b7aad';
    if (answer.length < 80) return '#f59e0b';
    return '#4ade80';
  };

  return (
    <>
      <style>{`
        @keyframes radarPulse { 0% { opacity: 0.6; transform: scale(1); } 100% { opacity: 0; transform: scale(1.8); } }
        @keyframes spinBorder { to { transform: rotate(360deg); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes gradShift { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
        @keyframes glow { 0%,100% { box-shadow: 0 0 8px rgba(168,85,247,0.4); } 50% { box-shadow: 0 0 20px rgba(168,85,247,0.7); } }
        @keyframes dotBounce { 0%,80%,100% { transform: scaleY(0.5); opacity: 0.4; } 40% { transform: scaleY(1.2); opacity: 1; } }
      `}</style>

      <div style={{ height: '100vh', display: 'flex', overflow: 'hidden', background: '#07050f', fontFamily: "'DM Sans', sans-serif" }}>

        {/* Sidebar */}
        <aside style={{ width: 288, flexShrink: 0, borderRight: '1px solid rgba(168,85,247,0.15)', display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg, #0a0718 0%, #07050f 100%)' }}>

          {/* Logo + progress */}
          <div style={{ padding: '20px 20px 18px', borderBottom: '1px solid rgba(168,85,247,0.12)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 26, height: 26, borderRadius: 8, background: 'linear-gradient(135deg, #a855f7, #e879f9)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 12px rgba(168,85,247,0.5)' }}>
                  <Zap style={{ width: 13, height: 13, color: '#fff' }} />
                </div>
                <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 14, color: '#f0ebff' }}>MockStar</span>
              </div>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#8b7aad' }}>{fmt(timer)}</span>
            </div>

            {/* Progress segments */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
              {QUESTIONS.map((_, i) => (
                <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, position: 'relative', overflow: 'hidden', background: 'rgba(168,85,247,0.12)' }}>
                  {i < currentQ && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #a855f7, #e879f9)', boxShadow: '0 0 6px rgba(168,85,247,0.6)' }} />}
                  {i === currentQ && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #a855f7, #e879f9)', backgroundSize: '200% 100%', animation: 'gradShift 2s linear infinite', opacity: 0.6 }} />}
                </div>
              ))}
            </div>
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#8b7aad' }}>Q{currentQ + 1} / {QUESTIONS.length}</p>
          </div>

          {/* Webcam */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(168,85,247,0.12)' }}>
            <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', aspectRatio: '16/9', background: 'radial-gradient(circle at center, #1a0d35 0%, #0a0718 100%)' }}>
              {videoOn ? (
                <>
                  {/* Radar rings */}
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <RadarRing size={120} delay={0} />
                    <RadarRing size={160} delay={1} />
                    <RadarRing size={200} delay={2} />

                    {/* Avatar with score ring */}
                    <div style={{ position: 'relative', zIndex: 2 }}>
                      <svg viewBox="0 0 64 64" style={{ width: 72, height: 72, position: 'absolute', top: -4, left: -4, zIndex: 3 }}>
                        <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(168,85,247,0.15)" strokeWidth="3" />
                        <circle cx="32" cy="32" r="28" fill="none"
                          stroke="url(#liveGrad)" strokeWidth="3"
                          strokeDasharray={`${2 * Math.PI * 28 * avg / 100} ${2 * Math.PI * 28}`}
                          strokeLinecap="round"
                          transform="rotate(-90 32 32)"
                          style={{ transition: 'stroke-dasharray 0.8s ease-out', filter: 'drop-shadow(0 0 4px rgba(168,85,247,0.7))' }}
                        />
                        <defs>
                          <linearGradient id="liveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#22d3ee" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #1c1535, #2d1f5e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
                        👤
                      </div>
                    </div>
                  </div>

                  {/* REC badge */}
                  {isRecording && (
                    <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', alignItems: 'center', gap: 5, padding: '4px 8px', borderRadius: 100, background: 'rgba(244,63,94,0.9)', backdropFilter: 'blur(8px)' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', opacity: blink ? 1 : 0.2, transition: 'opacity 0.15s' }} />
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600, color: '#fff', letterSpacing: '0.1em' }}>REC</span>
                    </div>
                  )}

                  {/* Live score */}
                  <div style={{ position: 'absolute', bottom: 8, left: 8, padding: '4px 10px', borderRadius: 100, background: 'rgba(7,5,15,0.7)', border: '1px solid rgba(168,85,247,0.3)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles style={{ width: 10, height: 10, color: '#a855f7' }} />
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#a855f7', fontWeight: 600 }}>{avg}%</span>
                  </div>
                </>
              ) : (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#4b3e72' }}>
                  <VideoOff style={{ width: 28, height: 28 }} />
                  <span style={{ fontSize: 11 }}>Camera off</span>
                </div>
              )}

              {/* Controls */}
              <div style={{ position: 'absolute', bottom: 8, right: 8, display: 'flex', gap: 6 }}>
                {[
                  { active: isRecording, onClick: () => setIsRecording(!isRecording), On: Mic, Off: MicOff },
                  { active: videoOn, onClick: () => setVideoOn(!videoOn), On: Video, Off: VideoOff },
                ].map(({ active, onClick, On, Off }, i) => (
                  <button key={i} onClick={onClick} style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? 'rgba(255,255,255,0.12)' : 'rgba(244,63,94,0.85)', backdropFilter: 'blur(4px)', transition: 'all 0.2s' }}>
                    {active ? <On style={{ width: 13, height: 13, color: '#f0ebff' }} /> : <Off style={{ width: 13, height: 13, color: '#fff' }} />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Body language meters */}
          <div style={{ padding: '16px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b7aad', marginBottom: 16 }}>Body Language · Live</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, flex: 1 }}>
              {METRICS.map(m => {
                const val = Math.floor(scores[m.key as keyof typeof scores]);
                return (
                  <div key={m.key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 12 }}>{m.emoji}</span>
                        <span style={{ fontSize: 12, color: '#c4b5fd' }}>{m.label}</span>
                      </div>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 600, color: m.color }}>{val}%</span>
                    </div>
                    <div style={{ height: 5, borderRadius: 5, background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${val}%`, borderRadius: 5, background: m.color, boxShadow: `0 0 8px ${m.color}88`, transition: 'width 0.8s ease-out' }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live score orb */}
            <div style={{ marginTop: 16, padding: '14px', borderRadius: 16, textAlign: 'center', background: 'linear-gradient(135deg, rgba(168,85,247,0.12), rgba(232,121,249,0.06))', border: '1px solid rgba(168,85,247,0.25)', animation: 'glow 3s ease-in-out infinite' }}>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#8b7aad', letterSpacing: '0.1em', marginBottom: 4 }}>LIVE SCORE</p>
              <p style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 28, background: 'linear-gradient(135deg, #a855f7, #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{avg}%</p>
            </div>
          </div>

          {/* Timer */}
          <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(168,85,247,0.12)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock style={{ width: 14, height: 14, color: '#8b7aad' }} />
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: '#f0ebff' }}>{fmt(timer)}</span>
            <span style={{ fontSize: 12, color: '#8b7aad', marginLeft: 'auto' }}>elapsed</span>
          </div>
        </aside>

        {/* Main */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* Question */}
          <div style={{ padding: '36px 48px 32px', borderBottom: '1px solid rgba(168,85,247,0.12)', background: 'linear-gradient(180deg, #0c0820 0%, #07050f 100%)', flexShrink: 0 }}>
            <div style={{ maxWidth: 680, opacity: qVisible ? 1 : 0, transform: qVisible ? 'none' : 'translateY(-8px)', transition: 'all 0.25s ease' }}>
              {/* AI badge */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #a855f7, #e879f9)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(168,85,247,0.5)', flexShrink: 0 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, fontSize: 10, color: '#fff' }}>AI</span>
                </div>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8b7aad' }}>HR Interviewer</span>
                {/* typing dots */}
                <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 16 }}>
                  {[0, 1, 2].map(i => (
                    <span key={i} style={{ width: 4, height: 10, borderRadius: 2, background: '#a855f7', animation: `dotBounce 1.1s ease-in-out infinite ${i * 0.18}s` }} />
                  ))}
                </div>
              </div>

              <h2 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(1.3rem, 2.5vw, 1.75rem)', lineHeight: 1.35, color: '#f0ebff', letterSpacing: '-0.01em', animation: qVisible ? 'slideUp 0.35s ease-out' : 'none' }}>
                {QUESTIONS[currentQ]}
              </h2>
            </div>
          </div>

          {/* Answer area */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '28px 48px', overflow: 'hidden' }}>
            <div style={{ maxWidth: 680, flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#8b7aad' }}>Your Answer</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#8b7aad' }}>{answer.length} chars</span>
              </div>

              <textarea
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer — or just speak, the mic will pick it up…"
                style={{
                  flex: 1, borderRadius: 16, padding: '20px', fontSize: 15, lineHeight: 1.65, color: '#f0ebff', resize: 'none', outline: 'none',
                  fontFamily: "'DM Sans', sans-serif",
                  background: 'rgba(168,85,247,0.05)',
                  border: `1.5px solid ${answer.length > 0 ? 'rgba(168,85,247,0.5)' : 'rgba(168,85,247,0.15)'}`,
                  boxShadow: answer.length > 0 ? '0 0 0 4px rgba(168,85,247,0.08), inset 0 0 20px rgba(168,85,247,0.04)' : 'none',
                  transition: 'all 0.3s',
                  caretColor: '#a855f7',
                }}
              />

              <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p style={{ fontSize: 12, color: getHintColor(), transition: 'color 0.3s' }}>
                  {answer.length === 0
                    ? '💡 Tip: Use the STAR method for behavioural questions'
                    : answer.length < 80
                    ? '⚡ Keep going — more detail = better coaching'
                    : '✅ Great length! Ready to continue.'}
                </p>

                <button
                  onClick={next}
                  disabled={!answer.trim()}
                  style={{
                    position: 'relative', overflow: 'hidden',
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '12px 24px', borderRadius: 14, border: 'none', cursor: answer.trim() ? 'pointer' : 'not-allowed',
                    fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: '-0.01em',
                    background: answer.trim() ? 'linear-gradient(135deg, #a855f7, #e879f9)' : 'rgba(255,255,255,0.06)',
                    color: answer.trim() ? '#fff' : '#4b3e72',
                    boxShadow: answer.trim() ? '0 0 24px rgba(168,85,247,0.45)' : 'none',
                    transition: 'all 0.3s',
                    transform: 'scale(1)',
                  }}
                  onMouseEnter={e => { if (answer.trim()) (e.target as HTMLElement).style.transform = 'scale(1.03)'; }}
                  onMouseLeave={e => { (e.target as HTMLElement).style.transform = 'scale(1)'; }}
                >
                  {isLast ? 'Finish Interview' : 'Next Question'}
                  <ChevronRight style={{ width: 16, height: 16 }} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
