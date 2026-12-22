import { useState } from 'react';
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Project from './pages/Project.jsx';

export default function App() {
  const nav = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));

  const onAuth = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    nav('/');
  };
  const logout = () => {
    localStorage.clear();
    setUser(null);
    nav('/login');
  };

  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">✔ TaskFlow</Link>
        {user && (
          <div className="nav-right">
            <span>Hi, {user.name}</span>
            <button className="btn ghost" onClick={logout}>Logout</button>
          </div>
        )}
      </header>
      <main className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login onAuth={onAuth} />} />
          <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/projects/:id" element={user ? <Project user={user} /> : <Navigate to="/login" />} />
        </Routes>
      </main>
    </>
  );
}
