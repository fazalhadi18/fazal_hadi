import { motion } from 'framer-motion';
import { serviceIcons } from './iconMap';
import { FiFilm } from 'react-icons/fi';

export default function Services({ services }) {
  return (
    <section id="services" className="section alt">
      <div className="container">
        <h2 className="section-title">Services</h2>
        <p className="section-sub">From a 15-second reel to a full commercial — here’s what I can take off your plate.</p>
        <div className="grid-services">
          {services.map((s, i) => {
            const Icon = serviceIcons[s.icon] || FiFilm;
            return (
              <motion.article key={s._id || i} className="service-card" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ delay: (i % 5) * 0.05 }} whileHover={{ y: -6 }}>
                <span className="service-icon"><Icon /></span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
