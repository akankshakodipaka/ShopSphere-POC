import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';
import { emailRule, required, validate } from '../utils/validators';

const RULES = { email: [required('Email'), emailRule], password: [required('Password')] };

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // where to go after login: back to the page that asked for it, else by role
  const destination = u => {
    const from = state?.from?.pathname;
    const isAdmin = u.role !== 'CUSTOMER';
    if (from && (isAdmin || !from.startsWith('/admin'))) return from + (state.from.search || '');
    return isAdmin ? '/admin' : '/';
  };

  if (user) return <Navigate to={destination(user)} replace />;

  const set = name => e => setForm(f => ({ ...f, [name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    const found = validate(form, RULES);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const u = await login(form.email.trim(), form.password);
      toast.success(`Welcome, ${u.name}`);
      navigate(destination(u), { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form className="card narrow" onSubmit={submit} noValidate>
      <h1>Login</h1>
      <Field label="Email" type="email" autoComplete="username" value={form.email} onChange={set('email')} error={errors.email} />
      <Field label="Password" type="password" autoComplete="current-password" value={form.password} onChange={set('password')} error={errors.password} />
      <button type="submit" disabled={saving}>{saving ? 'Signing in...' : 'Login'}</button>
      <p className="muted">New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}
