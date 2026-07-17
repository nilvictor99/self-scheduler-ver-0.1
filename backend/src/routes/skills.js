import { Router } from 'express';
import { getDb } from '../db/init.js';
import { v4 as uuid } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const { age } = req.query;
  let skills;
  if (age) {
    skills = db.prepare('SELECT * FROM skills WHERE min_age <= ? AND max_age >= ? ORDER BY category, name').all(+age, +age);
  } else {
    skills = db.prepare('SELECT * FROM skills ORDER BY category, name').all();
  }
  res.json(skills);
});

router.get('/user', (req, res) => {
  const db = getDb();
  const userSkills = db.prepare(`
    SELECT us.*, s.name, s.category, s.min_age, s.max_age
    FROM user_skills us
    JOIN skills s ON s.id = us.skill_id
    ORDER BY s.category, s.name
  `).all();
  res.json(userSkills);
});

router.post('/user', (req, res) => {
  const db = getDb();
  const { skill_id, status, proficiency } = req.body;
  const id = uuid();
  db.prepare(`
    INSERT INTO user_skills (id, skill_id, status, proficiency)
    VALUES (?, ?, ?, ?)
  `).run(id, skill_id, status || 'pending', proficiency || 0);
  res.json({ id });
});

router.patch('/user/:id', (req, res) => {
  const db = getDb();
  const { status, proficiency } = req.body;
  const updates = [];
  const params = [];

  if (status) { updates.push('status = ?'); params.push(status); }
  if (proficiency !== undefined) { updates.push('proficiency = ?'); params.push(proficiency); }
  if (status === 'mastered') { updates.push("mastered_at = datetime('now')"); }

  updates.push("updated_at = datetime('now')");
  params.push(req.params.id);

  db.prepare(`UPDATE user_skills SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  res.json({ success: true });
});

router.get('/recommendations', (req, res) => {
  const db = getDb();
  const { age } = req.query;
  const userAge = age || 25;

  const pendingSkills = db.prepare(`
    SELECT s.* FROM skills s
    WHERE s.min_age <= ? AND s.max_age >= ?
    AND s.id NOT IN (SELECT skill_id FROM user_skills WHERE status = 'mastered')
    ORDER BY s.min_age DESC
  `).all(+userAge, +userAge);

  res.json(pendingSkills);
});

export default router;
