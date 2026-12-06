import { useEffect, useState } from 'react';
import { FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';
import { testimonialService } from '../services/videoService';
import { errMsg } from '../services/api';
import { formatDate } from '../services/mediaHelpers';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import ImageUploader from '../components/ImageUploader';

const blank = { clientName: '', clientImage: '', clientImagePublicId: '', feedback: '', project: '' };

export default function ManageTestimonials() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState(null); // null = closed
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [del, setDel] = useState(null);
  const toast = useToast();

  const load = () => testimonialService.list().then(setItems).catch((e) => { toast.error(errMsg(e)); setItems([]); });
  useEffect(() => { load(); }, []); // eslint-disable-line

  const open = (t) => { setErrors({}); setEditId(t?._id || null); setForm(t ? { ...blank, ...t } : blank); };
  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.clientName.trim()) er.clientName = 'Enter the client’s name';
    if (!form.feedback.trim()) er.feedback = 'Enter the feedback';
    setErrors(er);
    if (Object.keys(er).length) return;
    setSaving(true);
    try { editId ? await testimonialService.update(editId, form) : await testimonialService.create(form); toast.success('Testimonial saved'); setForm(null); load(); } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };
  const remove = async () => {
    try { await testimonialService.remove(del._id); toast.success('Testimonial deleted'); } catch (err) { toast.error(errMsg(err)); }
    setDel(null); load();
  };

  return (
    <>
      <div className="row between"><h1 className="page-title">Testimonials</h1><button className="btn btn-primary" onClick={() => open(null)}><FiPlus /> Add testimonial</button></div>
      {form && (
        <form className="panel form-grid" onSubmit={save} noValidate>
          <label className="field"><span>Client name</span><input value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />{errors.clientName && <small className="err">{errors.clientName}</small>}</label>
          <label className="field"><span>Project</span><input value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} /></label>
          <ImageUploader round label="Client photo" url={form.clientImage} onChange={({ url, publicId }) => setForm({ ...form, clientImage: url, clientImagePublicId: publicId })} />
          <label className="field span2"><span>Feedback</span><textarea rows="4" maxLength={1000} value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} />{errors.feedback && <small className="err">{errors.feedback}</small>}</label>
          <div className="row end span2"><button type="button" className="btn btn-ghost" onClick={() => setForm(null)}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save testimonial'}</button></div>
        </form>
      )}
      <div className="panel">
        {!items ? <div className="page-loading"><span className="spinner" /> Loading…</div> : items.length === 0 ? (
          <div className="empty"><h3>No testimonials yet</h3><p>The website shows clearly marked sample testimonials until you add real ones.</p></div>
        ) : items.map((t) => (
          <div className="row between item" key={t._id}>
            <div><strong>{t.clientName}</strong> <span className="muted">{t.project}</span><p className="muted clamp">{t.feedback}</p><small className="muted">{formatDate(t.createdAt)}</small></div>
            <div className="actions"><button className="icon-btn" aria-label="Edit" onClick={() => open(t)}><FiEdit2 /></button><button className="icon-btn danger" aria-label="Delete" onClick={() => setDel(t)}><FiTrash2 /></button></div>
          </div>
        ))}
      </div>
      <ConfirmDialog open={!!del} title="Delete testimonial?" message={`Remove the testimonial from ${del?.clientName}?`} onConfirm={remove} onCancel={() => setDel(null)} />
    </>
  );
}
