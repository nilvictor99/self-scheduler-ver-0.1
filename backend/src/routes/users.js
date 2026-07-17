import { Router } from 'express';
import { getDb } from '../db/init.js';
import { v4 as uuid } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users LIMIT 1').get();
  if (!user) {
    const id = uuid();
    db.prepare('INSERT INTO users (id, name) VALUES (?, ?)').run(id, 'Usuario');
    return res.json(db.prepare('SELECT * FROM users WHERE id = ?').get(id));
  }
  res.json(user);
});

router.put('/', (req, res) => {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users LIMIT 1').get();
  if (!user) {
    const id = uuid();
    db.prepare(`
      INSERT INTO users (id, name, birth_date, height, weight, academic_degree, current_job)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.body.name || 'Usuario', req.body.birth_date || null, req.body.height || null, req.body.weight || null, req.body.academic_degree || null, req.body.current_job || null);
    return res.json({ id });
  }

  const { name, birth_date, height, weight, academic_degree, current_job } = req.body;
  const updates = [];
  const params = [];

  if (name !== undefined) { updates.push('name = ?'); params.push(name); }
  if (birth_date !== undefined) { updates.push('birth_date = ?'); params.push(birth_date); }
  if (height !== undefined) { updates.push('height = ?'); params.push(height); }
  if (weight !== undefined) { updates.push('weight = ?'); params.push(weight); }
  if (academic_degree !== undefined) { updates.push('academic_degree = ?'); params.push(academic_degree); }
  if (current_job !== undefined) { updates.push('current_job = ?'); params.push(current_job); }

  updates.push("updated_at = datetime('now')");
  params.push(user.id);

  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  res.json({ success: true });
});

export default router;
