import { Router } from 'express';
import { getDb } from '../db/init.js';

const router = Router();

router.get('/summary', (req, res) => {
  const db = getDb();

  const todayLog = db.prepare("SELECT * FROM daily_logs WHERE log_date = date('now')").get();
  const weekStart = getWeekStart();
  const weekAnswers = db.prepare('SELECT COUNT(*) as count FROM questionnaire_answers WHERE week_start = ?').get(weekStart);
  const totalQuestions = db.prepare('SELECT COUNT(*) as count FROM questions WHERE questionnaire_id = ?').get('q-weekly');

  const activeGoals = db.prepare("SELECT COUNT(*) as count FROM goals WHERE status IN ('pending','in_progress')").get();
  const completedGoals = db.prepare("SELECT status, COUNT(*) as count FROM goals GROUP BY status").all();
  const masteredSkills = db.prepare("SELECT COUNT(*) as count FROM user_skills WHERE status = 'mastered'").get();
  const pendingSkills = db.prepare("SELECT COUNT(*) as count FROM user_skills WHERE status IN ('pending','learning')").get();
  const totalSkills = db.prepare('SELECT COUNT(*) as count FROM skills').get();

  const todayBlocks = db.prepare(`
    SELECT COUNT(*) as total,
      SUM(CASE WHEN sb.id IN (
        SELECT schedule_block_id FROM daily_log_blocks WHERE log_date = date('now')
      ) THEN 1 ELSE 0 END) as completed
    FROM schedule_blocks sb WHERE sb.day_of_week = CAST(strftime('%w', 'now') AS INTEGER)
  `).get();

  const weeklyProgress = db.prepare(`
    SELECT log_date, blocks_completed, blocks_total, questionnaire_answered
    FROM daily_logs
    WHERE log_date >= date('now', '-7 days')
    ORDER BY log_date
  `).all();

  const progressData = db.prepare(`
    SELECT date, metric, value FROM progress
    WHERE date >= date('now', '-30 days')
    ORDER BY date
  `).all();

  res.json({
    today: {
      questionnaireAnswered: todayLog?.questionnaire_answered || weekAnswers.count > 0 ? 1 : 0,
      blocksCompleted: todayLog?.blocks_completed || 0,
      blocksTotal: todayLog?.blocks_total || todayBlocks?.total || 0,
      mood: todayLog?.mood || null,
    },
    week: {
      questionsAnswered: weekAnswers?.count || 0,
      totalQuestions: totalQuestions?.count || 0,
      questionnaireComplete: weekAnswers?.count >= totalQuestions?.count,
    },
    goals: {
      active: activeGoals?.count || 0,
      completed: completedGoals.find(g => g.status === 'completed')?.count || 0,
    },
    skills: {
      mastered: masteredSkills?.count || 0,
      pending: pendingSkills?.count || 0,
      total: totalSkills?.count || 0,
    },
    weeklyProgress,
    progressData,
  });
});

router.get('/progress', (req, res) => {
  const db = getDb();
  const { metric, days } = req.query;
  const daysNum = parseInt(days) || 30;
  const data = db.prepare(
    'SELECT date, value FROM progress WHERE metric = ? AND date >= date("now", ?) ORDER BY date'
  ).all(metric || 'weight', `-${daysNum} days`);
  res.json(data);
});

router.post('/progress', (req, res) => {
  const db = getDb();
  const { metric, value, goal_id } = req.body;
  const id = uuid();
  db.prepare(
    `INSERT INTO progress (id, date, metric, value, goal_id) VALUES (?, date('now'), ?, ?, ?)`
  ).run(id, metric, value, goal_id || null);
  res.json({ id });
});

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0];
}

export default router;
