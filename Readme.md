# MockStar AI

AI-powered mock interview platform that simulates real HR interviews using resume-based questioning and body-language analysis.

Users sign up, upload their resume/CV, and get matched with a target role. The app analyzes resume strength (Strong/Moderate/Weak), then runs a live simulated interview — AI generates non-repetitive, resume-grounded questions, scores each spoken/typed answer, tracks body language via webcam, and produces a final performance report with a score out of 100 and specific improvement tips.

## Repo structure

```
MockStar-AI/
├── mockstar-backend/     # Node.js + Express + PostgreSQL API (auth, resume analysis, AI interview logic)
└── mockstar-frontend/    # Frontend UI (React/Next + shadcn)
```

Each folder has its own `package.json` and is set up independently — see the setup instructions below for each.

## Tech stack

| Layer | Tech |
|---|---|
| Backend | Node.js, Express, PostgreSQL |
| Auth | JWT + bcrypt |
| AI | Groq API (Llama 3.3 70B) — resume scoring, question generation, answer scoring, report generation |
| File handling | Multer, pdf-parse, mammoth (resume upload + text extraction) |
| Frontend | React/Next.js, shadcn/ui, Tailwind |
| Body language | MediaPipe (runs in-browser) |
| Voice | Web Speech API (browser built-in — speech-to-text and text-to-speech) |

## Core features

- **Auth** — signup/login with hashed passwords and JWT sessions
- **Resume upload & analysis** — PDF/DOCX upload, text extraction, AI-scored strength rating (Strong/Moderate/Weak) with specific reasons
- **AI-generated interview questions** — grounded in the candidate's actual resume, never repeats a question within a session
- **Voice interaction** — questions can be read aloud and answers can be spoken (via browser Web Speech API)
- **Answer scoring** — each answer scored for relevance, depth, and clarity, with specific feedback
- **Body language analysis** — webcam-based tracking of eye contact, posture, expression, and gestures (in-browser via MediaPipe)
- **Final report** — combined score (70% answer quality + 30% body language) with strengths, weaknesses, and improvement tips

