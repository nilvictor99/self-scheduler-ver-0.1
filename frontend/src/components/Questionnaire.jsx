import { useState, useEffect } from 'react';
import { api, getWeekStart } from '../utils/api';

export default function Questionnaire() {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/questionnaires'),
      api.get(`/questionnaires/q-weekly/answers?week_start=${getWeekStart()}`),
    ]).then(([questionnaires, prevAnswers]) => {
      if (questionnaires.length > 0) {
        api.get(`/questionnaires/${questionnaires[0].id}/questions`).then(qs => {
          setQuestions(qs);
          const prev = {};
          prevAnswers.forEach(a => { prev[a.question_id] = a.answer; });
          setAnswers(prev);
          setLoading(false);
        });
      } else {
        setLoading(false);
      }
    });
  }, []);

  const handleChange = (qId, value) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const handleSubmit = async () => {
    const weekStart = getWeekStart();
    const answerList = Object.entries(answers).map(([question_id, answer]) => ({
      question_id, answer: String(answer),
    }));
    await api.post('/questionnaires/q-weekly/answers', {
      answers: answerList,
      weekStart,
    });
    setSubmitted(true);
  };

  if (loading) return <p>Cargando cuestionario...</p>;

  return (
    <div>
      <h1 className="page-title">📋 Cuestionario Semanal</h1>
      <p className="text-secondary mb-4">
        Responde estas preguntas para que la app pueda asignarte tareas y habilidades personalizadas.
      </p>

      {submitted ? (
        <div className="card" style={{borderColor:'var(--success)'}}>
          <h2 className="section-title" style={{color:'var(--success)'}}>✅ ¡Cuestionario completado!</h2>
          <p className="text-secondary">Tus respuestas han sido guardadas. El horario semanal se ha ajustado según tus necesidades.</p>
          <button className="btn btn-primary mt-4" onClick={() => setSubmitted(false)}>
            Revisar respuestas
          </button>
        </div>
      ) : (
        <form onSubmit={e => { e.preventDefault(); handleSubmit(); }}>
          {questions.map((q, i) => (
            <div className="card mb-4" key={q.id}>
              <div className="flex-between mb-2">
                <label style={{fontSize:'.9rem',color:'var(--text)',fontWeight:600}}>
                  {i + 1}. {q.text}
                </label>
                {q.skill_name && (
                  <span className="badge badge-info">{q.skill_category}: {q.skill_name}</span>
                )}
              </div>

              {q.type === 'multiple_choice' && (
                <div className="flex gap-2" style={{flexWrap:'wrap'}}>
                  {JSON.parse(q.options).map(opt => (
                    <button
                      key={opt}
                      type="button"
                      className={`btn ${answers[q.id] === opt ? 'btn-primary' : ''}`}
                      onClick={() => handleChange(q.id, opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}

              {q.type === 'boolean' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className={`btn ${answers[q.id] === 'true' ? 'btn-success' : ''}`}
                    onClick={() => handleChange(q.id, 'true')}
                  >Sí</button>
                  <button
                    type="button"
                    className={`btn ${answers[q.id] === 'false' ? 'btn-danger' : ''}`}
                    onClick={() => handleChange(q.id, 'false')}
                  >No</button>
                </div>
              )}

              {q.type === 'number' && (
                <input
                  type="number"
                  value={answers[q.id] || ''}
                  onChange={e => handleChange(q.id, e.target.value)}
                  placeholder="Ingresa un número"
                />
              )}

              {q.type === 'text' && (
                <textarea
                  value={answers[q.id] || ''}
                  onChange={e => handleChange(q.id, e.target.value)}
                  placeholder="Escribe tu respuesta..."
                  rows={2}
                />
              )}
            </div>
          ))}

          <button type="submit" className="btn btn-primary" style={{padding:'.75rem 2rem',fontSize:'1rem'}}>
            📨 Enviar respuestas
          </button>
        </form>
      )}
    </div>
  );
}
