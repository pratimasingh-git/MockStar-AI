const { generateQuestion, scoreAnswer, generateFeedbackReport } = require('./aiService');
const express = require('express');
const pool = require('./db');
const authMiddleware = require('./authMiddleware');


const router = express.Router();

// POST /api/interview/start
router.post('/start', authMiddleware, async (req, res) => {
  try {
    const { resume_id, role_applied } = req.body;
    const userId = req.user.userId;

    const result = await pool.query(
      `INSERT INTO interview_sessions (user_id, resume_id, role_applied)
       VALUES ($1, $2, $3)
       RETURNING id, role_applied, status, started_at`,
      [userId, resume_id, role_applied]
    );

    res.status(201).json({
      message: 'Interview session started',
      session: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong', error: err.message });
  }
});

// GET /api/interview/:id/next-question
router.get('/:id/next-question', authMiddleware, async (req, res) => {
  try {
    const sessionId = req.params.id;

    // get the session + linked resume text
    const sessionResult = await pool.query(
      `SELECT s.role_applied, r.extracted_text
       FROM interview_sessions s
       JOIN resumes r ON s.resume_id = r.id
       WHERE s.id = $1`,
      [sessionId]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ message: 'Session not found' });
    }

    const { role_applied, extracted_text } = sessionResult.rows[0];

    // get all previous questions in this session
    const prevQuestionsResult = await pool.query(
      'SELECT question_text FROM questions WHERE session_id = $1 ORDER BY order_index ASC',
      [sessionId]
    );
    const previousQuestions = prevQuestionsResult.rows.map(q => q.question_text);

    // generate the next question
    const aiResult = await generateQuestion(extracted_text, role_applied, previousQuestions);

    // save it
    const nextOrderIndex = previousQuestions.length + 1;
    const insertResult = await pool.query(
      `INSERT INTO questions (session_id, question_text, category, order_index)
       VALUES ($1, $2, $3, $4)
       RETURNING id, question_text, category, order_index`,
      [sessionId, aiResult.question, aiResult.category, nextOrderIndex]
    );

   res.json({
      message: 'Question generated',
      question: insertResult.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong', error: err.message });
  }
});
// POST /api/interview/:id/answer
router.post('/:id/answer', authMiddleware, async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { question_id, answer_text } = req.body;

    // get the question text + role for context
    const questionResult = await pool.query(
      'SELECT question_text FROM questions WHERE id = $1',
      [question_id]
    );

    if (questionResult.rows.length === 0) {
      return res.status(404).json({ message: 'Question not found' });
    }

    const sessionResult = await pool.query(
      'SELECT role_applied FROM interview_sessions WHERE id = $1',
      [sessionId]
    );

    const questionText = questionResult.rows[0].question_text;
    const roleApplied = sessionResult.rows[0].role_applied;

    // score the answer
    const aiResult = await scoreAnswer(questionText, answer_text, roleApplied);

    // save it
    const result = await pool.query(
      `INSERT INTO answers (question_id, answer_text, answer_score, answer_feedback)
       VALUES ($1, $2, $3, $4)
       RETURNING id, answer_text, answer_score, answer_feedback, created_at`,
      [question_id, answer_text, aiResult.score, aiResult.feedback]
    );

    res.status(201).json({
      message: 'Answer submitted and scored',
      answer: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong', error: err.message });
  }
});
// POST /api/interview/:id/body-metrics
router.post('/:id/body-metrics', authMiddleware, async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { eye_contact_score, posture_score, smile_score, gesture_score, confidence_score } = req.body;

    const result = await pool.query(
      `INSERT INTO body_language_metrics
       (session_id, eye_contact_score, posture_score, smile_score, gesture_score, confidence_score)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, session_id, eye_contact_score, posture_score, smile_score, gesture_score, confidence_score, recorded_at`,
      [sessionId, eye_contact_score, posture_score, smile_score, gesture_score, confidence_score]
    );

    res.status(201).json({
      message: 'Body language snapshot recorded',
      metric: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong', error: err.message });
  }
});
// POST /api/interview/:id/end
router.post('/:id/end', authMiddleware, async (req, res) => {
  try {
    const sessionId = req.params.id;

    // get session info
    const sessionResult = await pool.query(
      'SELECT role_applied FROM interview_sessions WHERE id = $1',
      [sessionId]
    );
    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ message: 'Session not found' });
    }
    const roleApplied = sessionResult.rows[0].role_applied;

    // get all questions + answers for this session
    const qnaResult = await pool.query(
      `SELECT q.question_text, a.answer_text, a.answer_score
       FROM questions q
       JOIN answers a ON a.question_id = q.id
       WHERE q.session_id = $1
       ORDER BY q.order_index ASC`,
      [sessionId]
    );
    const questionsAndAnswers = qnaResult.rows;

    if (questionsAndAnswers.length === 0) {
      return res.status(400).json({ message: 'No answers found for this session yet' });
    }

    // average the answer scores
    const avgAnswerScore = Math.round(
      questionsAndAnswers.reduce((sum, qa) => sum + qa.answer_score, 0) / questionsAndAnswers.length
    );

    // average the body language metrics
    const bodyResult = await pool.query(
      `SELECT
        AVG(eye_contact_score) as eye_contact,
        AVG(posture_score) as posture,
        AVG(smile_score) as smile,
        AVG(gesture_score) as gesture,
        AVG(confidence_score) as confidence
       FROM body_language_metrics
       WHERE session_id = $1`,
      [sessionId]
    );
    const bl = bodyResult.rows[0];
    const avgBodyLanguage = {
      eye_contact: Math.round(bl.eye_contact || 0),
      posture: Math.round(bl.posture || 0),
      smile: Math.round(bl.smile || 0),
      gesture: Math.round(bl.gesture || 0),
      confidence: Math.round(bl.confidence || 0)
    };
    const avgBodyScore = Math.round(
      (avgBodyLanguage.eye_contact + avgBodyLanguage.posture + avgBodyLanguage.smile + avgBodyLanguage.gesture + avgBodyLanguage.confidence) / 5
    );

    // final combined score — weighted: 70% answers, 30% body language
    const finalScore = Math.round(avgAnswerScore * 0.7 + avgBodyScore * 0.3);

    // generate the written report
    const aiReport = await generateFeedbackReport(questionsAndAnswers, avgBodyLanguage, roleApplied);

    // save the report
    const reportResult = await pool.query(
      `INSERT INTO feedback_reports (session_id, final_score, strengths, weaknesses, improvement_tips)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, final_score, strengths, weaknesses, improvement_tips, created_at`,
      [sessionId, finalScore, JSON.stringify(aiReport.strengths), JSON.stringify(aiReport.weaknesses), JSON.stringify(aiReport.improvement_tips)]
    );

    // mark the session as completed
    await pool.query(
      `UPDATE interview_sessions SET status = 'completed', overall_score = $1, ended_at = NOW() WHERE id = $2`,
      [finalScore, sessionId]
    );

    res.json({
      message: 'Interview completed',
      report: reportResult.rows[0],
      qna: questionsAndAnswers
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong', error: err.message });
  }
});
module.exports = router;