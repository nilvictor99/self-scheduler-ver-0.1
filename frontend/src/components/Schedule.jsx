import { useState, useEffect } from 'react';
import { api, DAY_NAMES } from '../utils/api';

const COLORS = {
  exercise: '#22c55e',
  skill_learning: '#3b82f6',
  work: '#8b5cf6',
  rest: '#f59e0b',
  goal: '#ec4899',
  task: '#64748b',
  study: '#06b6d4',
};

const ACTIVITY_NAMES = {
  exercise: 'Ejercicio',
  skill_learning: 'Estudio',
  work: 'Trabajo',
  rest: 'Descanso',
  goal: 'Meta',
  task: 'Tarea',
  study: 'Estudio',
};

export default function Schedule() {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [form, setForm] = useState({
    day_of_week: 1, start_time: '09:00', end_time: '10:00',
    activity_type: 'task', title: '', color: '#64748b',
  });

  const loadBlocks = () => {
    api.get('/schedule').then(data => {
      setBlocks(data);
      setLoading(false);
    });
  };

  useEffect(() => { loadBlocks(); }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    await api.post('/schedule/generate', {
      available_hours_per_day: 8,
      wake_up_time: '07:00',
      sleep_time: '23:00',
    });
    loadBlocks();
    setGenerating(false);
  };

  const handleSave = async () => {
    if (editingBlock) {
      await api.put(`/schedule/${editingBlock.id}`, form);
    } else {
      await api.post('/schedule', form);
    }
    setShowModal(false);
    setEditingBlock(null);
    loadBlocks();
  };

  const handleDelete = async (id) => {
    await api.del(`/schedule/${id}`);
    loadBlocks();
  };

  const openEdit = (block) => {
    setEditingBlock(block);
    setForm({
      day_of_week: block.day_of_week,
      start_time: block.start_time,
      end_time: block.end_time,
      activity_type: block.activity_type,
      title: block.title,
      color: block.color || COLORS[block.activity_type] || '#64748b',
    });
    setShowModal(true);
  };

  const hours = Array.from({length:14}, (_,i) => `${String(i+7).padStart(2,'0')}:00`);

  const getBlocksForDay = (day) => blocks.filter(b => b.day_of_week === day);

  if (loading) return <p>Cargando horario...</p>;

  return (
    <div>
      <div className="flex-between mb-4">
        <h1 className="page-title" style={{marginBottom:0}}>⏰ Horario Semanal</h1>
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
            {generating ? 'Generando...' : '🔄 Generar automático'}
          </button>
          <button className="btn" onClick={() => { setEditingBlock(null); setForm({day_of_week:1,start_time:'09:00',end_time:'10:00',activity_type:'task',title:'',color:'#64748b'}); setShowModal(true); }}>
            + Añadir bloque
          </button>
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className="card text-center" style={{padding:'3rem'}}>
          <p className="text-secondary mb-4">No hay bloques en el horario. Genera uno automático o crea bloques manualmente.</p>
          <button className="btn btn-primary" onClick={handleGenerate}>Generar horario</button>
        </div>
      ) : (
        <div className="card" style={{overflow:'auto'}}>
          <div className="schedule-grid">
            <div className="schedule-header"></div>
            {[1,2,3,4,5].map(d => (
              <div key={d} className="schedule-header">{DAY_NAMES[d]}</div>
            ))}

            {hours.map(hour => (
              <>
                <div key={`t-${hour}`} className="schedule-time">{hour}</div>
                {[1,2,3,4,5].map(day => {
                  const block = getBlocksForDay(day).find(b => b.start_time <= hour && b.end_time > hour);
                  if (!block) return <div key={`${day}-${hour}`} style={{background:'var(--bg)',borderRadius:2}}></div>;
                  const isFirst = block.start_time === hour;
                  return (
                    <div
                      key={`${day}-${hour}`}
                      className="schedule-block"
                      style={{
                        background: isFirst ? (block.color || COLORS[block.activity_type]) : 'transparent',
                        opacity: isFirst ? 1 : 0.3,
                        cursor: isFirst ? 'pointer' : 'default',
                        gridRow: isFirst ? 'auto' : 'auto',
                        color: isFirst ? '#fff' : 'transparent',
                      }}
                      onClick={isFirst ? () => openEdit(block) : undefined}
                      title={isFirst ? `${block.title} (${block.start_time}-${block.end_time})` : ''}
                    >
                      {isFirst ? block.title : ''}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="section-title mb-4">{editingBlock ? 'Editar bloque' : 'Nuevo bloque'}</h2>
            <div className="form-group">
              <label>Título</label>
              <input value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="Ej: Estudiar matemáticas" />
            </div>
            <div className="form-group">
              <label>Día</label>
              <select value={form.day_of_week} onChange={e => setForm({...form,day_of_week:+e.target.value})}>
                {[1,2,3,4,5].map(d => <option key={d} value={d}>{DAY_NAMES[d]}</option>)}
              </select>
            </div>
            <div className="grid grid-2 gap-4">
              <div className="form-group">
                <label>Inicio</label>
                <input type="time" value={form.start_time} onChange={e => setForm({...form,start_time:e.target.value})} />
              </div>
              <div className="form-group">
                <label>Fin</label>
                <input type="time" value={form.end_time} onChange={e => setForm({...form,end_time:e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Tipo de actividad</label>
              <select value={form.activity_type} onChange={e => setForm({...form,activity_type:e.target.value,color:COLORS[e.target.value] || '#64748b'})}>
                {Object.entries(ACTIVITY_NAMES).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="btn btn-primary" onClick={handleSave}>Guardar</button>
              {editingBlock && <button className="btn btn-danger" onClick={() => { handleDelete(editingBlock.id); setShowModal(false); }}>Eliminar</button>}
              <button className="btn" onClick={() => setShowModal(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
