import { useState, useEffect } from 'react';
import Login from './components/Login.jsx';
import SubmitForm from './components/SubmitForm.jsx';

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

  return (
    <div className="page">
      <header className="topbar">
        <h1>Nộp biên bản Tổng kiểm kê</h1>
        {session && (
          <div className="user-box">
            <span>{session.fullname}</span>
            <button onClick={handleLogout}>Đăng xuất</button>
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
