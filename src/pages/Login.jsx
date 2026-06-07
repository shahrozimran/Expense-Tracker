import { useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Lock, User, Wallet, AlertCircle } from 'lucide-react';

export default function Login() {
  const login = useAuthStore(s => s.login);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!usernameInput.trim() || !passwordInput) {
      setErrorMsg('Please enter both username and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    // Small delay to simulate verification feel
    setTimeout(() => {
      const ok = login(usernameInput, passwordInput);
      setLoading(false);
      if (!ok) {
        setErrorMsg('Invalid username or password.');
      }
    }, 600);
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        {/* Glow Effects */}
        <div style={{
          position: 'absolute',
          top: '-30%',
          left: '-30%',
          width: '80%',
          height: '80%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-30%',
          right: '-30%',
          width: '80%',
          height: '80%',
          background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28, position: 'relative' }}>
          <div className="sidebar-logo-icon" style={{ width: 44, height: 44, borderRadius: 12, marginBottom: 12 }}>
            <Wallet size={20} color="#fff" strokeWidth={2.5} />
          </div>
          <h2 className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800 }}>ExpenseTrack</h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>Enter credentials to access your dashboard</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'relative' }}>
          {errorMsg && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 14px',
              background: 'rgba(244,63,94,0.06)',
              border: '1px solid rgba(244,63,94,0.25)',
              borderRadius: 'var(--r-sm)',
              color: 'var(--rose)',
              fontSize: '0.8125rem',
            }}>
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="username">Username</label>
            <div style={{ position: 'relative' }}>
              <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="username"
                type="text"
                className="input"
                style={{ paddingLeft: 42 }}
                placeholder="Enter username"
                value={usernameInput}
                onChange={e => setUsernameInput(e.target.value)}
                autoComplete="username"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="password"
                type="password"
                className="input"
                style={{ paddingLeft: 42 }}
                placeholder="Enter password"
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '11px', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? 'Authenticating…' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
