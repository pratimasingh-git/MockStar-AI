import { FaceLandmarker, PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { useState, useEffect, useRef } from 'react';
<<<<<<< HEAD
import { Mic, MicOff, Video, VideoOff, ChevronRight, Clock, Zap, Sparkles } from 'lucide-react';
=======
import { Mic, MicOff, Video, VideoOff, ChevronRight, Clock, Zap, Sparkles, Star as StarIcon } from 'lucide-react';
import { MockStarLogo } from './MockStarLogo';
import { GameHUD, addXP, bumpStreak } from './GameHUD';
import { SignOutButton } from './SignOutButton';
import { UserBadge } from './UserBadge';
import { getCurrentUser } from '../lib/authUser';

// ─────────────────────────────────────────────────────────────
// CONFIG — point this at your real backend
// ─────────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:5000';
const TOTAL_QUESTIONS = 5; // how many questions before the interview ends
>>>>>>> 52bfccd1dfb2309d79f11e40d440b9d6d81863fb

// ─────────────────────────────────────────────────────────────
// CONFIG — point this at your real backend
// ─────────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:5000';
const TOTAL_QUESTIONS = 5; // how many questions before the interview ends

interface InterviewSessionProps {
  resumeData: any; // expected shape: { id, target_role, ... } — the resume record returned by /api/resume/upload
  onComplete: (results: any) => void;
  onSignOut: () => void;
}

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

// small helper — every fetch to your backend needs the auth token
function authHeaders() {
  const token = localStorage.getItem('mockstar_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

<<<<<<< HEAD
export function InterviewSession({ resumeData, onComplete }: InterviewSessionProps) {
=======
export function InterviewSession({ resumeData, onComplete, onSignOut }: InterviewSessionProps) {
>>>>>>> 52bfccd1dfb2309d79f11e40d440b9d6d81863fb
  // ── real session / question state ──
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<{ id: number; question_text: string } | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [loadingQuestion, setLoadingQuestion] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // ── UI state (kept from original design) ──
  const [isRecording, setIsRecording] = useState(true); // mic on/off
  const [videoOn, setVideoOn] = useState(true);
  const [answer, setAnswer] = useState('');
  const [timer, setTimer] = useState(0);
  const [blink, setBlink] = useState(true);
  const [qVisible, setQVisible] = useState(true);
  const [scores, setScores] = useState({ eyeContact: 0, posture: 0, expressiveness: 0, confidence: 0 });

  // ── real camera / mic refs ──
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);
  const modelsReadyRef = useRef(false);

  // ─────────────────────────────────────────────────────────
  // 1. Start the interview session + get the first question
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    async function startSession() {
      try {
        const startRes = await fetch(`${API_BASE}/api/interview/start`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            resume_id: resumeData.id,
            role_applied: resumeData.target_role,
          }),
        });
        const startData = await startRes.json();
        const newSessionId = startData.session.id;
        setSessionId(newSessionId);
        await fetchNextQuestion(newSessionId);
      } catch (err) {
        console.error('Failed to start interview session:', err);
        setLoadingQuestion(false);
      }
    }
    startSession();
  }, []);

  async function fetchNextQuestion(sid: number) {
    setLoadingQuestion(true);
    try {
      const res = await fetch(`${API_BASE}/api/interview/${sid}/next-question`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      setCurrentQuestion(data.question);
    } catch (err) {
      console.error('Failed to fetch next question:', err);
    } finally {
      setLoadingQuestion(false);
    }
  }
// ─────────────────────────────────────────────────────────
  // Load MediaPipe face + pose models once on mount
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    async function loadModels() {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );

        faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
            delegate: 'GPU',
          },
          outputFaceBlendshapes: true,
          runningMode: 'VIDEO',
          numFaces: 1,
        });

        poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
        });

        modelsReadyRef.current = true;
        console.log('MediaPipe models loaded successfully');
      } catch (err) {
        console.error('Failed to load MediaPipe models:', err);
      }
    }
    loadModels();

    return () => {
      faceLandmarkerRef.current?.close();
      poseLandmarkerRef.current?.close();
    };
  }, []);
  // ─────────────────────────────────────────────────────────
  // 2. Real camera access
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    async function enableCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error('Camera/mic permission denied or unavailable:', err);
        setVideoOn(false);
      }
    }
    enableCamera();

    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  // toggle actual video/audio tracks when the buttons are clicked
  useEffect(() => {
    streamRef.current?.getVideoTracks().forEach(track => { track.enabled = videoOn; });
  }, [videoOn]);

  useEffect(() => {
    streamRef.current?.getAudioTracks().forEach(track => { track.enabled = isRecording; });
  }, [isRecording]);

  // ─────────────────────────────────────────────────────────
  // 3. Real speech-to-text (Web Speech API)
  //    NOTE: best support in Chrome/Edge. Falls back silently elsewhere.
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('SpeechRecognition not supported in this browser — typing only.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

   recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setAnswer(prev => (prev ? prev + ' ' : '') + finalTranscript.trim());
      }
    };
    recognitionRef.current = recognition;
  }, []);

  useEffect(() => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      try { recognitionRef.current.start(); } catch { /* already started */ }
    } else {
      recognitionRef.current.stop();
    }
  }, [isRecording]);

  // ─────────────────────────────────────────────────────────
  // 4. Body language metrics
  //    TODO: replace this block with real MediaPipe FaceLandmarker /
  //    PoseLandmarker analysis of `videoRef.current`. For now this
  //    reports zero when the camera is off (unlike the old mock version),
  //    and sends whatever `scores` currently holds to the backend
  //    every few seconds so /body-metrics is exercised end-to-end.
  //
  //    Swap the body of `computeScoresFromVideoFrame()` with real
  //    MediaPipe landmark math when that's wired in.
  // ─────────────────────────────────────────────────────────
  function computeScoresFromVideoFrame() {
    if (!videoOn || !streamRef.current || !modelsReadyRef.current || !videoRef.current) {
      return { eyeContact: 0, posture: 0, expressiveness: 0, confidence: 0 };
    }

    const video = videoRef.current;
    if (video.readyState < 2) {
      return scores; // video not ready yet this tick, keep last known scores
    }

    const timestamp = performance.now();

    // ── Face: eye contact + expressiveness from blendshapes ──
    let eyeContact = 0;
    let expressiveness = 0;

    const faceResult = faceLandmarkerRef.current?.detectForVideo(video, timestamp);
    const blendshapes = faceResult?.faceBlendshapes?.[0]?.categories;

    if (blendshapes) {
      const get = (name: string) => blendshapes.find(c => c.categoryName === name)?.score ?? 0;

      // gaze deviation from center — lower deviation = better eye contact
      const gazeDeviation =
        (get('eyeLookOutLeft') + get('eyeLookInLeft') + get('eyeLookUpLeft') + get('eyeLookDownLeft') +
         get('eyeLookOutRight') + get('eyeLookInRight') + get('eyeLookUpRight') + get('eyeLookDownRight')) / 8;
      eyeContact = Math.max(0, Math.min(100, 100 - gazeDeviation * 140));

      // facial animation — smiling, brow movement, jaw movement
      const animation =
        (get('mouthSmileLeft') + get('mouthSmileRight') + get('browInnerUp') + get('jawOpen')) / 4;
      expressiveness = Math.max(0, Math.min(100, animation * 180));
    }

    // ── Pose: posture from shoulder/head alignment ──
    let posture = 0;
    const poseResult = poseLandmarkerRef.current?.detectForVideo(video, timestamp);
    const landmarks = poseResult?.landmarks?.[0];

    if (landmarks) {
      const leftShoulder = landmarks[11];
      const rightShoulder = landmarks[12];
      const nose = landmarks[0];

      const shoulderTilt = Math.abs(leftShoulder.y - rightShoulder.y);
      const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
      const headOffset = Math.abs(nose.x - shoulderMidX);

      posture = Math.max(0, Math.min(100, 100 - (shoulderTilt * 300 + headOffset * 300)));
    }

    // ── Confidence: composite of the above ──
    const confidence = Math.round((eyeContact + posture + expressiveness) / 3);

    return {
      eyeContact: Math.round(eyeContact),
      posture: Math.round(posture),
      expressiveness: Math.round(expressiveness),
      confidence,
    };
  }

  useEffect(() => {
    const t = setInterval(() => {
      setTimer(s => s + 1);
      setScores(computeScoresFromVideoFrame());
    }, 1300);
    return () => clearInterval(t);
  }, [videoOn, scores]);

  // send a body-language snapshot to the backend every 4s
  useEffect(() => {
    if (!sessionId) return;
    const t = setInterval(async () => {
      try {
        await fetch(`${API_BASE}/api/interview/${sessionId}/body-metrics`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            eye_contact_score: Math.round(scores.eyeContact),
            posture_score: Math.round(scores.posture),
            smile_score: Math.round(scores.expressiveness),
            gesture_score: Math.round(scores.expressiveness),
            confidence_score: Math.round(scores.confidence),
          }),
        });
      } catch (err) {
        console.error('Failed to send body-metrics snapshot:', err);
      }
    }, 4000);
    return () => clearInterval(t);
  }, [sessionId, scores]);

  useEffect(() => {
    const b = setInterval(() => setBlink(v => !v), 750);
    return () => clearInterval(b);
  }, []);

  const avg = Math.floor(Object.values(scores).reduce((a, b) => a + b, 0) / 4);
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // ─────────────────────────────────────────────────────────
  // 5. Submit answer to real backend, then get next question or end
  // ─────────────────────────────────────────────────────────
  async function next() {
    if (!sessionId || !currentQuestion || !answer.trim() || submitting) return;
    setSubmitting(true);

    try {
      await fetch(`${API_BASE}/api/interview/${sessionId}/answer`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          question_id: currentQuestion.id,
          answer_text: answer,
        }),
      });

      setAnswer('');
      const nextIndex = questionIndex + 1;
