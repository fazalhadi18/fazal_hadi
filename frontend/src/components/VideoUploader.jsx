import { useRef, useState } from 'react';
import { uploadVideo, validateFile } from '../services/videoService';
import { errMsg } from '../services/api';
import { googleDriveEmbedUrl } from '../services/mediaHelpers';

export default function VideoUploader({ label, url, onChange }) {
  const input = useRef(null);
  const [pct, setPct] = useState(null);
  const [error, setError] = useState('');
  const [driveUrl, setDriveUrl] = useState(() => googleDriveEmbedUrl(url || '') ? url : '');
  const driveEmbed = googleDriveEmbedUrl(url || '');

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
      setDriveUrl('');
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
        <div className="preview showcase-upload-preview">{url ? (driveEmbed
          ? <iframe src={driveEmbed} title={`${label} preview`} allow="autoplay; fullscreen" allowFullScreen />
          : <video src={url} muted playsInline controls />) : <em>No video</em>}</div>
        <div>
          <button type="button" className="btn btn-ghost sm" onClick={() => input.current?.click()} disabled={pct !== null}>{pct !== null ? `Uploading ${pct}%` : url ? 'Replace video' : 'Upload video'}</button>
          {url && pct === null && <button type="button" className="btn btn-link sm" onClick={() => { setDriveUrl(''); onChange({ url: '', publicId: '' }); }}>Remove</button>}
          <small className="muted block">MP4, MOV, WebM, MKV or AVI.</small>
          <label className="field block"><span>Or paste a Google Drive video link</span><input type="url" placeholder="https://drive.google.com/file/d/…/view" value={driveUrl} onChange={(e) => { setError(''); setDriveUrl(e.target.value); onChange({ url: e.target.value, publicId: '' }); }} /></label>
          <small className="muted block">Set Drive sharing to “Anyone with the link”. Click Save changes below to publish.</small>
          {pct !== null && <div className="progress"><i style={{ width: `${pct}%` }} /></div>}
          {error && <small className="err">{error}</small>}
        </div>
        <input ref={input} type="file" accept="video/mp4,video/quicktime,video/webm,video/x-matroska,video/x-msvideo" hidden onChange={pick} />
      </div>
    </div>
  );
}
