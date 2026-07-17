import { Router } from 'express';
import { getDb } from '../db/init.js';
import { v4 as uuid } from 'uuid';

const router = Router();

router.get('/', (req, res) => {
  const db = getDb();
  const blocks = db.prepare('SELECT * FROM schedule_blocks ORDER BY day_of_week, start_time').all();
  res.json(blocks);
});

router.post('/', (req, res) => {
  const db = getDb();
  const { day_of_week, start_time, end_time, activity_type, title, description, goal_id, skill_id, color } = req.body;
  const id = uuid();
  db.prepare(`
    INSERT INTO schedule_blocks (id, day_of_week, start_time, end_time, activity_type, title, description, goal_id, skill_id, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, day_of_week, start_time, end_time, activity_type, title, description, goal_id || null, skill_id || null, color || '#64748b');
  res.json({ id });
});

router.put('/:id', (req, res) => {
  const db = getDb();
  const { day_of_week, start_time, end_time, activity_type, title, description, goal_id, skill_id, color } = req.body;
  db.prepare(`
    UPDATE schedule_blocks SET day_of_week=?, start_time=?, end_time=?, activity_type=?, title=?, description=?, goal_id=?, skill_id=?, color=?
    WHERE id=?
  `).run(day_of_week, start_time, end_time, activity_type, title, description, goal_id || null, skill_id || null, color || '#64748b', req.params.id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM schedule_blocks WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

router.post('/generate', (req, res) => {
  const db = getDb();
  const { available_hours_per_day, wake_up_time, sleep_time, priorities } = req.body;

  const avgDay = available_hours_per_day || 8;
  const wakeUp = wake_up_time || '07:00';
  const sleepAt = sleep_time || '23:00';

  db.prepare('DELETE FROM schedule_blocks WHERE is_recurring = 1').run();

  const insert = db.prepare(`
    INSERT INTO schedule_blocks (id, day_of_week, start_time, end_time, activity_type, title, color, is_recurring)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `);

  const blocks = [];
  const dayNames = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];

  for (let day = 1; day <= 5; day++) {
    let currentHour = parseInt(wakeUp.split(':')[0]);
    const endHour = parseInt(sleepAt.split(':')[0]);
    const hoursAvail = endHour - currentHour;
    const workHours = Math.min(avgDay, hoursAvail - 2);

    const morning = [
      { t: `${String(currentHour).padStart(2,'0')}:00`, d: 1, type: 'exercise', title: 'Ejercicio / Actividad física', color: '#22c55e' },
    ];
    currentHour += 1;

    const studyH = Math.max(1, Math.floor(workHours * 0.3));
    morning.push({ t: `${String(currentHour).padStart(2,'0')}:00`, d: studyH, type: 'skill_learning', title: 'Estudio / Desarrollo de habilidad', color: '#3b82f6' });
    currentHour += studyH;

    const workH = Math.max(1, Math.floor(workHours * 0.4));
    morning.push({ t: `${String(currentHour).padStart(2,'0')}:00`, d: workH, type: 'work', title: 'Trabajo / Proyectos', color: '#8b5cf6' });
    currentHour += workH;

    morning.push({ t: `${String(currentHour).padStart(2,'0')}:00`, d: 1, type: 'rest', title: 'Descanso / Comida', color: '#f59e0b' });
    currentHour += 1;

    const remaining = endHour - currentHour - 1;
    if (remaining > 0) {
      morning.push({ t: `${String(currentHour).padStart(2,'0')}:00`, d: remaining, type: 'goal', title: 'Meta personal / Tiempo libre', color: '#ec4899' });
    }

    morning.forEach(b => {
      const startH = b.t;
      const endHNum = parseInt(b.t.split(':')[0]) + b.d;
      const endT = `${String(endHNum).padStart(2,'0')}:00`;
      const id = uuid();
      insert.run(id, day, startH, endT, b.type, b.title, b.color);
    });
  }

  const generated = db.prepare('SELECT * FROM schedule_blocks WHERE is_recurring = 1 ORDER BY day_of_week, start_time').all();
  res.json(generated);
});

export default router;
