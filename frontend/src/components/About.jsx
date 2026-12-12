import { motion } from 'framer-motion';

export default function About({ portfolio: p }) {
  const aboutText = (p.about || '').replace(/\bFazal Hadi\b/g, p.name || 'Fazal Hadi');
  const aboutSecondary = p.aboutSecondary ?? 'I treat every edit as storytelling first and software second: find the emotion in the footage, build rhythm with cuts and sound, then polish with color and motion.';
  const initials = (p.name || 'Fazal Hadi').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  return (
    <section id="about" className="section">
      <div className="container about-grid">
        <motion.div className="about-photo" initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
          {p.profileImage ? <img src={p.profileImage} alt={`Portrait of ${p.name}`} loading="lazy" /> : <div className="photo-ph" aria-label="Profile picture placeholder"><span>{initials}</span></div>}
          <div className="about-stats">
            <div><strong>{p.yearsExperience}+</strong><span>years editing</span></div>
            <div><strong>{p.projectsCompleted}+</strong><span>projects delivered</span></div>
          </div>
        </motion.div>
        <div>
          <h2 className="section-title">About me</h2>
          <p className="lead">{aboutText}</p>
          {aboutSecondary && <p className="muted">{aboutSecondary}</p>}
          {p.achievements?.length > 0 && (
            <ul className="ticks">{p.achievements.map((a, i) => <li key={i}>{a}</li>)}</ul>
          )}
          <div className="about-actions">
            <a href="#contact" className="btn btn-primary">Let’s work together</a>
            {p.resumeUrl && <a href="#resume" className="btn btn-ghost">View resume</a>}
          </div>
        </div>
      </div>
    </section>
  );
}
