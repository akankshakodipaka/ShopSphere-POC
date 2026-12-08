import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';
import * as userService from '../services/userService';
import { emailRule, matches, maxLen, minLen, phoneRule, required, validate } from '../utils/validators';

const RULES = {
  name: [required('Name'), maxLen('Name', 100)],
  email: [required('Email'), emailRule],
  phone: [phoneRule],
  password: [required('Password'), minLen('Password', 8)],
  confirm: [matches('password', 'Passwords')]
};

export default function Register() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = name => e => setForm(f => ({ ...f, [name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    const found = validate(form, RULES);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await userService.register({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() || null, password: form.password });
      toast.success('Account created. Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form className="card narrow" onSubmit={submit} noValidate>
      <h1>Create account</h1>
      <Field label="Full name" value={form.name} onChange={set('name')} error={errors.name} />
      <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} />
      <Field label="Phone (optional)" value={form.phone} onChange={set('phone')} error={errors.phone} />
      <Field label="Password (min 8 characters)" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
      <Field label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
      <button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Register'}</button>
      <p className="muted">Already registered? <Link to="/login">Login</Link></p>
    </form>
  );
}
