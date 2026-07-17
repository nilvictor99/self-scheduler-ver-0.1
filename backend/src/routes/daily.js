import { Router } from 'express';
import { getDb } from '../db/init.js';
import { v4 as uuid } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const { date } = req.query;
  const logDate = date || new Date().toISOString().split('T')[0];
  let log = db.prepare('SELECT * FROM daily_logs WHERE log_date = ?').get(logDate);

  if (!log) {
    const id = uuid();
    db.prepare(`
      INSERT INTO daily_logs (id, log_date, blocks_total)
      VALUES (?, ?, (
        SELECT COUNT(*) FROM schedule_blocks WHERE day_of_week = CAST(strftime('%w', ?) AS INTEGER)
      ))
    `).run(id, logDate, logDate);
    log = db.prepare('SELECT * FROM daily_logs WHERE id = ?').get(id);
  }

  const blocks = db.prepare(`
    SELECT sb.*, dlb.id as log_block_id
    FROM schedule_blocks sb
    LEFT JOIN daily_log_blocks dlb ON dlb.schedule_block_id = sb.id AND dlb.log_date = ?
    WHERE sb.day_of_week = CAST(strftime('%w', ?) AS INTEGER)
    ORDER BY sb.start_time
  `).all(logDate, logDate);

  res.json({ log, blocks });
});

router.post('/log', (req, res) => {
  const db = getDb();
  const { mood, notes } = req.body;
  const today = new Date().toISOString().split('T')[0];

  const existing = db.prepare('SELECT id FROM daily_logs WHERE log_date = ?').get(today);
  if (existing) {
    const updates = [];
    const params = [];
    if (mood) { updates.push('mood = ?'); params.push(mood); }
    if (notes !== undefined) { updates.push('notes = ?'); params.push(notes); }
    if (updates.length > 0) {
      params.push(existing.id);
      db.prepare(`UPDATE daily_logs SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }
  } else {
    db.prepare('INSERT INTO daily_logs (id, log_date, mood, notes) VALUES (?, ?, ?, ?)').run(uuid(), today, mood || null, notes || null);
  }
  res.json({ success: true });
});

router.post('/complete-block', (req, res) => {
  const db = getDb();
  const { schedule_block_id, log_date } = req.body;
  const date = log_date || new Date().toISOString().split('T')[0];
  const id = uuid();
  db.prepare(`
    INSERT OR IGNORE INTO daily_log_blocks (id, schedule_block_id, log_date)
    VALUES (?, ?, ?)
  `).run(id, schedule_block_id, date);
  const stats = db.prepare(`
    SELECT COUNT(*) as completed FROM daily_log_blocks WHERE log_date = ?
  `).get(date);
  db.prepare('UPDATE daily_logs SET blocks_completed = ? WHERE log_date = ?').run(stats.completed, date);
  res.json({ success: true, completed: stats.completed });
});

export default router;
