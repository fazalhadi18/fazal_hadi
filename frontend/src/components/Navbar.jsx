import { useState } from 'react';
import { FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import useScrollSpy from '../hooks/useScrollSpy';

const links = [['home', 'Home'], ['about', 'About'], ['services', 'Services'], ['portfolio', 'Portfolio'], ['skills', 'Skills'], ['contact', 'Contact']];
const ids = links.map(([id]) => id);

export default function Navbar({ portfolio = {} }) {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const active = useScrollSpy(ids);
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="#home" className="logo" aria-label={`${portfolio.name || 'Fazal Hadi'} home`}>
          <img src={(theme === 'dark' ? portfolio.darkLogo : portfolio.lightLogo) || `/logo-${theme}.svg`} alt={`${portfolio.name || 'Fazal Hadi'} - ${portfolio.title || 'Video Editor & Motion Designer'}`} />
        </a>
        <nav className={`nav-links ${open ? 'open' : ''}`} aria-label="Primary">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
          <button className="icon-btn nav-burger" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}
