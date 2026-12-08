import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaStar } from 'react-icons/fa';
import { FiCheck, FiEdit2, FiPlus, FiTrash2, FiX } from 'react-icons/fi';
import { testimonialService } from '../services/videoService';
import { errMsg } from '../services/api';
import { formatDate } from '../services/mediaHelpers';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import ImageUploader from '../components/ImageUploader';

const STATUSES = ['pending', 'approved', 'rejected'];
const SECTION_LABELS = {
  pending: ['Pending Testimonials', 'New client reviews waiting for your approval before appearing on the website.'],
  approved: ['Approved Testimonials', 'Visible to visitors on the public portfolio.'],
  rejected: ['Rejected Testimonials', 'Hidden from the public portfolio.'],
};

const blank = { clientName: '', clientImage: '', clientImagePublicId: '', feedback: '', project: '', rating: 5, status: 'approved' };

export default function ManageTestimonials() {
  const [params, setParams] = useSearchParams();
  const initialFilter = ['all', ...STATUSES].includes(params.get('status')) ? params.get('status') : 'all';
  const [filter, setFilter] = useState(initialFilter);
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [del, setDel] = useState(null);
  const toast = useToast();

  const load = () =>
    testimonialService
      .list({ all: true })
      .then(setItems)
      .catch((e) => {
        toast.error(errMsg(e));
        setItems([]);
      });

  useEffect(() => {
    load();
  }, []); // eslint-disable-line

  useEffect(() => {
    const q = params.get('status');
    if (q && ['all', ...STATUSES].includes(q)) setFilter(q);
  }, [params]);

  const changeTab = (next) => {
    setFilter(next);
    if (next === 'all') setParams({});
    else setParams({ status: next });
  };

  const open = (t) => {
    setErrors({});
    setEditId(t?._id || null);
    setForm(t ? { ...blank, ...t, rating: t.rating ?? 5, status: t.status || 'approved' } : blank);
  };

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.clientName.trim()) er.clientName = 'Enter the client’s name';
    if (!form.feedback.trim()) er.feedback = 'Enter the feedback';
    setErrors(er);
    if (Object.keys(er).length) return;
    setSaving(true);
    try {
      editId ? await testimonialService.update(editId, form) : await testimonialService.create(form);
      toast.success('Testimonial saved');
      setForm(null);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (t, nextStatus) => {
    setBusyId(t._id);
    try {
      await testimonialService.setStatus(t._id, nextStatus);
      setItems((prev) => prev.map((x) => (x._id === t._id ? { ...x, status: nextStatus } : x)));
      toast.success(`Testimonial ${nextStatus}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    try {
      await testimonialService.remove(del._id);
      toast.success('Testimonial deleted');
    } catch (err) {
      toast.error(errMsg(err));
    }
    setDel(null);
    load();
  };

  const grouped = {
    pending: (items || []).filter((t) => t.status === 'pending'),
    approved: (items || []).filter((t) => (t.status || 'approved') === 'approved'),
    rejected: (items || []).filter((t) => t.status === 'rejected'),
  };

  const visibleSections = filter === 'all' ? STATUSES : [filter];

  return (
    <>
      <div className="row between wrap">
        <h1 className="page-title">Testimonials</h1>
        <button className="btn btn-primary" onClick={() => open(null)}><FiPlus /> Add testimonial</button>
      </div>

      {form && (
        <form className="panel form-grid" onSubmit={save} noValidate>
          <label className="field">
            <span>Client name</span>
            <input value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
            {errors.clientName && <small className="err">{errors.clientName}</small>}
          </label>
          <label className="field">
            <span>Project</span>
            <input value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} />
          </label>
          <label className="field">
            <span>Star rating</span>
            <select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'Star' : 'Stars'}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </label>
          <div className="span2">
            <ImageUploader round label="Client photo" url={form.clientImage} onChange={({ url, publicId }) => setForm({ ...form, clientImage: url, clientImagePublicId: publicId })} />
          </div>
          <label className="field span2">
            <span>Feedback</span>
            <textarea rows="4" maxLength={1000} value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} />
            {errors.feedback && <small className="err">{errors.feedback}</small>}
          </label>
          <div className="row end span2">
            <button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save testimonial'}</button>
          </div>
        </form>
      )}

      <div className="tabs" role="tablist" aria-label="Testimonial status sections">
        <button role="tab" aria-selected={filter === 'all'} className={filter === 'all' ? 'on' : ''} onClick={() => changeTab('all')}>
          All ({items ? items.length : 0})
        </button>
        {STATUSES.map((s) => (
          <button key={s} role="tab" aria-selected={filter === s} className={filter === s ? 'on' : ''} onClick={() => changeTab(s)}>
            {s[0].toUpperCase() + s.slice(1)} ({grouped[s].length})
          </button>
        ))}
      </div>

      {!items ? (
        <div className="panel">
          <div className="page-loading"><span className="spinner" /> Loading…</div>
        </div>
      ) : (
        <div className="stack">
          {visibleSections.map((statusKey) => {
            const list = grouped[statusKey];
            const [title, subtitle] = SECTION_LABELS[statusKey];
            return (
              <section className="panel" key={statusKey}>
                <div className="row between wrap" style={{ marginBottom: '0.6rem' }}>
                  <div>
                    <h2 style={{ marginBottom: '0.2rem' }}>{title} ({list.length})</h2>
                    <small className="muted">{subtitle}</small>
                  </div>
                </div>
                {list.length === 0 ? (
                  <p className="muted" style={{ paddingTop: '0.5rem' }}>No {statusKey} testimonials.</p>
                ) : (
                  list.map((t) => {
                    const currentStatus = t.status || 'approved';
                    const isBusy = busyId === t._id;
                    return (
                      <div className="testi-item item" key={t._id}>
                        <div className="testi-main">
                          {t.clientImage ? (
                            <img className="testi-avatar" src={t.clientImage} alt={t.clientName} />
                          ) : (
                            <span className="testi-avatar ph">{t.clientName?.[0] || '?'}</span>
                          )}
                          <div className="grow">
                            <div className="row wrap" style={{ gap: '0.5rem' }}>
                              <strong>{t.clientName}</strong>
                              {t.project && <span className="muted">· {t.project}</span>}
                              <span className="testi-stars" aria-label={`${t.rating ?? 5} out of 5 stars`}>
                                <FaStar aria-hidden="true" /> {t.rating ?? 5}/5
                              </span>
                              <span className={`pill ${currentStatus}`}>{currentStatus}</span>
                            </div>
                            <p className="muted clamp" style={{ marginTop: '0.35rem' }}>{t.feedback}</p>
                            <small className="muted">{formatDate(t.createdAt)}</small>
                          </div>
                        </div>
                        <div className="actions wrap">
                          {currentStatus !== 'approved' && (
                            <button type="button" className="btn btn-approve sm" disabled={isBusy} onClick={() => updateStatus(t, 'approved')}>
                              <FiCheck aria-hidden="true" /> Approve
                            </button>
                          )}
                          {currentStatus !== 'rejected' && (
                            <button type="button" className="btn btn-reject sm" disabled={isBusy} onClick={() => updateStatus(t, 'rejected')}>
                              <FiX aria-hidden="true" /> Reject
                            </button>
                          )}
                          <button type="button" className="icon-btn" aria-label="Edit" onClick={() => open(t)}><FiEdit2 /></button>
                          <button type="button" className="icon-btn danger" aria-label="Delete" onClick={() => setDel(t)}><FiTrash2 /></button>
                        </div>
                      </div>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      )}

      <ConfirmDialog open={!!del} title="Delete testimonial?" message={`Remove the testimonial from ${del?.clientName}?`} onConfirm={remove} onCancel={() => setDel(null)} />
    </>
  );
}
