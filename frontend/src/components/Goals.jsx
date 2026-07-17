import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', category: 'personal', priority: 1, target_date: '' });

  const load = () => {
    api.get('/goals').then(data => { setGoals(data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (editing) {
      await api.patch(`/goals/${editing.id}`, form);
    } else {
      await api.post('/goals', form);
    }
    setShowModal(false);
    setEditing(null);
    load();
  };

  const changeStatus = async (goal, status) => {
    await api.patch(`/goals/${goal.id}`, { status });
    load();
  };

  const categoryColors = {
    health: '#22c55e',
    education: '#3b82f6',
    work: '#8b5cf6',
    skill: '#06b6d4',
    personal: '#ec4899',
  };

  if (loading) return <p>Cargando metas...</p>;

  return (
    <div>
      <div className="flex-between mb-4">
        <h1 className="page-title" style={{marginBottom:0}}>🎯 Metas</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setForm({title:'',description:'',category:'personal',priority:1,target_date:''}); setShowModal(true); }}>
          + Nueva meta
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="card text-center" style={{padding:'3rem'}}>
          <p className="text-secondary">No hay metas creadas. ¡Crea tu primera meta!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {goals.map(goal => (
            <div key={goal.id} className="card" style={{borderLeft:`4px solid ${categoryColors[goal.category] || '#64748b'}`}}>
              <div className="flex-between">
                <div>
                  <h3 style={{fontSize:'1rem',fontWeight:600}}>{goal.title}</h3>
                  {goal.description && <p className="text-secondary text-sm">{goal.description}</p>}
                  <div className="flex gap-2 mt-2">
                    <span className="badge badge-info">{goal.category}</span>
                    <span className={`badge ${goal.status === 'completed' ? 'badge-success' : goal.status === 'in_progress' ? 'badge-warning' : 'badge-danger'}`}>
                      {goal.status === 'pending' ? 'Pendiente' : goal.status === 'in_progress' ? 'En progreso' : 'Completada'}
                    </span>
                    {goal.target_date && <span className="badge" style={{background:'var(--bg)'}}>🎯 {goal.target_date}</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  {goal.status !== 'completed' && (
                    <button className="btn btn-success" onClick={() => changeStatus(goal, 'completed')}>✓</button>
                  )}
                  {goal.status === 'pending' && (
                    <button className="btn btn-primary" onClick={() => changeStatus(goal, 'in_progress')}>▶</button>
                  )}
                  <button className="btn" onClick={() => { setEditing(goal); setForm({title:goal.title,description:goal.description,category:goal.category,priority:goal.priority,target_date:goal.target_date||''}); setShowModal(true); }}>
                    ✏️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="section-title mb-4">{editing ? 'Editar meta' : 'Nueva meta'}</h2>
            <div className="form-group">
              <label>Título</label>
              <input value={form.title} onChange={e => setForm({...form,title:e.target.value})} />
            </div>
            <div className="form-group">
              <label>Descripción</label>
              <textarea value={form.description} onChange={e => setForm({...form,description:e.target.value})} rows={2} />
            </div>
            <div className="form-group">
              <label>Categoría</label>
              <select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>
                <option value="health">Salud</option>
                <option value="education">Educación</option>
                <option value="work">Trabajo</option>
                <option value="skill">Habilidad</option>
                <option value="personal">Personal</option>
              </select>
            </div>
            <div className="grid grid-2 gap-4">
              <div className="form-group">
                <label>Prioridad</label>
                <input type="number" min={1} max={5} value={form.priority} onChange={e => setForm({...form,priority:+e.target.value})} />
              </div>
              <div className="form-group">
                <label>Fecha objetivo</label>
                <input type="date" value={form.target_date} onChange={e => setForm({...form,target_date:e.target.value})} />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="btn btn-primary" onClick={handleSave}>Guardar</button>
              <button className="btn" onClick={() => setShowModal(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
