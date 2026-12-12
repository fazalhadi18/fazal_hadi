import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiFileText, FiPlus, FiTrash2 } from 'react-icons/fi';
import { portfolioService } from '../services/videoService';
import { errMsg } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploader from '../components/ImageUploader';
import VideoUploader from '../components/VideoUploader';
import { serviceIconKeys, serviceIcons, skillIconKeys } from '../components/iconMap';

const TABS = [['about', 'About me'], ['hero', 'Hero & branding'], ['services', 'Services'], ['skills', 'Skills'], ['experience', 'Experience'], ['social', 'Contact & social']];
const lines = (arr = []) => arr.join('\n');
const toLines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

export default function ManagePortfolio() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'about';
  const [p, setP] = useState(null);
  const [saving, setSaving] = useState(false);
  const [resumeProgress, setResumeProgress] = useState(null);
  const [error, setError] = useState('');
  const toast = useToast();

  useEffect(() => { portfolioService.get().then(setP).catch((e) => setError(errMsg(e))); }, []);
  if (error) return <div className="alert">{error}</div>;
  if (!p) return <div className="page-loading"><span className="spinner" /> Loading…</div>;

  const set = (k) => (e) => setP({ ...p, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value });
  const setLink = (k) => (e) => setP({ ...p, socialLinks: { ...p.socialLinks, [k]: e.target.value } });
  const setItem = (key, i, patch) => setP({ ...p, [key]: p[key].map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  const addItem = (key, blank) => setP({ ...p, [key]: [...p[key], blank] });
  const rmItem = (key, i) => setP({ ...p, [key]: p[key].filter((_, j) => j !== i) });

  const save = async () => {
    setSaving(true);
    try { setP(await portfolioService.update(p)); toast.success('Saved. The website is updated.'); } catch (e) { toast.error(errMsg(e)); } finally { setSaving(false); }
  };

  const pickResume = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) return toast.error('Choose a PDF file.');
    if (file.size > 10 * 1024 * 1024) return toast.error('Resume must be 10 MB or smaller.');
    setResumeProgress(0);
    try {
      const uploaded = await portfolioService.uploadResume(file, setResumeProgress);
      setP((current) => ({ ...current, resumeUrl: uploaded.url, resumePublicId: uploaded.publicId }));
      toast.success('Resume uploaded. Save changes to publish it.');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setResumeProgress(null);
    }
  };

  return (
    <>
      <div className="row between"><h1 className="page-title">Portfolio content</h1><button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button></div>
      <div className="tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setParams({ tab: k })}>{l}</button>)}</div>

      {tab === 'about' && (
        <div className="panel form-grid">
          <label className="field"><span>Name</span><input value={p.name} onChange={set('name')} /></label>
          <label className="field"><span>Professional title</span><input value={p.title} onChange={set('title')} /></label>
          <ImageUploader label="Profile picture" url={p.profileImage} onChange={({ url, publicId }) => setP({ ...p, profileImage: url, profileImagePublicId: publicId })} />
          <div className="field">
            <span>Resume (PDF, up to 10 MB)</span>
            <div className="row wrap">
              <label className="btn btn-ghost sm"><FiFileText /> {resumeProgress !== null ? `Uploading ${resumeProgress}%` : p.resumeUrl ? 'Replace resume' : 'Upload resume'}<input type="file" accept="application/pdf,.pdf" hidden disabled={resumeProgress !== null} onChange={pickResume} /></label>
              {p.resumeUrl && <a className="btn btn-ghost sm" href={p.resumeUrl} target="_blank" rel="noreferrer">View current resume</a>}
              {p.resumeUrl && <button type="button" className="btn btn-link sm" onClick={() => setP({ ...p, resumeUrl: '', resumePublicId: '' })}>Remove</button>}
            </div>
            <small className="muted">Save changes after uploading or removing the resume.</small>
          </div>
          <div className="field"><label className="field"><span>Years of experience</span><input type="number" min="0" value={p.yearsExperience} onChange={set('yearsExperience')} /></label><label className="field"><span>Projects delivered</span><input type="number" min="0" value={p.projectsCompleted} onChange={set('projectsCompleted')} /></label></div>
          <label className="field span2"><span>About me</span><textarea rows="6" value={p.about} onChange={set('about')} /></label>
          <label className="field span2"><span>About me — secondary paragraph</span><textarea rows="4" value={p.aboutSecondary ?? ''} onChange={set('aboutSecondary')} /></label>
          <label className="field span2"><span>Achievements (one per line)</span><textarea rows="4" defaultValue={lines(p.achievements)} onBlur={(e) => setP({ ...p, achievements: toLines(e.target.value) })} /></label>
        </div>
      )}

      {tab === 'hero' && (
        <div className="panel form-grid">
          <p className="muted span2">The name and professional title are shared with the public site logo, hero intro, and footer.</p>
          <ImageUploader label="Light mode logo" url={p.lightLogo || '/logo.svg'} onChange={({ url, publicId }) => setP({ ...p, lightLogo: url, lightLogoPublicId: publicId })} />
          <ImageUploader label="Dark mode logo" url={p.darkLogo || '/logo.svg'} onChange={({ url, publicId }) => setP({ ...p, darkLogo: url, darkLogoPublicId: publicId })} />
          <VideoUploader label="Hero showcase video" url={p.heroShowcaseVideo} onChange={({ url, publicId }) => setP({ ...p, heroShowcaseVideo: url, heroShowcaseVideoPublicId: publicId })} />
          <label className="field"><span>Hero headline</span><input value={p.heroHeadline || ''} onChange={set('heroHeadline')} /></label>
          <label className="field"><span>Highlighted headline text</span><input value={p.heroHighlight || ''} onChange={set('heroHighlight')} /></label>
          <label className="field span2"><span>Hero description</span><textarea rows="3" value={p.heroDescription || ''} onChange={set('heroDescription')} /></label>
          <label className="field"><span>Primary button label</span><input value={p.heroPrimaryCta || ''} onChange={set('heroPrimaryCta')} /></label>
          <label className="field"><span>Secondary button label</span><input value={p.heroSecondaryCta || ''} onChange={set('heroSecondaryCta')} /></label>
          <label className="field span2"><span>Specialties (one per line)</span><textarea rows="3" value={lines(p.heroSpecialties)} onChange={(e) => setP({ ...p, heroSpecialties: toLines(e.target.value) })} /></label>
        </div>
      )}

      {tab === 'services' && (
        <div className="stack">
          {p.services.map((s, i) => (
            <div className="panel form-grid" key={s._id || i}>
              <label className="field"><span>Title</span><input value={s.title} onChange={(e) => setItem('services', i, { title: e.target.value })} /></label>
              <fieldset className="service-icon-field">
                <legend>Icon</legend>
                <div className="service-icon-options">
                  {serviceIconKeys.map((key) => {
                    const Icon = serviceIcons[key];
                    return (
                      <label className="service-icon-choice" key={key} title={key}>
                        <input
                          type="radio"
                          name={`service-icon-${s._id || i}`}
                          value={key}
                          aria-label={key}
                          checked={s.icon === key}
                          onChange={() => setItem('services', i, { icon: key })}
                        />
                        <span><Icon aria-hidden="true" /></span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <label className="field span2"><span>Description</span><textarea rows="2" value={s.description} onChange={(e) => setItem('services', i, { description: e.target.value })} /></label>
              <button className="btn btn-link danger span2" onClick={() => rmItem('services', i)}><FiTrash2 /> Remove service</button>
            </div>
          ))}
          <button className="btn btn-ghost" onClick={() => addItem('services', { title: '', description: '', icon: 'film' })}><FiPlus /> Add service</button>
        </div>
      )}

      {tab === 'skills' && (
        <div className="stack">
          {p.skills.map((s, i) => (
            <div className="panel form-grid" key={s._id || i}>
              <label className="field"><span>Software / skill</span><input value={s.name} onChange={(e) => setItem('skills', i, { name: e.target.value })} /></label>
              <label className="field"><span>Icon</span><select value={s.icon} onChange={(e) => setItem('skills', i, { icon: e.target.value })}>{skillIconKeys.map((k) => <option key={k}>{k}</option>)}</select></label>
              <button className="btn btn-link danger span2" onClick={() => rmItem('skills', i)}><FiTrash2 /> Remove skill</button>
            </div>
          ))}
          <button className="btn btn-ghost" onClick={() => addItem('skills', { name: '', icon: 'premiere', level: 80 })}><FiPlus /> Add skill</button>
        </div>
      )}

      {tab === 'experience' && (
        <div className="stack">
          {p.experience.map((x, i) => (
            <div className="panel form-grid" key={x._id || i}>
              <label className="field"><span>Company or client</span><input value={x.company} onChange={(e) => setItem('experience', i, { company: e.target.value })} /></label>
              <label className="field"><span>Job title</span><input value={x.role} onChange={(e) => setItem('experience', i, { role: e.target.value })} /></label>
              <label className="field"><span>Duration</span><input placeholder="2022 – Present" value={x.duration} onChange={(e) => setItem('experience', i, { duration: e.target.value })} /></label>
              <span />
              <label className="field span2"><span>Description</span><textarea rows="3" value={x.description} onChange={(e) => setItem('experience', i, { description: e.target.value })} /></label>
              <label className="field span2"><span>Achievements (one per line)</span><textarea rows="3" defaultValue={lines(x.achievements)} onBlur={(e) => setItem('experience', i, { achievements: toLines(e.target.value) })} /></label>
              <button className="btn btn-link danger span2" onClick={() => rmItem('experience', i)}><FiTrash2 /> Remove entry</button>
            </div>
          ))}
          <button className="btn btn-ghost" onClick={() => addItem('experience', { company: '', role: '', duration: '', description: '', achievements: [] })}><FiPlus /> Add experience</button>
        </div>
      )}

      {tab === 'social' && (
        <div className="panel form-grid">
          <label className="field"><span>Email address</span><input type="email" value={p.email} onChange={set('email')} /></label>
          <label className="field"><span>WhatsApp number (digits with country code)</span><input placeholder="923001234567" value={p.whatsapp} onChange={set('whatsapp')} /></label>
          {['instagram', 'facebook', 'youtube', 'linkedin'].map((k) => <label className="field" key={k}><span>{k[0].toUpperCase() + k.slice(1)} URL</span><input type="url" placeholder="https://…" value={p.socialLinks?.[k] || ''} onChange={setLink(k)} /></label>)}
          <p className="muted span2">This number is used for the contact form and floating WhatsApp button. The frontend <code>VITE_WHATSAPP_NUMBER</code> is used only when this field is empty.</p>
        </div>
      )}
    </>
  );
}
