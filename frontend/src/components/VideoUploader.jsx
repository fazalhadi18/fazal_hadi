import { useRef, useState } from 'react';
import { uploadVideo, validateFile } from '../services/videoService';
import { errMsg } from '../services/api';

export default function VideoUploader({ label, url, onChange }) {
  const input = useRef(null);
  const [pct, setPct] = useState(null);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const bad = validateFile(file, 'video');
    if (bad) return setError(bad);
    setError('');
    setPct(0);
    try {
      const result = await uploadVideo(file, setPct);
      onChange({ url: result.url, publicId: result.publicId });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setPct(null);
    }
  };

  return (
    <div className="field span2">
      <span>{label}</span>
      <div className="uploader">
        <div className="preview showcase-upload-preview">{url ? <video src={url} muted playsInline controls /> : <em>No video</em>}</div>
        <div>
          <button type="button" className="btn btn-ghost sm" onClick={() => input.current?.click()} disabled={pct !== null}>{pct !== null ? `Uploading ${pct}%` : url ? 'Replace video' : 'Upload video'}</button>
          {url && pct === null && <button type="button" className="btn btn-link sm" onClick={() => onChange({ url: '', publicId: '' })}>Remove</button>}
          <small className="muted block">MP4, MOV, WebM, MKV or AVI.</small>
          <small className="muted block">After uploading, click Save changes below to show it in the hero section.</small>
          {pct !== null && <div className="progress"><i style={{ width: `${pct}%` }} /></div>}
          {error && <small className="err">{error}</small>}
        </div>
        <input ref={input} type="file" accept="video/mp4,video/quicktime,video/webm,video/x-matroska,video/x-msvideo" hidden onChange={pick} />
      </div>
    </div>
  );
}
