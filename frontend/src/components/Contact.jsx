import { useState } from 'react';
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaWhatsapp, FaYoutube } from 'react-icons/fa';
import { FiMail } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';
import { resolveWhatsAppNumber } from '../services/mediaHelpers';

const empty = { name: '', email: '', subject: '', message: '' };

export default function Contact({ portfolio: p }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const toast = useToast();
  const number = resolveWhatsAppNumber(p.whatsapp);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.subject.trim()) e.subject = 'Enter a subject';
    if (form.message.trim().length < 10) e.message = 'Write at least 10 characters';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    if (number.length < 8) return toast.error('The WhatsApp number is not set up yet. Please use email instead.');
    const text = `Hello ${p.name || 'Fazal Hadi'}!\n\nYou have received a new portfolio inquiry.\n\nName: ${form.name.trim()}\nEmail: ${form.email.trim()}\nSubject: ${form.subject.trim()}\nMessage: ${form.message.trim()}\n\nI found your portfolio website and would like to discuss a project with you.`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    toast.info('Your message is ready in WhatsApp. Press Send there to deliver it — it has not been sent yet.');
    setForm(empty);
  };

  const s = p.socialLinks || {};
  const socials = [
    [FaInstagram, 'Instagram', s.instagram], [FaFacebookF, 'Facebook', s.facebook], [FaYoutube, 'YouTube', s.youtube], [FaLinkedinIn, 'LinkedIn', s.linkedin],
  ].filter(([, , url]) => url);

  const field = (k, label, type = 'text', area = false) => (
    <label className="field" key={k}>
      <span>{label}</span>
      {area ? <textarea rows="5" value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} /> : <input type={type} value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} />}
      {errors[k] && <small className="err">{errors[k]}</small>}
    </label>
  );

  return (
    <section id="contact" className="section">
      <div className="container contact-grid">
        <div>
          <h2 className="section-title">Let’s make something great</h2>
          <p className="lead">Tell me about your project. Sending the form opens WhatsApp with your message filled in — you just press Send.</p>
          <ul className="contact-list">
            {number.length >= 8 && <li><FaWhatsapp /><a href={`https://wa.me/${number}`} target="_blank" rel="noopener noreferrer">WhatsApp: +{number}</a></li>}
            {p.email && <li><FiMail /><a href={`mailto:${p.email}`}>{p.email}</a></li>}
            {socials.map(([Icon, name, url]) => <li key={name}><Icon /><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>)}
          </ul>
        </div>
        <form className="contact-form" onSubmit={submit} noValidate>
          {field('name', 'Full name')}
          {field('email', 'Email address', 'email')}
          {field('subject', 'Subject')}
          {field('message', 'Message', 'text', true)}
          <button className="btn btn-primary" type="submit"><FaWhatsapp /> Send message</button>
        </form>
      </div>
    </section>
  );
}