<<<<<<< HEAD
=======
      addXP(15);
      bumpStreak();
>>>>>>> 52bfccd1dfb2309d79f11e40d440b9d6d81863fb

      if (nextIndex < TOTAL_QUESTIONS) {
        setQVisible(false);
        setQuestionIndex(nextIndex);
        setTimeout(async () => {
          await fetchNextQuestion(sessionId);
          setQVisible(true);
        }, 250);
      } else {
        // end the interview, get the real aggregated report
        const endRes = await fetch(`${API_BASE}/api/interview/${sessionId}/end`, {
          method: 'POST',
          headers: authHeaders(),
        });
        const endData = await endRes.json();

        streamRef.current?.getTracks().forEach(track => track.stop());
        recognitionRef.current?.stop();
<<<<<<< HEAD
=======
        addXP(50); // completion bonus
>>>>>>> 52bfccd1dfb2309d79f11e40d440b9d6d81863fb

        onComplete({
          report: endData.report,
          overallScore: endData.report.final_score,
          bodyLanguageScore: scores,
          duration: timer,
          answers: endData.qna.map((qa: any) => qa.answer_text),
        });
      }
    } catch (err) {
      console.error('Failed to submit answer:', err);
    } finally {
      setSubmitting(false);
    }
  }

  const isLast = questionIndex === TOTAL_QUESTIONS - 1;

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

          <div style={{ padding: '20px 20px 18px', borderBottom: '1px solid rgba(168,85,247,0.12)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ borderRadius: 8, boxShadow: '0 0 12px rgba(168,85,247,0.5)', flexShrink: 0 }}>
                  <MockStarLogo size={26} />
                </div>
                <span style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 14, color: '#f0ebff' }}>MockStar</span>
              </div>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#8b7aad' }}>{fmt(timer)}</span>
            </div>

