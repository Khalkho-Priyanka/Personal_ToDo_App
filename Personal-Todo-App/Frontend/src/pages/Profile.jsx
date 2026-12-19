import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    // userController.js's publicUser() currently returns the phone as "phome" (typo); accept both
    phone: user.phone ?? user.phome ?? '',
    bio: user.bio || '',
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState(null);
  const [pwMsg, setPwMsg] = useState(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const d = await api.updateProfile(form);
      setUser(d.user);
      setProfileMsg({ ok: true, text: 'Profile updated' });
    } catch (err) {
      setProfileMsg({ ok: false, text: err.message });
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm)
      return setPwMsg({ ok: false, text: 'New passwords do not match' });
    try {
      await api.changePassword({
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setPwMsg({ ok: true, text: 'Password changed' });
    } catch (err) {
      setPwMsg({ ok: false, text: err.message });
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setP = (k) => (e) => setPw({ ...pw, [k]: e.target.value });

  return (
    <main className="container narrow">
      <form className="card" onSubmit={saveProfile}>
        <h3>Profile details</h3>
        {profileMsg && <div className={profileMsg.ok ? 'alert ok' : 'alert'}>{profileMsg.text}</div>}
        <label>Name<input required value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
        <label>Bio<textarea rows={3} maxLength={300} value={form.bio} onChange={set('bio')} /></label>
        <div className="actions"><button className="btn btn-primary">Save profile</button></div>
      </form>

      <form className="card" onSubmit={savePassword}>
        <h3>Change password</h3>
        {pwMsg && <div className={pwMsg.ok ? 'alert ok' : 'alert'}>{pwMsg.text}</div>}
        <label>Current password<input type="password" required value={pw.currentPassword} onChange={setP('currentPassword')} /></label>
        <label>New password<input type="password" required minLength={6} value={pw.newPassword} onChange={setP('newPassword')} /></label>
        <label>Confirm new password<input type="password" required minLength={6} value={pw.confirm} onChange={setP('confirm')} /></label>
        <div className="actions"><button className="btn btn-primary">Change password</button></div>
      </form>
    </main>
  );
}
