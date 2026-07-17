import { Router } from 'express';
import { getDb } from '../db/init.js';
import { v4 as uuid } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const questionnaires = db.prepare('SELECT * FROM questionnaires WHERE is_active = 1').all();
  res.json(questionnaires);
});

router.get('/:id/questions', (req, res) => {
  const db = getDb();
  const questions = db.prepare('SELECT * FROM questions WHERE questionnaire_id = ? ORDER BY order_num').all(req.params.id);
  res.json(questions);
});

router.post('/:id/answers', (req, res) => {
  const db = getDb();
  const { answers, weekStart } = req.body;

  if (!Array.isArray(answers) || !weekStart) {
    return res.status(400).json({ error: 'answers array and weekStart required' });
  }

  const weekStartStr = weekStart;
  const insert = db.prepare(
    `INSERT OR REPLACE INTO questionnaire_answers (id, questionnaire_id, question_id, answer, week_start) VALUES (?, ?, ?, ?, ?)`
  );

  const transaction = db.transaction(() => {
    for (const a of answers) {
      const id = a.id || uuid();
      insert.run(id, req.params.id, a.question_id, a.answer, weekStartStr);
    }
  });

  transaction();

  db.prepare(
    `INSERT OR REPLACE INTO daily_logs (id, log_date, questionnaire_answered) VALUES (?, date('now'), 1)`
  ).run(uuid());

  const answered = db.prepare('SELECT COUNT(*) as count FROM questionnaire_answers WHERE week_start = ?').get(weekStartStr);
  res.json({ success: true, total: answered.count });
});

router.get('/:id/answers', (req, res) => {
  const db = getDb();
  const { week_start } = req.query;
  let answers;
  if (week_start) {
    answers = db.prepare('SELECT * FROM questionnaire_answers WHERE questionnaire_id = ? AND week_start = ?').all(req.params.id, week_start);
  } else {
    answers = db.prepare('SELECT * FROM questionnaire_answers WHERE questionnaire_id = ? ORDER BY answered_at DESC').all(req.params.id);
  }
  res.json(answers);
});

export default router;