<<<<<<< HEAD
            <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
              {Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => (
                <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, position: 'relative', overflow: 'hidden', background: 'rgba(168,85,247,0.12)' }}>
                  {i < questionIndex && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #a855f7, #e879f9)', boxShadow: '0 0 6px rgba(168,85,247,0.6)' }} />}
                  {i === questionIndex && <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, #a855f7, #e879f9)', backgroundSize: '200% 100%', animation: 'gradShift 2s linear infinite', opacity: 0.6 }} />}
                </div>
              ))}
            </div>
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#8b7aad' }}>Q{questionIndex + 1} / {TOTAL_QUESTIONS}</p>
=======
            <div style={{ marginBottom: 10 }}>
              <UserBadge user={getCurrentUser()} compact />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <GameHUD size="sm" />
              <SignOutButton onSignOut={onSignOut} compact />
            </div>

            {/* Quest progress — each star is a question, filled ones are conquered */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              {Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => {
                const done = i < questionIndex;
                const active = i === questionIndex;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <StarIcon
                      style={{
                        width: 15,
                        height: 15,
                        color: done || active ? '#e879f9' : '#3d3358',
                        fill: done ? '#e879f9' : active ? 'rgba(232,121,249,0.35)' : 'none',
                        filter: done ? 'drop-shadow(0 0 5px rgba(232,121,249,0.7))' : 'none',
                        animation: active ? 'pulseOrb 1.6s ease-in-out infinite' : 'none',
                        transition: 'all 0.3s ease',
                      }}
                    />
                    <div style={{ width: '100%', height: 3, borderRadius: 3, overflow: 'hidden', background: 'rgba(168,85,247,0.12)' }}>
                      {done && <div style={{ height: '100%', background: 'linear-gradient(90deg, #a855f7, #e879f9)', boxShadow: '0 0 6px rgba(168,85,247,0.6)' }} />}
                      {active && <div style={{ height: '100%', background: 'linear-gradient(90deg, #a855f7, #e879f9)', backgroundSize: '200% 100%', animation: 'gradShift 2s linear infinite', opacity: 0.6 }} />}
                    </div>
                  </div>
                );
              })}
            </div>
            <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#8b7aad' }}>Quest {questionIndex + 1} / {TOTAL_QUESTIONS} · <span style={{ color: '#4ade80' }}>+15 XP</span> per answer</p>
