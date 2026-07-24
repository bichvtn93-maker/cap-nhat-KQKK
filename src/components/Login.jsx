import { useState } from 'react';
import { login } from '../api.js';
import { LogoIcon, UserIcon, LockIcon } from './Icons.jsx';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(username, password);
      onLogin({ token: res.token, username: res.username, fullname: res.fullname });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card login-card" onSubmit={handleSubmit}>
      <div className="card-header">
        <div className="logo-mark">
          <LogoIcon />
        </div>
        <h2>Đăng nhập</h2>
        <p>Nộp biên bản Tổng kiểm kê cửa hàng</p>
      </div>

      <label>
        <span className="field-label">
          <span className="field-icon purple">
            <UserIcon />
          </span>
          Tài khoản
        </span>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />
      </label>

      <label>
        <span className="field-label">
          <span className="field-icon purple">
            <LockIcon />
          </span>
          Mật khẩu
        </span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </label>

      {error && <div className="error">{error}</div>}

      <button type="submit" disabled={loading}>
        {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>
    </form>
  );
}
