import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, fmt, toInput, isOverdue } from '../api.js';
import { Progress } from '../components.jsx';

const COLUMNS = ['To Do', 'In Progress', 'Done'];
const empty = { title: '', description: '', assignee: '', dueDate: '', priority: 'Medium' };

export default function Project() {
  const { id } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);
  const [task, setTask] = useState(empty);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const set = (k) => (e) => setTask({ ...task, [k]: e.target.value });

  const load = () => api(`/projects/${id}`).then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [id]);

  const run = async (fn, msg = '') => {
    setError(''); setInfo('');
    try { await fn(); setInfo(msg); load(); } catch (e) { setError(e.message); }
  };

  if (!data) return <p>{error || 'Loading…'}</p>;
  const { project, tasks, progress, done, total, isOwner } = data;
  const team = [project.owner, ...project.members];

  return (
    <>
      <div className="between">
        <div>
          <h1>{project.name}</h1>
          <p className="muted">{project.description}</p>
          <p className="small">Deadline: <b>{fmt(project.deadline)}</b></p>
        </div>
        {isOwner && (
          <button className="btn danger" onClick={() => {
            if (confirm('Delete this project and all its tasks?'))
              run(async () => { await api(`/projects/${id}`, 'DELETE'); nav('/'); });
          }}>Delete project</button>
        )}
      </div>

      <div className="card">
        <div className="between"><b>Progress</b><span>{done}/{total} tasks · {progress}%</span></div>
        <Progress value={progress} />
      </div>
      {error && <p className="error">{error}</p>}
      {info && <p className="ok">{info}</p>}

      <div className="card">
        <b>Team: </b>{team.map((m) => m.name).join(', ')}
        {isOwner && (
          <form className="row" onSubmit={(e) => { e.preventDefault(); run(() => api(`/projects/${id}/members`, 'POST', { email }), 'Member added'); setEmail(''); }}>
            <input type="email" placeholder="Add member by email (must be registered)" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button className="btn">Add member</button>
          </form>
        )}
      </div>

      <form className="card" onSubmit={(e) => { e.preventDefault(); run(() => api(`/projects/${id}/tasks`, 'POST', task), 'Task added'); setTask(empty); }}>
        <b>Add a task</b>
        <div className="row">
          <input placeholder="Task title" value={task.title} onChange={set('title')} required />
          <input placeholder="Description (optional)" value={task.description} onChange={set('description')} />
        </div>
        <div className="row">
          <select value={task.assignee} onChange={set('assignee')}>
            <option value="">Unassigned</option>
            {team.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
          </select>
          <input type="date" value={task.dueDate} onChange={set('dueDate')} title="Due date" />
          <select value={task.priority} onChange={set('priority')}>
            {['Low', 'Medium', 'High'].map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="btn">+ Add task</button>
        </div>
      </form>

      <div className="board">
        {COLUMNS.map((col) => (
          <div key={col} className="column">
            <h3>{col} <span className="count">{tasks.filter((t) => t.status === col).length}</span></h3>
            {tasks.filter((t) => t.status === col).map((t) => (
              <div key={t._id} className={`task ${isOverdue(t.dueDate, t.status) ? 'overdue' : ''}`}>
                <div className="between">
                  <b>{t.title}</b>
                  <span className={`tag ${t.priority.toLowerCase()}`}>{t.priority}</span>
                </div>
                {t.description && <p className="muted small">{t.description}</p>}
                <p className="small">👤 {t.assignee?.name || 'Unassigned'}</p>
                <p className="small">📅 {fmt(t.dueDate)} {isOverdue(t.dueDate, t.status) && <b className="error-text">· Overdue</b>}</p>
                <div className="row tight">
                  <select value={t.status} onChange={(e) => run(() => api(`/projects/${id}/tasks/${t._id}`, 'PUT', { status: e.target.value }))}>
                    {COLUMNS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <select value={t.assignee?._id || ''} onChange={(e) => run(() => api(`/projects/${id}/tasks/${t._id}`, 'PUT', { assignee: e.target.value }))}>
                    <option value="">Unassigned</option>
                    {team.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
                  </select>
                  <input type="date" value={toInput(t.dueDate)} onChange={(e) => run(() => api(`/projects/${id}/tasks/${t._id}`, 'PUT', { dueDate: e.target.value }))} />
                  <button className="btn ghost" onClick={() => run(() => api(`/projects/${id}/tasks/${t._id}`, 'DELETE'))}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
