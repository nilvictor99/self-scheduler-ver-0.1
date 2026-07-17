export const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  birth_date TEXT,
  height REAL,
  weight REAL,
  academic_degree TEXT,
  current_job TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS questionnaires (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  frequency TEXT NOT NULL DEFAULT 'weekly' CHECK(frequency IN ('daily','weekly','monthly')),
  is_active INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  questionnaire_id TEXT NOT NULL REFERENCES questionnaires(id),
  text TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('multiple_choice','text','number','boolean')),
  options TEXT,
  skill_category TEXT,
  skill_name TEXT,
  order_num INTEGER NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS questionnaire_answers (
  id TEXT PRIMARY KEY,
  questionnaire_id TEXT NOT NULL REFERENCES questionnaires(id),
  question_id TEXT NOT NULL REFERENCES questions(id),
  answer TEXT NOT NULL,
  answered_at TEXT DEFAULT (datetime('now')),
  week_start TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'personal' CHECK(category IN ('health','education','work','skill','personal')),
  priority INTEGER DEFAULT 1,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending','in_progress','completed','cancelled')),
  target_date TEXT,
  completed_at TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  min_age INTEGER,
  max_age INTEGER,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending','learning','mastered')),
  proficiency INTEGER DEFAULT 0 CHECK(proficiency >= 0 AND proficiency <= 100),
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_skills (
  id TEXT PRIMARY KEY,
  skill_id TEXT NOT NULL REFERENCES skills(id),
  user_age_at_acquisition INTEGER,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending','learning','mastered')),
  proficiency INTEGER DEFAULT 0,
  started_at TEXT,
  mastered_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS schedule_blocks (
  id TEXT PRIMARY KEY,
  day_of_week INTEGER NOT NULL CHECK(day_of_week BETWEEN 0 AND 6),
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  activity_type TEXT NOT NULL CHECK(activity_type IN ('task','study','exercise','work','rest','goal','skill_learning')),
  title TEXT NOT NULL,
  description TEXT,
  goal_id TEXT REFERENCES goals(id),
  skill_id TEXT REFERENCES skills(id),
  is_recurring INTEGER DEFAULT 1,
  color TEXT DEFAULT '#64748b',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS daily_logs (
  id TEXT PRIMARY KEY,
  log_date TEXT NOT NULL,
  mood INTEGER CHECK(mood BETWEEN 1 AND 5),
  questionnaire_answered INTEGER DEFAULT 0,
  blocks_completed INTEGER DEFAULT 0,
  blocks_total INTEGER DEFAULT 0,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS daily_log_blocks (
  id TEXT PRIMARY KEY,
  schedule_block_id TEXT NOT NULL REFERENCES schedule_blocks(id),
  log_date TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS progress (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  metric TEXT NOT NULL,
  value REAL NOT NULL,
  goal_id TEXT REFERENCES goals(id),
  created_at TEXT DEFAULT (datetime('now'))
);
`;
