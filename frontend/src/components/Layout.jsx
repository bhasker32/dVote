import { Outlet, Link, useLocation } from "react-router-dom";
import { Moon, Sun, Vote, ShieldCheck, Code, Globe } from "lucide-react";
import { useAppContext } from "../context/AppContext";

export default function Layout() {
  const { theme, toggleTheme, isAdmin } = useAppContext();
  const location = useLocation();

  return (
    <div className="app-wrapper">
      <nav className="navbar">
        <Link to="/" className="nav-brand">
          <Vote className="brand-icon" size={28} />
          dVote
        </Link>
        
        <div className="nav-links">
          <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
            <Globe size={18} /> <span>Home</span>
          </Link>
          <Link to="/elections" className={`nav-item ${location.pathname === '/elections' ? 'active' : ''}`}>
            <Vote size={18} /> <span>Elections</span>
          </Link>
        </div>

        <div className="nav-actions">
          <Link to="/admin" className="admin-badge">
            <ShieldCheck size={16} /> <span>Admin</span>
          </Link>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle Theme">
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Vote size={20} color="var(--accent-primary)" />
          <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>dVote Platform</span>
        </div>
        <p>Built with React, Vite & ethers.js. Secure, transparent voting.</p>
        <div style={{ marginTop: '1rem' }}>
          <a href="https://github.com" target="_blank" rel="noreferrer" style={{ color: 'var(--text-muted)' }}>
            <Code size={24} />
          </a>
        </div>
      </footer>
    </div>
  );
}
