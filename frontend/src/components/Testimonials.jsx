import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { testimonialService } from '../services/videoService';

const samples = [
  { _id: 's1', clientName: 'Sample Client', feedback: 'This is sample feedback. Add real client testimonials from Admin → Testimonials and they will replace this.', project: 'Sample project', sample: true },
  { _id: 's2', clientName: 'Another Sample Client', feedback: 'Another sample testimonial, shown only until genuine feedback is added.', project: 'Sample project', sample: true },
];

export default function Testimonials() {
  const [items, setItems] = useState(samples);
  const [i, setI] = useState(0);
  useEffect(() => { testimonialService.list().then((d) => d.length && setItems(d)).catch(() => {}); }, []);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 8000);
    return () => clearInterval(t);
  }, [items, i]);
  const t = items[i % items.length];
  const go = (d) => setI((n) => (n + d + items.length) % items.length);

  return (
    <section id="testimonials" className="section alt">
      <div className="container narrow center">
        <h2 className="section-title">What clients say</h2>
        <AnimatePresence mode="wait">
          <motion.figure key={t._id} className="quote" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
            <blockquote>“{t.feedback}”</blockquote>
            <figcaption>
              {t.clientImage ? <img src={t.clientImage} alt="" /> : <span className="avatar">{t.clientName[0]}</span>}
              <div><strong>{t.clientName}</strong>{t.project && <span>{t.project}</span>}</div>
              {t.sample && <em className="badge">Sample</em>}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        {items.length > 1 && (
          <div className="slider-ctrl">
            <button className="icon-btn" onClick={() => go(-1)} aria-label="Previous testimonial"><FiChevronLeft /></button>
            <span>{(i % items.length) + 1} / {items.length}</span>
            <button className="icon-btn" onClick={() => go(1)} aria-label="Next testimonial"><FiChevronRight /></button>
          </div>
        )}
      </div>
    </section>
  );
}
