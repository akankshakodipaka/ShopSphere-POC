import { useCallback, useEffect, useState } from 'react';
import Field from '../../components/Field';
import PageState from '../../components/PageState';
import { ActiveBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errorMessage } from '../../services/api';
import * as us from '../../services/userService';
import { dateTime } from '../../utils/format';
import { emailRule, maxLen, minLen, required, validate } from '../../utils/validators';

const RULES = { name: [required('Name'), maxLen('Name', 100)], email: [required('Email'), emailRule], password: [required('Password'), minLen('Password', 8)] };

// SUPER_ADMIN only: list users, create admins, activate / deactivate accounts
export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});

  const load = useCallback(async () => {
    try { setUsers(await us.listUsers(role || undefined)); setError(''); }
    catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }, [role]);
  useEffect(() => { load(); }, [load]);

  const create = async e => {
    e.preventDefault();
    const found = validate(form, RULES); setErrors(found);
    if (Object.keys(found).length) return;
    try {
      await us.createAdmin({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() || null, password: form.password });
      toast.success('Admin created');
      setForm({ name: '', email: '', phone: '', password: '' });
      await load();
    } catch (err) { toast.error(errorMessage(err)); }
  };

  const toggle = async u => {
    try { await us.setUserActive(u.id, !u.active); toast.success(u.active ? 'User deactivated' : 'User activated'); await load(); }
    catch (err) { toast.error(errorMessage(err)); }
  };

  const set = name => e => setForm(f => ({ ...f, [name]: e.target.value }));

  return (
    <>
      <h1>Users</h1>
      <form className="card" onSubmit={create} noValidate>
        <h3>Create an admin</h3>
        <div className="form-grid">
          <Field label="Name" value={form.name} onChange={set('name')} error={errors.name} />
          <Field label="Email" type="email" value={form.email} onChange={set('email')} error={errors.email} />
          <Field label="Phone" value={form.phone} onChange={set('phone')} />
          <Field label="Password (min 8)" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
        </div>
        <button type="submit">Create admin</button>
      </form>

      <div className="row between">
        <h3>All users</h3>
        <label className="inline">Role{' '}
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option value="">All</option><option>CUSTOMER</option><option>ADMIN</option><option>SUPER_ADMIN</option>
          </select>
        </label>
      </div>
      <PageState loading={loading} error={error}>
        <div className="card table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th /></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{dateTime(u.createdAt)}</td>
                  <td><ActiveBadge active={u.active} /></td>
                  <td>{u.id !== me.id && (
                    <button className={'small ' + (u.active ? 'danger' : '')} onClick={() => toggle(u)}>{u.active ? 'Deactivate' : 'Activate'}</button>
                  )}</td>
                </tr>
              ))}
              {users.length === 0 && <tr><td colSpan="7" className="muted">No users.</td></tr>}
            </tbody>
          </table>
        </div>
      </PageState>
    </>
  );
}
