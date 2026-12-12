import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaQuoteLeft, FaStar } from 'react-icons/fa';
import { FiCheckCircle, FiChevronLeft, FiChevronRight, FiSend } from 'react-icons/fi';
import { testimonialService, uploadTestimonialImage } from '../services/videoService';
import { errMsg } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploader from './ImageUploader';

const samples = [
  { _id: 's1', clientName: 'Sample Client', rating: 5, feedback: 'This is sample feedback. Add real client testimonials from Admin → Testimonials and they will replace this.', project: 'Sample project', sample: true },
  { _id: 's2', clientName: 'Another Sample Client', rating: 5, feedback: 'Another sample testimonial, shown only until genuine feedback is added.', project: 'Sample project', sample: true },
];

const emptyForm = { clientName: '', project: '', rating: 5, feedback: '', clientImage: '', clientImagePublicId: '', website: '' };

export default function Testimonials() {
  const [items, setItems] = useState(samples);
  const [i, setI] = useState(0);
  const [form, setForm] = useState(emptyForm);
  const [hoverRating, setHoverRating] = useState(0);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const loadedAt = useRef(Date.now());
  const toast = useToast();

  useEffect(() => {
    testimonialService.list().then((d) => d.length && setItems(d)).catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 8000);
    return () => clearInterval(t);
  }, [items, i]);

  const t = items[i % items.length];
  const go = (d) => setI((n) => (n + d + items.length) % items.length);

  const setField = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }));
  };

  const validate = () => {
    const e = {};
    const name = form.clientName.trim();
    const project = form.project.trim();
    const feedback = form.feedback.trim();
    if (name.length < 2) e.clientName = 'Enter your name (at least 2 characters)';
    if (project.length < 2) e.project = 'Enter the project name (at least 2 characters)';
    if (form.rating < 1 || form.rating > 5) e.rating = 'Select a rating from 1 to 5 stars';
    if (feedback.length < 10) e.feedback = 'Write at least 10 characters of feedback';
    else if (/https?:\/\//i.test(feedback)) e.feedback = 'Links are not allowed in testimonial feedback';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setSubmitError('');
    setSubmitted(false);
    if (!validate()) return;

    setBusy(true);
    try {
      const res = await testimonialService.submit({
        clientName: form.clientName.trim(),
        project: form.project.trim(),
        rating: form.rating,
        feedback: form.feedback.trim(),
        clientImage: form.clientImage,
        clientImagePublicId: form.clientImagePublicId,
        website: form.website,
        formLoadedAt: loadedAt.current,
      });
      setForm(emptyForm);
      loadedAt.current = Date.now();
      setSubmitted(true);
      toast.success(res.message || 'Thank you! Your testimonial is pending approval.');
    } catch (err) {
      const msg = errMsg(err);
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  };

  const activeStars = hoverRating || form.rating;

  return (
    <section id="testimonials" className="section alt">
      <div className="container testimonial-container">
        <h2 className="section-title">What clients say</h2>
        <AnimatePresence mode="wait">
          <motion.figure key={t._id} className="quote testimonial-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.35 }}>
            <span className="testimonial-quote-mark" aria-hidden="true"><FaQuoteLeft /></span>
            <blockquote>&ldquo;{t.feedback}&rdquo;</blockquote>
            <figcaption>
              {t.clientImage ? <img src={t.clientImage} alt={t.clientName} /> : <span className="avatar">{t.clientName[0]}</span>}
              <div><strong>{t.clientName}</strong>{t.project && <span>{t.project}</span>}</div>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        {items.length > 1 && (
          <div className="slider-ctrl testimonial-controls" aria-label="Testimonial navigation">
            <button className="testimonial-arrow" onClick={() => go(-1)} aria-label="Previous testimonial"><FiChevronLeft /></button>
            <div className="testimonial-dots">
              {items.map((item, index) => <button key={item._id} className={`testimonial-dot${index === i % items.length ? ' active' : ''}`} onClick={() => setI(index)} aria-label={`Show testimonial ${index + 1}`} aria-current={index === i % items.length ? 'true' : undefined} />)}
            </div>
            <button className="testimonial-arrow" onClick={() => go(1)} aria-label="Next testimonial"><FiChevronRight /></button>
          </div>
        )}
      </div>
      <div id="leave-review" className="container narrow review-wrap">
        <div className="review-card">
          <div className="review-head">
            <h3>Leave a Review</h3>
            <p className="muted">Worked together on an edit or project? Share your feedback — approved reviews appear above.</p>
          </div>

          {submitted && (
            <div className="review-notice ok" role="status">
              <FiCheckCircle aria-hidden="true" />
              <span>Thank you! Your testimonial has been submitted and is pending admin review.</span>
            </div>
          )}
          {submitError && <div className="alert" role="alert">{submitError}</div>}

          <form className="review-form" onSubmit={submit} noValidate>
            <div className="hp-field" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={setField('website')} />
              </label>
            </div>

            <label className="field">
              <span>Client Name</span>
              <input type="text" maxLength={100} placeholder="Your full name" value={form.clientName} onChange={setField('clientName')} aria-invalid={!!errors.clientName} />
              {errors.clientName && <small className="err">{errors.clientName}</small>}
            </label>

            <label className="field">
              <span>Project Name</span>
              <input type="text" maxLength={100} placeholder="e.g. YouTube Documentary Edit" value={form.project} onChange={setField('project')} aria-invalid={!!errors.project} />
              {errors.project && <small className="err">{errors.project}</small>}
            </label>

            <div className="field">
              <span>Star Rating</span>
              <div className="star-picker" role="radiogroup" aria-label="Star rating" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={form.rating === star}
                    aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                    className={star <= activeStars ? 'on' : ''}
                    onMouseEnter={() => setHoverRating(star)}
                    onClick={() => {
                      setForm((f) => ({ ...f, rating: star }));
                      if (errors.rating) setErrors((er) => ({ ...er, rating: '' }));
                    }}
                  >
                    <FaStar aria-hidden="true" />
                  </button>
                ))}
                <span className="star-label">{activeStars} / 5</span>
              </div>
              {errors.rating && <small className="err">{errors.rating}</small>}
            </div>

            <div className="review-photo">
              <ImageUploader
                round
                label="Client Photo (optional)"
                url={form.clientImage}
                uploadFn={uploadTestimonialImage}
                onChange={({ url, publicId }) => setForm((f) => ({ ...f, clientImage: url, clientImagePublicId: publicId }))}
              />
            </div>

            <label className="field span2">
              <div className="field-top">
                <span>Feedback</span>
                <small className="muted">{form.feedback.length} / 1000</small>
              </div>
              <textarea
                rows="4"
                maxLength={1000}
                placeholder="Share what you liked about the editing, communication, and final result…"
                value={form.feedback}
                onChange={setField('feedback')}
                aria-invalid={!!errors.feedback}
              />
              {errors.feedback && <small className="err">{errors.feedback}</small>}
            </label>

            <div className="review-submit span2">
              <button className="btn btn-primary" type="submit" disabled={busy}>
                <FiSend aria-hidden="true" /> {busy ? 'Submitting…' : 'Submit Testimonial'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