>>>>>>> 52bfccd1dfb2309d79f11e40d440b9d6d81863fb
          </div>

          {/* Webcam — now a REAL <video> element bound to the mic/camera stream */}
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(168,85,247,0.12)' }}>
            <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', aspectRatio: '16/9', background: 'radial-gradient(circle at center, #1a0d35 0%, #0a0718 100%)' }}>
              {videoOn ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                    <RadarRing size={120} delay={0} />
                    <RadarRing size={160} delay={1} />
                    <RadarRing size={200} delay={2} />
                  </div>

                  {isRecording && (
                    <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', alignItems: 'center', gap: 5, padding: '4px 8px', borderRadius: 100, background: 'rgba(244,63,94,0.9)', backdropFilter: 'blur(8px)' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', opacity: blink ? 1 : 0.2, transition: 'opacity 0.15s' }} />
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 9, fontWeight: 600, color: '#fff', letterSpacing: '0.1em' }}>REC</span>
                    </div>
                  )}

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

          <div style={{ padding: '16px 20px', flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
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

            <div style={{ marginTop: 16, padding: '14px', borderRadius: 16, textAlign: 'center', background: 'linear-gradient(135deg, rgba(168,85,247,0.12), rgba(232,121,249,0.06))', border: '1px solid rgba(168,85,247,0.25)', animation: 'glow 3s ease-in-out infinite' }}>
              <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: '#8b7aad', letterSpacing: '0.1em', marginBottom: 4 }}>LIVE SCORE</p>
              <p style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 800, fontSize: 28, background: 'linear-gradient(135deg, #a855f7, #e879f9)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{avg}%</p>
            </div>
          </div>

          <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(168,85,247,0.12)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock style={{ width: 14, height: 14, color: '#8b7aad' }} />
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: '#f0ebff' }}>{fmt(timer)}</span>
            <span style={{ fontSize: 12, color: '#8b7aad', marginLeft: 'auto' }}>elapsed</span>
          </div>
        </aside>

        {/* Main */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>

          <div style={{ padding: '36px 48px 32px', borderBottom: '1px solid rgba(168,85,247,0.12)', background: 'linear-gradient(180deg, #0c0820 0%, #07050f 100%)', flexShrink: 0 }}>
            <div style={{ maxWidth: 680, opacity: qVisible ? 1 : 0, transform: qVisible ? 'none' : 'translateY(-8px)', transition: 'all 0.25s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #a855f7, #e879f9)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px rgba(168,85,247,0.5)', flexShrink: 0 }}>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, fontSize: 10, color: '#fff' }}>AI</span>
                </div>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8b7aad' }}>HR Interviewer</span>
                {loadingQuestion && (
                  <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 16 }}>
                    {[0, 1, 2].map(i => (
                      <span key={i} style={{ width: 4, height: 10, borderRadius: 2, background: '#a855f7', animation: `dotBounce 1.1s ease-in-out infinite ${i * 0.18}s` }} />
                    ))}
                  </div>
                )}
              </div>

              <h2 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 'clamp(1.3rem, 2.5vw, 1.75rem)', lineHeight: 1.35, color: '#f0ebff', letterSpacing: '-0.01em', animation: qVisible ? 'slideUp 0.35s ease-out' : 'none' }}>
                {loadingQuestion ? 'Thinking of your next question…' : currentQuestion?.question_text}
              </h2>
            </div>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '28px 48px', overflow: 'visible' }}>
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
                  disabled={!answer.trim() || submitting || loadingQuestion}
                  style={{
                    position: 'relative', overflow: 'hidden',
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '12px 24px', borderRadius: 14, border: 'none',
                    cursor: (answer.trim() && !submitting) ? 'pointer' : 'not-allowed',
                    fontFamily: "'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: '-0.01em',
                    background: (answer.trim() && !submitting) ? 'linear-gradient(135deg, #a855f7, #e879f9)' : 'rgba(255,255,255,0.06)',
                    color: (answer.trim() && !submitting) ? '#fff' : '#4b3e72',
                    boxShadow: (answer.trim() && !submitting) ? '0 0 24px rgba(168,85,247,0.45)' : 'none',
                    transition: 'all 0.3s',
                  }}
                >
                  {submitting ? 'Scoring…' : isLast ? 'Finish Interview' : 'Next Question'}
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