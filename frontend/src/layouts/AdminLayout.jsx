import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiBarChart2, FiBriefcase, FiFilm, FiGrid, FiLink, FiLogOut, FiMenu, FiMessageSquare, FiMoon, FiPlusSquare, FiSettings, FiSun, FiTag, FiUser, FiLayers } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import usePortfolio from '../hooks/usePortfolio';

const nav = [
  ['/admin/dashboard', 'Dashboard', FiBarChart2],
  ['/admin/videos', 'Manage Videos', FiFilm],
  ['/admin/videos/new', 'Add New Video', FiPlusSquare],
  ['/admin/categories', 'Categories', FiTag],
  ['/admin/portfolio?tab=about', 'About Me', FiUser],
  ['/admin/portfolio?tab=hero', 'Hero & Branding', FiBriefcase],
  ['/admin/portfolio?tab=services', 'Services', FiGrid],
  ['/admin/portfolio?tab=skills', 'Skills', FiLayers],
  ['/admin/portfolio?tab=experience', 'Experience', FiBriefcase],
  ['/admin/testimonials', 'Testimonials', FiMessageSquare],
  ['/admin/portfolio?tab=social', 'Social Links', FiLink],
  ['/admin/settings', 'Settings', FiSettings],
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { admin, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { portfolio } = usePortfolio();
  const go = useNavigate();
  const loc = useLocation();
  const here = loc.pathname + loc.search;
  const on = (to) => {
    if (to.includes('?')) return here === to;
    if (to === '/admin/videos') return loc.pathname.startsWith('/admin/videos') && loc.pathname !== '/admin/videos/new';
    return loc.pathname === to && !(to === '/admin/portfolio');
  };

  return (
    <div className="adm">
      <aside className={`adm-side ${open ? 'open' : ''}`}>
        <div className="adm-brand"><img className="brand-logo" src={(theme === 'dark' ? portfolio.darkLogo : portfolio.lightLogo) || `/logo-${theme}.svg`} alt={portfolio.name} /><strong>Admin</strong></div>
        <nav>
          {nav.map(([to, label, Icon]) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className={on(to) ? 'on' : ''}><Icon /> {label}</Link>
          ))}
        </nav>
        <button className="adm-logout" onClick={async () => { await logout(); go('/admin/login'); }}><FiLogOut /> Logout</button>
      </aside>
      {open && <div className="adm-scrim" onClick={() => setOpen(false)} />}
      <div className="adm-main">
        <header className="adm-top">
          <button className="icon-btn adm-menu" onClick={() => setOpen(true)} aria-label="Open menu"><FiMenu /></button>
          <a href="/" target="_blank" rel="noopener noreferrer" className="muted">View website</a>
          <span className="spacer" />
          <button className="icon-btn" onClick={toggle} aria-label="Toggle theme">{theme === 'dark' ? <FiSun /> : <FiMoon />}</button>
          <span className="adm-user">{portfolio.name || admin?.name}</span>
        </header>
        <div className="adm-content"><Outlet /></div>
      </div>
    </div>
  );
}
