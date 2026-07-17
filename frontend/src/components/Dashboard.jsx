import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useStore } from '../stores/store';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { dashboard, setDashboard } = useStore();

  useEffect(() => {
    api.get('/dashboard/summary').then(res => {
      setData(res);
      setDashboard(res);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <p>Cargando dashboard...</p>;
  if (!data) return <p>Error al cargar datos</p>;

  return (
    <div>
      <h1 className="page-title">📊 Dashboard</h1>

      <div className="grid grid-4 mb-4">
        <div className="card text-center">
          <div className="stat-value">{data.today.questionnaireAnswered ? '✅' : '⬜'}</div>
          <div className="stat-label">Cuestionario Hoy</div>
        </div>
        <div className="card text-center">
          <div className="stat-value">{data.today.blocksCompleted}/{data.today.blocksTotal}</div>
          <div className="stat-label">Bloques Completados</div>
        </div>
        <div className="card text-center">
          <div className="stat-value">{data.week.questionsAnswered}/{data.week.totalQuestions}</div>
          <div className="stat-label">Preguntas Semana</div>
        </div>
        <div className="card text-center">
          <div className="stat-value">{data.goals.active}</div>
          <div className="stat-label">Metas Activas</div>
        </div>
      </div>

      <div className="grid grid-2 mb-4">
        <div className="card">
          <h2 className="section-title">🎯 Metas</h2>
          <div className="flex gap-4">
            <div><span className="stat-value">{data.goals.active}</span> <span className="text-secondary text-sm">activas</span></div>
            <div><span className="stat-value" style={{color:'var(--success)'}}>{data.goals.completed}</span> <span className="text-secondary text-sm">completadas</span></div>
          </div>
        </div>
        <div className="card">
          <h2 className="section-title">⚡ Habilidades</h2>
          <div className="flex gap-4">
            <div><span className="stat-value" style={{color:'var(--success)'}}>{data.skills.mastered}</span> <span className="text-secondary text-sm">dominadas</span></div>
            <div><span className="stat-value" style={{color:'var(--warning)'}}>{data.skills.pending || data.skills.total - data.skills.mastered}</span> <span className="text-secondary text-sm">pendientes</span></div>
          </div>
        </div>
      </div>

      {data.weeklyProgress?.length > 0 && (
        <div className="card">
          <h2 className="section-title">📈 Progreso Semanal</h2>
          <div className="grid grid-7" style={{marginTop:'.5rem'}}>
            {data.weeklyProgress.map(d => (
              <div key={d.log_date} className="text-center">
                <div style={{fontSize:'.7rem',color:'var(--text-secondary)'}}>
                  {new Date(d.log_date + 'T12:00:00').toLocaleDateString('es-ES',{weekday:'short'})}
                </div>
                <div style={{fontSize:'1.2rem',marginTop:'.25rem'}}>
                  {d.questionnaire_answered ? '✅' : '⬜'}
                </div>
                <div style={{fontSize:'.7rem',color:'var(--text-secondary)'}}>
                  {d.blocks_completed}/{d.blocks_total}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!data.week.questionnaireComplete && (
        <div className="card mt-4" style={{borderColor:'var(--warning)'}}>
          <p>⚠️ No has completado el cuestionario de esta semana.</p>
          <a href="/questionnaire" className="btn btn-primary mt-4" style={{display:'inline-flex'}}>Ir al cuestionario</a>
        </div>
      )}
    </div>
  );
}
