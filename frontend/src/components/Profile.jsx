import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/users').then(data => {
      setUser(data);
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    await api.put('/users', user);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (loading) return <p>Cargando perfil...</p>;
  if (!user) return <p>Error al cargar perfil</p>;

  const birthDate = user.birth_date ? new Date(user.birth_date + 'T12:00:00') : null;
  const age = birthDate ? Math.floor((Date.now() - birthDate.getTime()) / (365.25 * 86400000)) : null;
  const bmi = user.height && user.weight
    ? (user.weight / ((user.height / 100) ** 2)).toFixed(1)
    : null;

  return (
    <div>
      <h1 className="page-title">👤 Mi Perfil</h1>

      <div className="grid grid-2 gap-4 mb-4">
        {bmi && (
          <div className="card text-center">
            <div className="stat-value">{bmi}</div>
            <div className="stat-label">IMC</div>
            <div className="text-sm text-secondary">
              {bmi < 18.5 ? 'Bajo peso' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Sobrepeso' : 'Obesidad'}
            </div>
          </div>
        )}
        {age && (
          <div className="card text-center">
            <div className="stat-value">{age}</div>
            <div className="stat-label">Edad</div>
          </div>
        )}
        {user.academic_degree && (
          <div className="card text-center">
            <div className="stat-value" style={{fontSize:'1.2rem'}}>{user.academic_degree}</div>
            <div className="stat-label">Grado académico</div>
          </div>
        )}
        {user.current_job && (
          <div className="card text-center">
            <div className="stat-value" style={{fontSize:'1.2rem'}}>{user.current_job}</div>
            <div className="stat-label">Trabajo actual</div>
          </div>
        )}
      </div>

      <div className="card">
        <h2 className="section-title">Datos personales</h2>
        <div className="form-group">
          <label>Nombre</label>
          <input value={user.name || ''} onChange={e => setUser({...user, name: e.target.value})} />
        </div>
        <div className="form-group">
          <label>Fecha de nacimiento</label>
          <input type="date" value={user.birth_date || ''} onChange={e => setUser({...user, birth_date: e.target.value})} />
        </div>
        <div className="grid grid-2 gap-4">
          <div className="form-group">
            <label>Altura (cm)</label>
            <input type="number" value={user.height || ''} onChange={e => setUser({...user, height: e.target.value ? +e.target.value : null})} />
          </div>
          <div className="form-group">
            <label>Peso (kg)</label>
            <input type="number" value={user.weight || ''} onChange={e => setUser({...user, weight: e.target.value ? +e.target.value : null})} />
          </div>
        </div>
        <div className="form-group">
          <label>Grado académico</label>
          <select value={user.academic_degree || ''} onChange={e => setUser({...user, academic_degree: e.target.value})}>
            <option value="">Seleccionar...</option>
            <option value="Sin estudios">Sin estudios</option>
            <option value="Primaria">Primaria</option>
            <option value="Secundaria">Secundaria</option>
            <option value="Bachillerato">Bachillerato</option>
            <option value="Técnico">Técnico</option>
            <option value="Universitario">Universitario</option>
            <option value="Maestría">Maestría</option>
            <option value="Doctorado">Doctorado</option>
          </select>
        </div>
        <div className="form-group">
          <label>Trabajo actual</label>
          <input value={user.current_job || ''} onChange={e => setUser({...user, current_job: e.target.value})} placeholder="Ej: Desarrollador de software" />
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          {saved ? '✅ Guardado' : '💾 Guardar cambios'}
        </button>
      </div>
    </div>
  );
}
