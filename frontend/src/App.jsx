import { Routes, Route, NavLink, Navigate } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import Questionnaire from './components/Questionnaire';
import Schedule from './components/Schedule';
import Goals from './components/Goals';
import Skills from './components/Skills';
import Profile from './components/Profile';
import DailyView from './components/DailyView';

function App() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h1>Auto Agenda</h1>
        <nav>
          <NavLink to="/dashboard">📊 Dashboard</NavLink>
          <NavLink to="/daily">📅 Hoy</NavLink>
          <NavLink to="/questionnaire">📋 Cuestionario</NavLink>
          <NavLink to="/schedule">⏰ Horario</NavLink>
          <NavLink to="/goals">🎯 Metas</NavLink>
          <NavLink to="/skills">⚡ Habilidades</NavLink>
          <NavLink to="/profile">👤 Perfil</NavLink>
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/daily" element={<DailyView />} />
          <Route path="/questionnaire" element={<Questionnaire />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
