import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './db/init.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  await initDb();

  const app = express();
  const PORT = process.env.PORT || 3001;

  app.use(cors());
  app.use(express.json());

  const { default: questionnairesRouter } = await import('./routes/questionnaires.js');
  const { default: skillsRouter } = await import('./routes/skills.js');
  const { default: scheduleRouter } = await import('./routes/schedule.js');
  const { default: goalsRouter } = await import('./routes/goals.js');
  const { default: dashboardRouter } = await import('./routes/dashboard.js');
  const { default: usersRouter } = await import('./routes/users.js');
  const { default: dailyRouter } = await import('./routes/daily.js');

  app.use('/api/questionnaires', questionnairesRouter);
  app.use('/api/skills', skillsRouter);
  app.use('/api/schedule', scheduleRouter);
  app.use('/api/goals', goalsRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/daily', dailyRouter);

  const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    }
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Error interno' });
  });

  app.listen(PORT, () => {
    console.log(`✅ Self-Scheduler corriendo en http://localhost:${PORT}`);
  });
}

main().catch(err => {
  console.error('Error al iniciar:', err);
  process.exit(1);
});
