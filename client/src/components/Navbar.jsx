import { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

const systemDark = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches;

export default function Navbar() {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('mp_theme'); } catch { return null; } });

  useEffect(() => {
    const root = document.documentElement;
    if (theme) root.dataset.theme = theme; else delete root.dataset.theme;
  }, [theme]);

  const dark = theme ? theme === 'dark' : systemDark();
  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem('mp_theme', next); } catch { /* storage unavailable */ }
  };

  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link to="/" className="brand" aria-label="Arogya Disha AI home">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect width="32" height="32" rx="8" className="logo-bg" /><path d="M3 18h7l3-9 5 15 3-8h8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>Arogya Disha AI</span>
        </Link>
        <nav className="links" aria-label="Main">
          <NavLink to="/" end>Check symptoms</NavLink>
          <NavLink to="/conditions">Conditions</NavLink>
        </nav>
        <button className="icon-btn" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
          {dark ? (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
          )}
        </button>
      </div>
    </header>
  );
}
