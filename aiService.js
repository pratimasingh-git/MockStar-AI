const axios = require('axios');
require('dotenv').config();

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error('AI did not return a JSON object. Raw reply: ' + text.slice(0, 200));
  }
  return JSON.parse(text.slice(start, end + 1));
}

async function callGroq(prompt, temperature) {
  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature,
      response_format: { type: 'json_object' }
    },
    {
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );
  return response.data.choices[0].message.content;
}

async function scoreResume(resumeText, targetRole) {
  const prompt = `You are an expert HR recruiter and ATS (Applicant Tracking System) evaluator.

Analyze this resume for the role of "${targetRole}".

Resume text:
"""
${resumeText}
"""

Respond ONLY with a valid JSON object (no extra text, no markdown, no backticks) in exactly this format:
{
  "strength": "strong" | "moderate" | "weak",
  "score": <a number between 0 and 100>,
  "reasons": ["reason 1", "reason 2", "reason 3"]
}

Base your evaluation on: relevance of skills/experience to the role, use of quantifiable achievements, clarity, keyword match for the role, and overall professionalism.`;

  const aiReply = await callGroq(prompt, 0.3);
  return extractJson(aiReply);
}

async function generateQuestion(resumeText, targetRole, previousQuestions) {
  const prompt = `You are an experienced HR interviewer conducting a real mock interview for the role of "${targetRole}".

Candidate's resume:
"""
${resumeText}
"""

Questions already asked in this interview so far:
${previousQuestions.length > 0 ? previousQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n') : 'None yet — this is the first question.'}

Generate the SINGLE next interview question. Rules:
- Do NOT repeat or rephrase any question already asked above
- Base it on specifics from the resume where possible (a project, skill, gap, or experience mentioned)
- Mix question types naturally across the interview: behavioral, situational, technical, or resume-specific
- Sound like a real human interviewer, not robotic
- Keep it to one clear, concise question

Respond ONLY with a valid JSON object (no extra text, no markdown, no backticks) in exactly this format:
{
  "question": "the question text here",
  "category": "behavioral" | "situational" | "technical" | "resume-specific"
}`;

  const aiReply = await callGroq(prompt, 0.7);
  return extractJson(aiReply);
}

async function scoreAnswer(questionText, answerText, targetRole) {
  const prompt = `You are an experienced HR interviewer evaluating a candidate's answer during a mock interview for the role of "${targetRole}".

Question asked:
"${questionText}"

Candidate's answer:
"${answerText}"

Evaluate the answer based on: relevance to the question, depth/specificity (real examples vs vague statements), clarity of communication, and overall professionalism.

Respond ONLY with a valid JSON object (no extra text, no markdown, no backticks) in exactly this format:
{
  "score": <a number between 0 and 100>,
  "feedback": "a short, specific explanation (2-3 sentences) of what was good and what could be improved"
}`;

  const aiReply = await callGroq(prompt, 0.3);
  return extractJson(aiReply);
}

async function generateFeedbackReport(questionsAndAnswers, avgBodyLanguage, roleApplied) {
  const qnaText = questionsAndAnswers
    .map((qa, i) => `Q${i + 1}: ${qa.question_text}\nAnswer: ${qa.answer_text}\nScore: ${qa.answer_score}/100`)
    .join('\n\n');

  const prompt = `You are an experienced HR interviewer writing a final performance report for a candidate who completed a mock interview for the role of "${roleApplied}".

Here is the full interview transcript with scores:
${qnaText}

Body language averages during the interview (out of 100):
- Eye contact: ${avgBodyLanguage.eye_contact}
- Posture: ${avgBodyLanguage.posture}
- Smile/expression: ${avgBodyLanguage.smile}
- Gestures: ${avgBodyLanguage.gesture}
- Overall confidence: ${avgBodyLanguage.confidence}

Write a final evaluation. Respond ONLY with a valid JSON object (no extra text, no markdown, no backticks) in exactly this format:
{
  "strengths": ["specific strength 1", "specific strength 2"],
  "weaknesses": ["specific weakness 1", "specific weakness 2"],
  "improvement_tips": ["actionable tip 1", "actionable tip 2", "actionable tip 3"]
}

Be specific and reference actual moments from the transcript and body language data, not generic advice.`;

  const aiReply = await callGroq(prompt, 0.4);
  return extractJson(aiReply);
}

module.exports = { scoreResume, generateQuestion, scoreAnswer, generateFeedbackReport };