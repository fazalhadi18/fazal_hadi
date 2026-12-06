import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiEye, FiEyeOff, FiPlay, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import { categoryService, videoService } from '../services/videoService';
import { errMsg } from '../services/api';
import { formatDate, getThumb } from '../services/mediaHelpers';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import VideoModal from '../components/VideoModal';

export default function ManageVideos() {
  const [rows, setRows] = useState([]);
  const [cats, setCats] = useState([]);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pg, setPg] = useState({ pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const toast = useToast();

  useEffect(() => { categoryService.list({ all: true }).then(setCats).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(() => { setSearch(q.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const r = await videoService.list({ all: true, page, limit: 10, category, status: status || undefined, search: search || undefined });
      setRows(r.data); setPg(r.pagination);
    } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  }, [page, category, status, search]);
  useEffect(() => { load(); }, [load]);

  const nameOf = (s) => cats.find((c) => c.slug === s)?.name || s;

  const toggle = async (v) => {
    const next = v.status === 'published' ? 'draft' : 'published';
    try { await videoService.setStatus(v._id, next); toast.success(next === 'published' ? 'Published' : 'Unpublished'); load(); } catch (e) { toast.error(errMsg(e)); }
  };
  const confirmDelete = async () => {
    setBusy(true);
    try { await videoService.remove(del._id); toast.success('Video deleted'); setDel(null); load(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <div className="row between"><h1 className="page-title">Manage videos</h1><Link to="/admin/videos/new" className="btn btn-primary"><FiPlus /> Add video</Link></div>
      <div className="panel toolbar">
        <label className="search"><FiSearch /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search videos" aria-label="Search videos" /></label>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Category"><option value="all">All categories</option>{cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status"><option value="">Any status</option><option value="published">Published</option><option value="draft">Draft</option></select>
      </div>
      {error && <div className="alert">{error} <button className="btn btn-link" onClick={load}>Retry</button></div>}
      <div className="panel table-wrap">
        {loading ? <div className="page-loading"><span className="spinner" /> Loading…</div> : rows.length === 0 ? (
          <div className="empty"><h3>No videos found</h3><p>{search || category !== 'all' || status ? 'Try changing your filters.' : 'Add your first project to show it on the website.'}</p>{!search && <Link to="/admin/videos/new" className="btn btn-primary">Add video</Link>}</div>
        ) : (
          <table>
            <thead><tr><th>Video</th><th>Category</th><th>Status</th><th>Date</th><th className="r">Actions</th></tr></thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v._id}>
                  <td><div className="cell-video"><span className="mini">{getThumb(v) ? <img src={getThumb(v)} alt="" /> : null}</span><div><strong>{v.title}</strong>{v.featured && <em className="badge">Featured</em>}</div></div></td>
                  <td>{nameOf(v.category)}</td>
                  <td><span className={`pill ${v.status}`}>{v.status}</span></td>
                  <td>{formatDate(v.projectDate)}</td>
                  <td className="r actions">
                    <button className="icon-btn" title="Preview" aria-label="Preview" onClick={() => setPreview(v)}><FiPlay /></button>
                    <Link className="icon-btn" title="Edit" aria-label="Edit" to={`/admin/videos/${v._id}/edit`}><FiEdit2 /></Link>
                    <button className="icon-btn" title={v.status === 'published' ? 'Unpublish' : 'Publish'} aria-label={v.status === 'published' ? 'Unpublish' : 'Publish'} onClick={() => toggle(v)}>{v.status === 'published' ? <FiEyeOff /> : <FiEye />}</button>
                    <button className="icon-btn danger" title="Delete" aria-label="Delete" onClick={() => setDel(v)}><FiTrash2 /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {pg.pages > 1 && (
        <div className="pager"><button className="btn btn-ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {pg.pages} · {pg.total} videos</span><button className="btn btn-ghost sm" disabled={page >= pg.pages} onClick={() => setPage(page + 1)}>Next</button></div>
      )}
      <ConfirmDialog open={!!del} title="Delete this video?" message={`“${del?.title}” and its uploaded files will be permanently removed from the website and Cloudinary.`} busy={busy} onConfirm={confirmDelete} onCancel={() => setDel(null)} />
      <VideoModal video={preview} onClose={() => setPreview(null)} />
    </>
  );
}
