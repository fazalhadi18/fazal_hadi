import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { authService } from '../services/authService';
import { errMsg } from '../services/api';
import usePortfolio from '../hooks/usePortfolio';

export default function Settings() {
  const { admin, logout } = useAuth();
  const { portfolio } = usePortfolio();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (f.next.length < 10) return toast.error('New password must be at least 10 characters.');
    if (f.next !== f.confirm) return toast.error('New passwords do not match.');
    setBusy(true);
    try { await authService.changePassword(f.current, f.next); toast.success('Password changed'); setF({ current: '', next: '', confirm: '' }); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <h1 className="page-title">Settings</h1>
      <div className="panel"><h2>Account</h2><p>{portfolio.name || admin.name} Â· <span className="muted">{admin.email}</span></p>
        <div className="row"><button className="btn btn-ghost" onClick={toggle}>Switch to {theme === 'dark' ? 'light' : 'dark'} mode</button><button className="btn btn-ghost" onClick={async () => { await logout(); nav('/admin/login'); }}>Log out</button></div>
      </div>
      <form className="panel form-grid" onSubmit={submit}>
        <h2 className="span2">Change password</h2>
        <label className="field span2"><span>Current password</span><input type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></label>
        <label className="field"><span>New password</span><input type="password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /></label>
        <label className="field"><span>Confirm new password</span><input type="password" autoComplete="new-password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} /></label>
        <div className="row end span2"><button className="btn btn-primary" disabled={busy}>{busy ? 'Savingâ€¦' : 'Update password'}</button></div>
      </form>
    </>
  );
}
