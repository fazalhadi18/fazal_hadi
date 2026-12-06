export default function Experience({ experience }) {
  if (!experience.length) return null;
  return (
    <section id="experience" className="section">
      <div className="container narrow">
        <h2 className="section-title">Experience</h2>
        <ol className="tline">
          {experience.map((e, i) => (
            <li key={e._id || i}>
              <span className="tl-dot" />
              <div className="tl-when">{e.duration}</div>
              <h3>{e.role} <span className="muted">· {e.company}</span></h3>
              <p>{e.description}</p>
              {e.achievements?.filter(Boolean).length > 0 && <ul className="ticks">{e.achievements.filter(Boolean).map((a, j) => <li key={j}>{a}</li>)}</ul>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
