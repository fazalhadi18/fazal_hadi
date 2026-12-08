import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/videoService';
import { errMsg } from '../services/api';
import { formatDate, getThumb } from '../services/mediaHelpers';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([dashboardService.stats(), dashboardService.activity()]).then(([s, a]) => { setStats(s); setActivity(a); }).catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!stats) return <div className="page-loading"><span className="spinner" /> Loading dashboard…</div>;

  const cards = [
    ['Total videos', stats.totalVideos],
    ['Published', stats.published],
    ['Drafts', stats.drafts],
    ['Categories', stats.totalCategories],
    ['Featured projects', stats.featuredProjects],
    ['Pending reviews', stats.pendingTestimonials ?? 0],
  ];
  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <div className="stat-grid">{cards.map(([l, n]) => <div className="stat" key={l}><strong>{n}</strong><span>{l}</span></div>)}</div>
      <div className="panel"><h2>Quick actions</h2><div className="row wrap">
        <Link className="btn btn-primary" to="/admin/videos/new">Add new video</Link>
        <Link className="btn btn-ghost" to="/admin/videos">Manage videos</Link>
        <Link className="btn btn-ghost" to="/admin/testimonials">
          Manage testimonials{stats.pendingTestimonials > 0 ? ` (${stats.pendingTestimonials} pending)` : ''}
        </Link>
        <Link className="btn btn-ghost" to="/admin/portfolio?tab=about">Edit About Me</Link>
        <Link className="btn btn-ghost" to="/admin/portfolio?tab=hero">Edit hero &amp; logo</Link>
      </div></div>
      <div className="two-col">
        <div className="panel"><h2>Recent uploads</h2>
          {stats.recentVideos.length === 0 ? <p className="muted">No videos yet.</p> : stats.recentVideos.map((v) => (
            <div className="cell-video list" key={v._id}><span className="mini">{getThumb(v) && <img src={getThumb(v)} alt="" />}</span><div><strong>{v.title}</strong><small className="muted block">{formatDate(v.createdAt)} · <span className={`pill ${v.status}`}>{v.status}</span></small></div></div>
          ))}
        </div>
        <div className="panel"><h2>Latest activity</h2>
          {activity.length === 0 ? <p className="muted">Nothing yet.</p> : <ul className="activity">{activity.map((a) => <li key={a.type + a.id}>{a.text}<small className="muted block">{formatDate(a.at)}</small></li>)}</ul>}
        </div>
      </div>
    </>
  );
}
