import { useState, useEffect } from 'react';
import { api, DAY_NAMES } from '../utils/api';

export default function DailyView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mood, setMood] = useState(0);
  const [notes, setNotes] = useState('');

  const load = () => {
    api.get('/daily').then(res => {
      setData(res);
      setMood(res.log?.mood || 0);
      setNotes(res.log?.notes || '');
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const toggleBlock = async (blockId) => {
    const today = new Date().toISOString().split('T')[0];
    await api.post('/daily/complete-block', { schedule_block_id: blockId, log_date: today });
    load();
  };

  const saveMood = async () => {
    await api.post('/daily/log', { mood, notes });
    load();
  };

  if (loading) return <p>Cargando vista del día...</p>;
  if (!data) return <p>Error al cargar</p>;

  const today = new Date();
  const dayName = DAY_NAMES[today.getDay()];
  const dateStr = today.toLocaleDateString('es-ES', { day:'numeric', month:'long', year:'numeric' });

  return (
    <div>
      <h1 className="page-title">📅 Hoy: {dayName}, {dateStr}</h1>

      <div className="grid grid-2 gap-4 mb-4">
        <div className="card">
          <h2 className="section-title">😊 ¿Cómo te sientes hoy?</h2>
          <div className="flex gap-2" style={{marginTop:'.5rem'}}>
            {[1,2,3,4,5].map(n => (
              <button
                key={n}
                className={`btn ${mood === n ? 'btn-primary' : ''}`}
                onClick={() => setMood(n)}
                style={{fontSize:'1.2rem',padding:'.5rem .75rem'}}
              >
                {['😢','😕','😐','🙂','😄'][n-1]}
              </button>
            ))}
          </div>
          <div className="form-group mt-4">
            <label>Notas del día</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="¿Qué pasó hoy?" />
          </div>
          <button className="btn btn-primary mt-2" onClick={saveMood}>Guardar</button>
        </div>

        <div className="card">
          <h2 className="section-title">📊 Progreso de hoy</h2>
          <div style={{textAlign:'center',padding:'1rem 0'}}>
            <div className="stat-value">
              {data.log?.questionnaire_answered ? '✅' : '⬜'}
            </div>
            <div className="stat-label">Cuestionario respondido</div>
          </div>
          <div style={{textAlign:'center',padding:'1rem 0',borderTop:'1px solid var(--border)'}}>
            <div className="stat-value">{data.log?.blocks_completed || 0}/{data.log?.blocks_total || data.blocks?.length || 0}</div>
            <div className="stat-label">Bloques completados</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">⏰ Bloques del día</h2>
        {data.blocks?.length === 0 ? (
          <p className="text-secondary">No hay bloques programados para hoy.</p>
        ) : (
          <div>
            {data.blocks?.map(block => (
              <div
                key={block.id}
                className="flex-between"
                style={{
                  padding:'.75rem 1rem',
                  borderLeft: `4px solid ${block.color || '#64748b'}`,
                  background: block.log_block_id ? 'var(--bg)' : 'var(--bg-card)',
                  borderRadius: 'var(--radius)',
                  marginBottom: '.5rem',
                  opacity: block.log_block_id ? 0.6 : 1,
                }}
              >
                <div>
                  <div style={{fontWeight:500,fontSize:'.9rem'}}>
                    {block.log_block_id ? '✅ ' : ''}{block.title}
                  </div>
                  <div className="text-secondary text-sm">
                    {block.start_time} - {block.end_time}
                  </div>
                </div>
                {!block.log_block_id && (
                  <button className="btn btn-success text-sm" onClick={() => toggleBlock(block.id)}>
                    Completar
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
