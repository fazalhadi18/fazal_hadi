import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiArrowUpRight, FiDownload } from 'react-icons/fi';
import { getResumeDownloadUrl } from '../services/mediaHelpers';
import { googleDriveEmbedUrl } from '../services/mediaHelpers';

const tracks = [
  { name: 'V2', clips: [[4, 14, 'a'], [22, 18, 'b'], [48, 10, 'a'], [66, 24, 'c']] },
  { name: 'V1', clips: [[0, 20, 'b'], [20, 26, 'a'], [46, 22, 'c'], [68, 32, 'b']] },
  { name: 'A1', clips: [[0, 38, 'w'], [40, 28, 'w'], [70, 30, 'w']] },
  { name: 'A2', clips: [[8, 52, 'w'], [62, 38, 'w']] },
];

const pad = (n) => String(n).padStart(2, '0');

function Timeline() {
  const head = useRef(null);
  const code = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const loop = 16000;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) % loop;
      if (head.current) head.current.style.left = `${(t / loop) * 100}%`;
      const seconds = Math.floor(t / 1000);
      const frames = Math.floor(((t % 1000) / 1000) * 24);
      if (code.current) code.current.textContent = `00:00:${pad(seconds)}:${pad(frames)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="timeline" aria-hidden="true">
      <div className="tl-ruler">{Array.from({ length: 17 }, (_, i) => <i key={i} />)}</div>
      {tracks.map((track) => (
        <div className="tl-track" key={track.name}>
          <b>{track.name}</b>
          <div className="tl-lane">
            {track.clips.map(([left, width, color], i) => <span key={i} className={`clip clip-${color}`} style={{ left: `${left}%`, width: `${width}%` }} />)}
          </div>
        </div>
      ))}
      <div className="tl-playhead" ref={head}><em ref={code}>00:00:00:00</em></div>
    </div>
  );
}
export default function Hero({ portfolio = {} }) {
  const specialties = portfolio.heroSpecialties?.length ? portfolio.heroSpecialties : ['Video editing', 'Motion design', 'Color grading'];
  return (
    <section id="home" className="hero">
      <div className="hero-glow" />
      <div className="container hero-layout">
        <div className="hero-copy">
          <motion.p className="hero-role" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="hero-role-dot" /> {portfolio.name || 'Fazal Hadi'} <span className="hero-role-divider">/</span> {portfolio.title || 'Video Editor & Motion Designer'}
          </motion.p>
          <motion.h1 className="hero-title" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
            <span className="hero-title-line hero-title-main">{portfolio.heroHeadline || 'Turning raw footage into'}</span>
            <span className="hero-title-line hero-title-highlight">{portfolio.heroHighlight || 'stories that move.'}</span>
          </motion.h1>
          <motion.p className="hero-desc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }}>
            {portfolio.heroDescription || 'Thoughtful editing, cinematic color, and motion design that make every frame count.'}
          </motion.p>
          <motion.div className="hero-cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.45 }}>
            <a href="#portfolio" className="btn btn-primary">{portfolio.heroPrimaryCta || 'Explore my work'} <FiArrowUpRight aria-hidden="true" /></a>
            <a href="#contact" className="btn btn-ghost">{portfolio.heroSecondaryCta || "Let's work together"}</a>
            {portfolio.resumeUrl && <a href={getResumeDownloadUrl(portfolio.resumeUrl)} className="btn btn-ghost" download aria-label={`Download ${portfolio.name || 'the'} resume`}><FiDownload aria-hidden="true" /> Download resume</a>}
          </motion.div>
          <div className="hero-specialties" aria-label="Specialties">
            {specialties.map((item, index) => <span className="specialty-item" key={`${item}-${index}`}>{index > 0 && <i />}{item}</span>)}
          </div>
        </div>

        <motion.div className="hero-showcase" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} aria-label="Video editing timeline illustration">
          <div className="showcase-frame">
            {portfolio.heroShowcaseVideo && (googleDriveEmbedUrl(portfolio.heroShowcaseVideo)
              ? <iframe className="showcase-video" src={googleDriveEmbedUrl(portfolio.heroShowcaseVideo)} title="Hero showcase video" style={{ border: 0 }} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
              : <video className="showcase-video" src={portfolio.heroShowcaseVideo} autoPlay muted loop playsInline />)}
          </div>
          <div className="showcase-bottomline"><span>SEQUENCE 01</span><span>00:00:16:24</span></div>
          <Timeline />
        </motion.div>
      </div>
    </section>
  );
}
