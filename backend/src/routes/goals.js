import { Router } from 'express';
import { getDb } from '../db/init.js';
import { v4 as uuid } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const { status } = req.query;
  let goals;
  if (status) {
    goals = db.prepare('SELECT * FROM goals WHERE status = ? ORDER BY priority, created_at DESC').all(status);
  } else {
    goals = db.prepare('SELECT * FROM goals ORDER BY priority, created_at DESC').all();
  }
  res.json(goals);
});

router.post('/', (req, res) => {
  const db = getDb();
  const { title, description, category, priority, target_date } = req.body;
  const id = uuid();
  db.prepare(`
    INSERT INTO goals (id, title, description, category, priority, target_date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, title, description || '', category || 'personal', priority || 1, target_date || null);
  res.json({ id });
});

router.patch('/:id', (req, res) => {
  const db = getDb();
  const { status, title, description, category, priority, target_date } = req.body;
  const updates = [];
  const params = [];

  if (status) { updates.push('status = ?'); params.push(status); }
  if (title) { updates.push('title = ?'); params.push(title); }
  if (description !== undefined) { updates.push('description = ?'); params.push(description); }
  if (category) { updates.push('category = ?'); params.push(category); }
  if (priority) { updates.push('priority = ?'); params.push(priority); }
  if (target_date !== undefined) { updates.push('target_date = ?'); params.push(target_date); }
  if (status === 'completed') { updates.push("completed_at = datetime('now')"); }

  updates.push("updated_at = datetime('now')");
  params.push(req.params.id);

  db.prepare(`UPDATE goals SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM goals WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;
