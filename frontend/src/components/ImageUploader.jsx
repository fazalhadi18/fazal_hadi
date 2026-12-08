import { useRef, useState } from 'react';
import { uploadImage, validateFile } from '../services/videoService';
import { errMsg } from '../services/api';

/** value = { url, publicId }. Uploads through the API (multer → Cloudinary) with progress. */
export default function ImageUploader({ label, url, onChange, round, uploadFn = uploadImage }) {
  const input = useRef(null);
  const [pct, setPct] = useState(null);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const bad = validateFile(file, 'image');
    if (bad) return setError(bad);
    setError('');
    setPct(0);
    try {
      const r = await uploadFn(file, setPct);
      onChange({ url: r.url, publicId: r.publicId });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setPct(null);
    }
  };

  return (
    <div className="field">
      <span>{label}</span>
      <div className="uploader">
        <div className={`preview ${round ? 'round' : ''}`}>{url ? <img src={url} alt="" /> : <em>No image</em>}</div>
        <div>
          <button type="button" className="btn btn-ghost sm" onClick={() => input.current.click()} disabled={pct !== null}>{pct !== null ? `Uploading ${pct}%` : url ? 'Replace image' : 'Upload image'}</button>
          {url && pct === null && <button type="button" className="btn btn-link sm" onClick={() => onChange({ url: '', publicId: '' })}>Remove</button>}
          <small className="muted block">JPG, PNG or WebP, up to 4 MB.</small>
          {pct !== null && <div className="progress"><i style={{ width: `${pct}%` }} /></div>}
          {error && <small className="err">{error}</small>}
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pick} />
      </div>
    </div>
  );
}
