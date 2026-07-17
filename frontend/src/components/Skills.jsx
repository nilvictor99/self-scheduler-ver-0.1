import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);

  const load = () => {
    Promise.all([
      api.get('/skills?age=25'),
      api.get('/skills/user'),
      api.get('/skills/recommendations?age=25'),
    ]).then(([all, user, recs]) => {
      setSkills(all);
      setUserSkills(user);
      setRecommendations(recs);
      setLoading(false);
    });
  };

  useEffect(() => { load(); }, []);

  const addSkill = async (skillId) => {
    await api.post('/skills/user', { skill_id: skillId, status: 'pending', proficiency: 0 });
    load();
  };

  const updateSkill = async (id, status, proficiency) => {
    await api.patch(`/skills/user/${id}`, { status, proficiency });
    load();
  };

  const categories = [...new Set(skills.map(s => s.category))];

  if (loading) return <p>Cargando habilidades...</p>;

  return (
    <div>
      <h1 className="page-title">⚡ Habilidades</h1>

      <div className="grid grid-2 mb-4">
        <div className="card">
          <h2 className="section-title">📊 Resumen</h2>
          <div className="flex gap-4">
            <div>
              <div className="stat-value" style={{color:'var(--success)'}}>
                {userSkills.filter(s => s.status === 'mastered').length}
              </div>
              <div className="stat-label">Dominadas</div>
            </div>
            <div>
              <div className="stat-value" style={{color:'var(--warning)'}}>
                {userSkills.filter(s => s.status === 'learning').length}
              </div>
              <div className="stat-label">Aprendiendo</div>
            </div>
            <div>
              <div className="stat-value">{recommendations.length}</div>
              <div className="stat-label">Recomendadas</div>
            </div>
          </div>
        </div>

        {recommendations.length > 0 && (
          <div className="card" style={{borderColor:'var(--primary)'}}>
            <h2 className="section-title">💡 Recomendaciones para tu edad</h2>
            {recommendations.slice(0, 4).map(s => (
              <div key={s.id} className="flex-between mb-2" style={{padding:'.5rem 0',borderBottom:'1px solid var(--border)'}}>
                <div>
                  <div style={{fontWeight:600,fontSize:'.9rem'}}>{s.name}</div>
                  <div className="text-secondary text-sm">{s.category}</div>
                </div>
                <button className="btn btn-primary text-sm" onClick={() => addSkill(s.id)}>+ Añadir</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {categories.map(cat => {
        const catSkills = skills.filter(s => s.category === cat);
        const userCatSkills = userSkills.filter(us => catSkills.some(s => s.id === us.skill_id));
        return (
          <div key={cat} className="card mb-4">
            <h2 className="section-title" style={{textTransform:'capitalize'}}>{cat}</h2>
            <table>
              <thead>
                <tr>
                  <th>Habilidad</th>
                  <th>Edad recomendada</th>
                  <th>Estado</th>
                  <th>Progreso</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {catSkills.map(skill => {
                  const us = userSkills.find(u => u.skill_id === skill.id);
                  return (
                    <tr key={skill.id}>
                      <td style={{fontWeight:500}}>{skill.name}</td>
                      <td className="text-secondary">{skill.min_age}-{skill.max_age} años</td>
                      <td>
                        {us ? (
                          <span className={`badge ${us.status === 'mastered' ? 'badge-success' : us.status === 'learning' ? 'badge-warning' : 'badge-danger'}`}>
                            {us.status === 'mastered' ? 'Dominada' : us.status === 'learning' ? 'En progreso' : 'Pendiente'}
                          </span>
                        ) : (
                          <span className="badge badge-danger">No iniciada</span>
                        )}
                      </td>
                      <td>
                        {us && (
                          <div style={{display:'flex',alignItems:'center',gap:'.5rem'}}>
                            <div style={{flex:1,height:6,background:'var(--bg)',borderRadius:3,overflow:'hidden'}}>
                              <div style={{width:`${us.proficiency}%`,height:'100%',background:'var(--primary)',borderRadius:3}}></div>
                            </div>
                            <span className="text-secondary text-sm">{us.proficiency}%</span>
                          </div>
                        )}
                      </td>
                      <td>
                        {!us ? (
                          <button className="btn text-sm" onClick={() => addSkill(skill.id)}>Iniciar</button>
                        ) : us.status !== 'mastered' ? (
                          <div className="flex gap-2">
                            <button className="btn text-sm" onClick={() => updateSkill(us.id, 'learning', Math.min(100, us.proficiency + 10))}>+10%</button>
                            <button className="btn btn-success text-sm" onClick={() => updateSkill(us.id, 'mastered', 100)}>✓</button>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
