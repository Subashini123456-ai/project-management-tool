import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmt } from '../api.js';
import { Progress } from '../components.jsx';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', deadline: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api('/projects').then(setProjects).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api('/projects', 'POST', form);
      setForm({ name: '', description: '', deadline: '' });
      load();
    } catch (err) { setError(err.message); }
  };

  return (
    <>
      <h1>My Projects</h1>
      {error && <p className="error">{error}</p>}
      <form className="card row" onSubmit={create}>
        <input placeholder="Project name" value={form.name} onChange={set('name')} required />
        <input placeholder="Description" value={form.description} onChange={set('description')} />
        <input type="date" value={form.deadline} onChange={set('deadline')} title="Project deadline" />
        <button className="btn">+ Create project</button>
      </form>

      {projects.length === 0 && <p className="muted">No projects yet. Create your first one above.</p>}
      <div className="grid">
        {projects.map((p) => (
          <Link to={`/projects/${p._id}`} key={p._id} className="card project-card">
            <h3>{p.name}</h3>
            <p className="muted">{p.description || 'No description'}</p>
            <Progress value={p.progress} />
            <div className="between small">
              <span>{p.done}/{p.total} tasks done · {p.progress}%</span>
              <span>Due: {fmt(p.deadline)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
