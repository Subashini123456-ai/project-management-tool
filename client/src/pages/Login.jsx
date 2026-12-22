import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onAuth }) {
  const [register, setRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      onAuth(await api(register ? '/auth/register' : '/auth/login', 'POST', form));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card auth" onSubmit={submit}>
      <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
      {error && <p className="error">{error}</p>}
      {register && <input placeholder="Full name" value={form.name} onChange={set('name')} required />}
      <input type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
      <input type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={set('password')} required />
      <button className="btn">{register ? 'Sign up' : 'Log in'}</button>
      <p className="muted center">
        {register ? 'Already have an account?' : 'New here?'}{' '}
        <a href="#" onClick={(e) => { e.preventDefault(); setRegister(!register); setError(''); }}>
          {register ? 'Log in' : 'Create an account'}
        </a>
      </p>
    </form>
  );
}
