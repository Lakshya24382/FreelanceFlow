import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function Register() {
  const [role, setRole] = useState('freelancer');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/register', { ...form, role });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('name', res.data.name);
      localStorage.setItem('role', res.data.role || 'freelancer');
      navigate(role === 'client' ? '/client/dashboard' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const accent = role === 'client' ? '#00b894' : '#6c5ce7';

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.logo}>FreelanceFlow</h1>

        <div style={styles.toggle}>
          <button type="button" onClick={() => setRole('freelancer')}
            style={{ ...styles.toggleBtn, ...(role === 'freelancer' ? styles.toggleActive : {}) }}>
            🧑‍💻 Freelancer
          </button>
          <button type="button" onClick={() => setRole('client')}
            style={{ ...styles.toggleBtn, ...(role === 'client' ? { ...styles.toggleActive, background: '#00b894' } : {}) }}>
            🤝 Client
          </button>
        </div>

        <p style={styles.sub}>
          {role === 'client' ? 'Create a client account to track your freelancers' : 'Create your freelancer account'}
        </p>

        {error && <p style={styles.error}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <input style={styles.input} type="text" placeholder="Full Name"
            value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          <input style={styles.input} type="email" placeholder="Email"
            value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          <input style={styles.input} type="password" placeholder="Password"
            value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />

          <button style={{ ...styles.button, background: accent }} type="submit">
            Create {role === 'client' ? 'Client' : 'Freelancer'} Account
          </button>
        </form>

        <p style={styles.link}>Already have an account? <Link to="/login">Sign In</Link></p>
      </div>
    </div>
  );
}

const styles = {
  container:    { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f6fa' },
  card:         { background: '#fff', padding: '2.5rem', borderRadius: '12px', width: '100%', maxWidth: '420px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
  logo:         { fontSize: '1.8rem', fontWeight: '700', color: '#2d3436', marginBottom: '1.5rem' },
  toggle:       { display: 'flex', gap: '0.5rem', background: '#f5f6fa', padding: '0.35rem', borderRadius: '10px', marginBottom: '1.25rem' },
  toggleBtn:    { flex: 1, padding: '0.6rem', border: 'none', background: 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', color: '#636e72' },
  toggleActive: { background: '#6c5ce7', color: '#fff' },
  sub:          { color: '#636e72', marginBottom: '1.5rem', fontSize: '0.9rem' },
  error:        { background: '#fff0f0', color: '#d63031', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' },
  input:        { width: '100%', padding: '0.75rem 1rem', marginBottom: '1rem', border: '1px solid #dfe6e9', borderRadius: '8px', fontSize: '1rem' },
  button:       { width: '100%', padding: '0.85rem', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer' },
  link:         { marginTop: '1.25rem', textAlign: 'center', color: '#636e72', fontSize: '0.9rem' },
};
