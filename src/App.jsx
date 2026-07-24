import { useState, useEffect } from 'react';
import Login from './components/Login.jsx';
import SubmitForm from './components/SubmitForm.jsx';
import { LogoIcon, LogoutIcon } from './components/Icons.jsx';

const SESSION_KEY = 'tkk_session';

export default function App() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      try {
        setSession(JSON.parse(raw));
      } catch {
        localStorage.removeItem(SESSION_KEY);
      }
    }
  }, []);

  function handleLogin(sessionData) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    setSession(sessionData);
  }

  function handleLogout() {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  function handleAuthExpired() {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
  }

  const initials = session?.fullname
    ? session.fullname.trim().split(/\s+/).slice(-1)[0][0].toUpperCase()
    : '';

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <LogoIcon />
          </div>
          <div className="brand-text">
            <h1>Nộp biên bản TKK</h1>
            <span>Tổng kiểm kê cửa hàng</span>
          </div>
        </div>
        {session && (
          <div className="user-box">
            <div className="avatar">{initials}</div>
            <span className="fullname">{session.fullname}</span>
            <button
              className="icon-btn"
              onClick={handleLogout}
              title="Đăng xuất"
              aria-label="Đăng xuất"
            >
              <LogoutIcon />
            </button>
          </div>
        )}
      </header>

      <main>
        {session ? (
          <SubmitForm session={session} onAuthExpired={handleAuthExpired} />
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </main>
    </div>
  );
}
