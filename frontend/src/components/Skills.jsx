import { motion } from 'framer-motion';
import { skillIcons } from './iconMap';
import { FiScissors } from 'react-icons/fi';

export default function Skills({ skills }) {
  return (
    <section id="skills" className="section alt">
      <div className="container">
        <h2 className="section-title">Editing software & skills</h2>
        <p className="section-sub">The tools I use every day.</p>
        <div className="grid-skills">
          {skills.map((s, i) => {
            const Icon = skillIcons[s.icon] || FiScissors;
            return (
              <motion.div key={s._id || i} className="skill-card" whileHover={{ y: -5 }} initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
                <Icon className="skill-icon" />
                <h3>{s.name}</h3>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
