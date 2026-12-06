import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from 'react-icons/fa';

export default function Footer({ portfolio: p }) {
  const s = p.socialLinks || {};
  const socials = [[FaInstagram, 'Instagram', s.instagram], [FaFacebookF, 'Facebook', s.facebook], [FaYoutube, 'YouTube', s.youtube], [FaLinkedinIn, 'LinkedIn', s.linkedin]].filter(([, , u]) => u);
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div><strong className="foot-name">{p.name || 'Fazal Hadi'}</strong><p className="muted">{p.title || 'Professional Video Editor & Motion Designer'}</p></div>
        <nav aria-label="Quick links" className="foot-links">
          {['about', 'services', 'portfolio', 'skills', 'contact'].map((id) => <a key={id} href={`#${id}`}>{id[0].toUpperCase() + id.slice(1)}</a>)}
        </nav>
        <div className="foot-social">{socials.map(([Icon, name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon /></a>)}</div>
      </div>
      <div className="container copy">© {new Date().getFullYear()} {p.name || 'Fazal Hadi'}. All rights reserved.</div>
    </footer>
  );
}
