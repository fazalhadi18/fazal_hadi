import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoryService, uploadVideo, validateFile, videoService } from '../services/videoService';
import { errMsg } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploader from './ImageUploader';

const blank = { title: '', description: '', thumbnail: '', thumbnailPublicId: '', videoSource: 'upload', videoUrl: '', cloudinaryPublicId: '', category: '', projectDate: new Date().toISOString().slice(0, 10), duration: '', featured: false, status: 'draft' };

export default function VideoForm({ initial, id }) {
  const [form, setForm] = useState(() => ({ ...blank, ...(initial || {}), projectDate: (initial?.projectDate || blank.projectDate).slice(0, 10) }));
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [pct, setPct] = useState(null);
  const [fileName, setFileName] = useState('');
  const [saving, setSaving] = useState(false);
  const abort = useRef(null);
  const fileInput = useRef(null);
  const toast = useToast();
  const nav = useNavigate();

  useEffect(() => { categoryService.list({ all: true }).then((c) => { setCategories(c); setForm((f) => (f.category ? f : { ...f, category: c[0]?.slug || '' })); }).catch((e) => toast.error(errMsg(e))); }, []); // eslint-disable-line
  useEffect(() => () => abort.current?.abort(), []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const pickVideo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const bad = validateFile(file, 'video');
    if (bad) return setErrors((x) => ({ ...x, videoUrl: bad }));
    setErrors((x) => ({ ...x, videoUrl: '' }));
    abort.current = new AbortController();
    setPct(0);
    setFileName(file.name);
    try {
      const r = await uploadVideo(file, setPct, abort.current.signal);
      setForm((f) => ({ ...f, videoUrl: r.url, cloudinaryPublicId: r.publicId, duration: f.duration || (r.duration ? `${Math.floor(r.duration / 60)}:${String(Math.round(r.duration % 60)).padStart(2, '0')}` : '') }));
      toast.success('Video uploaded. Save the project to keep it.');
    } catch (err) {
      if (err.code !== 'ERR_CANCELED') setErrors((x) => ({ ...x, videoUrl: errMsg(err) }));
      setFileName('');
    } finally {
      setPct(null);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Enter a title';
    if (!form.category) e.category = 'Choose a category';
    if (!form.videoUrl) e.videoUrl = form.videoSource === 'upload' ? 'Upload a video file' : 'Enter the video URL';
    else if (form.videoSource !== 'upload' && !/^https?:\/\//i.test(form.videoUrl)) e.videoUrl = 'URL must start with http:// or https://';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (pct !== null) return toast.error('Wait for the video upload to finish.');
    if (!validate()) return;
    setSaving(true);
    try {
      const body = { ...form, videoUrl: form.videoUrl.trim() };
      id ? await videoService.update(id, body) : await videoService.create(body);
      toast.success(id ? 'Video updated' : 'Video added');
      nav('/admin/videos');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const changeSource = (e) => setForm((f) => ({ ...f, videoSource: e.target.value, videoUrl: '', cloudinaryPublicId: '' }));

  return (
    <form className="panel form-grid" onSubmit={submit} noValidate>
      <label className="field span2"><span>Video title</span><input value={form.title} onChange={set('title')} maxLength={150} />{errors.title && <small className="err">{errors.title}</small>}</label>
      <label className="field span2"><span>Description</span><textarea rows="4" value={form.description} onChange={set('description')} maxLength={2000} /></label>

      <ImageUploader label="Thumbnail" url={form.thumbnail} onChange={({ url, publicId }) => setForm((f) => ({ ...f, thumbnail: url, thumbnailPublicId: publicId }))} />

      <div className="field">
        <span>Video source</span>
        <select value={form.videoSource} onChange={changeSource}>
          <option value="upload">Upload a video file</option>
          <option value="youtube">YouTube URL</option>
          <option value="vimeo">Vimeo URL</option>
          <option value="google-drive">Google Drive URL</option>
        </select>
      </div>

      <div className="field span2">
        <span>{form.videoSource === 'upload' ? 'Video file' : 'Video URL'}</span>
        {form.videoSource === 'upload' ? (
          <div className="video-up">
            <button type="button" className="btn btn-ghost sm" onClick={() => fileInput.current.click()} disabled={pct !== null}>{form.videoUrl ? 'Replace video' : 'Choose video'}</button>
            {pct !== null && <button type="button" className="btn btn-link sm" onClick={() => abort.current?.abort()}>Cancel upload</button>}
            <small className="muted">{fileName || (form.videoUrl ? 'Video uploaded' : 'MP4, MOV, WebM, MKV or AVI · up to 500 MB')}</small>
            {pct !== null && <div className="progress"><i style={{ width: `${pct}%` }} /><b>{pct}%</b></div>}
            <input ref={fileInput} type="file" accept="video/mp4,video/quicktime,video/webm,video/x-matroska,video/x-msvideo" hidden onChange={pickVideo} />
          </div>
        ) : (
          <>
            <input type="url" placeholder={form.videoSource === 'youtube' ? 'https://www.youtube.com/watch?v=…' : form.videoSource === 'google-drive' ? 'https://drive.google.com/file/d/…/view' : 'https://vimeo.com/…'} value={form.videoUrl} onChange={set('videoUrl')} />
            {form.videoSource === 'google-drive' && <small className="muted">Set the Drive file’s General access to “Anyone with the link” (Viewer).</small>}
          </>
        )}
        {errors.videoUrl && <small className="err">{errors.videoUrl}</small>}
      </div>

      <label className="field"><span>Category</span>
        <select value={form.category} onChange={set('category')}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        {errors.category && <small className="err">{errors.category}</small>}
      </label>
      <label className="field"><span>Project date</span><input type="date" value={form.projectDate} onChange={set('projectDate')} /></label>
      <label className="field"><span>Duration (optional)</span><input placeholder="e.g. 2:35" value={form.duration} onChange={set('duration')} maxLength={20} /></label>
      <label className="field"><span>Publish status</span>
        <select value={form.status} onChange={set('status')}><option value="draft">Draft (hidden)</option><option value="published">Published</option></select>
      </label>
      <label className="check span2"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Featured project (shown first)</label>

      <div className="row end span2">
        <button type="button" className="btn btn-ghost" onClick={() => nav('/admin/videos')}>Cancel</button>
        <button className="btn btn-primary" disabled={saving || pct !== null}>{saving ? 'Saving…' : id ? 'Save changes' : 'Add video'}</button>
      </div>
    </form>
  );
}
