import { SCHEMA } from './schema.js';
import { initDbAsync, getDb, saveDb } from './database.js';

let initialized = false;

export async function initDb() {
  if (initialized) return getDb();
  const db = await initDbAsync();
  db.exec(SCHEMA);
  await seedData(db);
  initialized = true;
  return db;
}

export { getDb };

export async function seedData(db) {
  const qCount = db.prepare('SELECT COUNT(*) as count FROM questionnaires').get();
  if (qCount && qCount.count > 0) return;

  const qInsert = db.prepare(
    `INSERT INTO questionnaires (id, name, description, frequency) VALUES (?, ?, ?, ?)`
  );
  const questionInsert = db.prepare(
    `INSERT INTO questions (id, questionnaire_id, text, type, options, skill_category, skill_name, order_num) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const skillInsert = db.prepare(
    `INSERT INTO skills (id, name, category, min_age, max_age) VALUES (?, ?, ?, ?, ?)`
  );
  const goalInsert = db.prepare(
    `INSERT INTO goals (id, title, description, category, priority) VALUES (?, ?, ?, ?, ?)`
  );

  const qId = 'q-weekly';
  qInsert.run(qId, 'Evaluación Semanal', 'Cuestionario semanal para evaluar habilidades, salud y productividad', 'weekly');

  const questions = [
    [1, '¿Cómo calificas tu energía esta semana?', 'multiple_choice', JSON.stringify(['Muy baja','Baja','Normal','Buena','Excelente']), 'health', 'energy_level'],
    [2, '¿Cuántas horas dormiste en promedio?', 'number', null, 'health', 'sleep_hours'],
    [3, '¿Practicaste algún deporte o ejercicio?', 'boolean', null, 'health', 'exercise'],
    [4, '¿Qué habilidad nueva aprendiste esta semana?', 'text', null, 'skill', 'new_skill'],
    [5, '¿Cuánto tiempo dedicaste a estudiar? (horas)', 'number', null, 'education', 'study_hours'],
    [6, '¿Completaste tus metas de la semana?', 'multiple_choice', JSON.stringify(['Ninguna','Algunas','La mayoría','Todas']), 'personal', 'goals_completion'],
    [7, '¿Qué habilidad te gustaría desarrollar?', 'text', null, 'skill', 'desired_skill'],
    [8, '¿Cómo fue tu productividad?', 'multiple_choice', JSON.stringify(['Muy baja','Baja','Normal','Buena','Excelente']), 'work', 'productivity'],
    [9, '¿Tu peso actual? (kg)', 'number', null, 'health', 'weight'],
    [10, '¿Leíste algún libro o artículo?', 'text', null, 'education', 'reading'],
  ];

  questions.forEach(([order, text, type, options, skillCat, skillName]) => {
    const id = `ques-${qId}-${order}`;
    questionInsert.run(id, qId, text, type, options, skillCat, skillName, order);
  });

  const skills = [
    ['Comunicación verbal', 'social', 3, 99],
    ['Trabajo en equipo', 'social', 5, 99],
    ['Resolución de problemas', 'cognitiva', 5, 99],
    ['Pensamiento crítico', 'cognitiva', 10, 99],
    ['Programación', 'tecnológica', 12, 99],
    ['Gestión del tiempo', 'organizativa', 10, 99],
    ['Inteligencia emocional', 'emocional', 8, 99],
    ['Creatividad', 'cognitiva', 3, 99],
    ['Liderazgo', 'social', 14, 99],
    ['Educación financiera', 'organizativa', 15, 99],
  ];

  skills.forEach(([name, category, minAge, maxAge], i) => {
    skillInsert.run(`skill-${i + 1}`, name, category, minAge, maxAge);
  });

  const goals = [
    ['Mejorar condición física', 'Hacer ejercicio 3 veces por semana', 'health', 1],
    ['Aprender nueva habilidad', 'Dedicar 30 min diarios al estudio', 'education', 1],
    ['Leer más libros', 'Leer al menos 10 páginas al día', 'personal', 2],
  ];

  goals.forEach(([title, desc, cat, priority], i) => {
    goalInsert.run(`goal-${i + 1}`, title, desc, cat, priority);
  });

  saveDb();
}
