export const LEVEL_DATA = [
  { level: 1,  name: 'Rookie',      min: 0,     max: 500,    color: '#6b7a99', glow: 'rgba(107,122,153,0.4)',  icon: '🌱', badge: 'I'   },
  { level: 2,  name: 'Applicant',   min: 500,   max: 1200,   color: '#4ade80', glow: 'rgba(74,222,128,0.4)',   icon: '📋', badge: 'II'  },
  { level: 3,  name: 'Contender',   min: 1200,  max: 2100,   color: '#22d3ee', glow: 'rgba(34,211,238,0.4)',   icon: '⚡', badge: 'III' },
  { level: 4,  name: 'Rising Star', min: 2100,  max: 3200,   color: '#a855f7', glow: 'rgba(168,85,247,0.5)',   icon: '⭐', badge: 'IV'  },
  { level: 5,  name: 'Candidate',   min: 3200,  max: 4500,   color: '#e879f9', glow: 'rgba(232,121,249,0.5)',  icon: '🎯', badge: 'V'   },
  { level: 6,  name: 'Finalist',    min: 4500,  max: 6000,   color: '#f59e0b', glow: 'rgba(245,158,11,0.5)',   icon: '🏆', badge: 'VI'  },
  { level: 7,  name: 'Pro',         min: 6000,  max: 7700,   color: '#f43f5e', glow: 'rgba(244,63,94,0.5)',    icon: '💎', badge: 'VII' },
  { level: 8,  name: 'Ace',         min: 7700,  max: 9600,   color: '#ec4899', glow: 'rgba(236,72,153,0.5)',   icon: '👑', badge: 'VIII'},
  { level: 9,  name: 'Elite',       min: 9600,  max: 11700,  color: '#c084fc', glow: 'rgba(192,132,252,0.5)',  icon: '🌟', badge: 'IX'  },
  { level: 10, name: 'Legend',      min: 11700, max: 99999,  color: '#fbbf24', glow: 'rgba(251,191,36,0.6)',   icon: '🔥', badge: 'X'   },
];

export function getLevelInfo(xp: number) {
  const data = [...LEVEL_DATA].reverse().find(l => xp >= l.min) ?? LEVEL_DATA[0];
  const rangeSize = data.max - data.min;
  const progress = Math.min(((xp - data.min) / rangeSize) * 100, 100);
  const xpToNext = Math.max(data.max - xp, 0);
  return { ...data, progress, xpToNext };
}

export interface GameState {
  xp: number;
  streak: number;
  totalInterviews: number;
  unlockedAchievements: string[];
}

export const ACHIEVEMENTS = [
  { id: 'first_steps',   name: 'First Steps',    desc: 'Complete your first interview',       icon: '🎉', color: '#4ade80',  xp: 50  },
  { id: 'on_a_roll',     name: 'On a Roll',       desc: 'Maintain a 3-day streak',             icon: '🔥', color: '#f59e0b',  xp: 75  },
  { id: 'eagle_eye',     name: 'Eagle Eye',       desc: 'Eye contact score above 80%',         icon: '👁', color: '#22d3ee',  xp: 60  },
  { id: 'wordsmith',     name: 'Wordsmith',       desc: 'Write a 150+ character answer',       icon: '✍️', color: '#a855f7',  xp: 40  },
  { id: 'combo_king',    name: 'Combo King',      desc: 'Land a 3× answer combo',             icon: '⚡', color: '#e879f9',  xp: 80  },
  { id: 'perfectionist', name: 'Perfectionist',   desc: 'Score 85+ in an interview',           icon: '💎', color: '#fbbf24',  xp: 100 },
  { id: 'five_streak',   name: 'Unstoppable',     desc: 'Maintain a 5-day streak',             icon: '🌟', color: '#c084fc',  xp: 120 },
  { id: 'speed_run',     name: 'Speed Runner',    desc: 'Complete an interview in under 4 min',icon: '⏱', color: '#f43f5e',  xp: 90  },
];

export const DAILY_QUESTS = [
  { title: 'Complete 1 Interview',    reward: 150, done: false, icon: '🎯' },
  { title: 'Answer 3 Questions Well', reward: 80,  done: false, icon: '💬' },
  { title: 'Hit 75%+ Body Language',  reward: 100, done: false, icon: '🎭' },
];

export function calcSessionXp(results: any): { total: number; breakdown: Array<{ label: string; xp: number }> } {
  const breakdown: Array<{ label: string; xp: number }> = [];
  const score = results.overallScore ?? 0;
  const answers: string[] = results.answers ?? [];
  const blScore = results.bodyLanguageScore ?? {};
  const duration = results.duration ?? 0;

  breakdown.push({ label: 'Session Complete', xp: 200 });
  const answeredCount = answers.filter((a: string) => a.trim().length > 20).length;
  if (answeredCount > 0) breakdown.push({ label: `${answeredCount} Questions Answered`, xp: answeredCount * 40 });
  const longAnswers = answers.filter((a: string) => a.trim().length > 120).length;
  if (longAnswers > 0) breakdown.push({ label: 'Detailed Answers', xp: longAnswers * 25 });
  const avgBL = Object.values(blScore).reduce((a: any, b: any) => a + b, 0) / (Object.keys(blScore).length || 1);
  if (avgBL > 70) breakdown.push({ label: 'Body Language Bonus', xp: Math.floor((avgBL - 70) * 3) });
  if (score >= 85) breakdown.push({ label: 'Excellence Bonus', xp: 100 });
  else if (score >= 70) breakdown.push({ label: 'Performance Bonus', xp: 50 });
  if (duration < 240 && answers.length >= 4) breakdown.push({ label: 'Speed Bonus', xp: 60 });

  const total = breakdown.reduce((s, b) => s + b.xp, 0);
  return { total, breakdown };
}
