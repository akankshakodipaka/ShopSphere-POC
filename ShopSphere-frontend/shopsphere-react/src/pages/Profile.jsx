import { useState } from 'react';
import Field from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';
import * as userService from '../services/userService';
import { matches, maxLen, minLen, phoneRule, required, validate } from '../utils/validators';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwSaving, setPwSaving] = useState(false);

  const saveProfile = async e => {
    e.preventDefault();
    const found = validate(form, { name: [required('Name'), maxLen('Name', 100)], phone: [phoneRule] });
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      const updated = await userService.updateProfile(user.id, { name: form.name.trim(), phone: form.phone.trim() || null });
      updateUser(updated);
      toast.success('Profile updated');
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setSaving(false); }
  };

  const savePassword = async e => {
    e.preventDefault();
    const found = validate(pw, {
      currentPassword: [required('Current password')],
      newPassword: [required('New password'), minLen('New password', 8)],
      confirm: [matches('newPassword', 'Passwords')]
    });
    setPwErrors(found);
    if (Object.keys(found).length) return;
    setPwSaving(true);
    try {
      await userService.changePassword(user.id, { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      toast.success('Password changed');
    } catch (err) { toast.error(errorMessage(err)); }
    finally { setPwSaving(false); }
  };

  return (
    <>
      <h1>My profile</h1>
      <div className="two-col">
        <form className="card" onSubmit={saveProfile} noValidate>
          <h3>Details</h3>
          <Field label="Email" value={user.email} disabled readOnly />
          <Field label="Role" value={user.role} disabled readOnly />
          <Field label="Full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} error={errors.name} />
          <Field label="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} error={errors.phone} />
          <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
        </form>
        <form className="card" onSubmit={savePassword} noValidate>
          <h3>Change password</h3>
          <Field label="Current password" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={e => setPw(p => ({ ...p, currentPassword: e.target.value }))} error={pwErrors.currentPassword} />
          <Field label="New password (min 8 characters)" type="password" autoComplete="new-password" value={pw.newPassword} onChange={e => setPw(p => ({ ...p, newPassword: e.target.value }))} error={pwErrors.newPassword} />
          <Field label="Confirm new password" type="password" autoComplete="new-password" value={pw.confirm} onChange={e => setPw(p => ({ ...p, confirm: e.target.value }))} error={pwErrors.confirm} />
          <button type="submit" disabled={pwSaving}>{pwSaving ? 'Saving...' : 'Change password'}</button>
        </form>
      </div>
    </>
  );
}
