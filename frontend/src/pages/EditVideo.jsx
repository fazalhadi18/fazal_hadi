import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import VideoForm from '../components/VideoForm';
import { videoService } from '../services/videoService';
import { errMsg } from '../services/api';

export default function EditVideo() {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { videoService.get(id).then(setVideo).catch((e) => setError(errMsg(e))); }, [id]);
  return (
    <>
      <h1 className="page-title">Edit video</h1>
      {error && <div className="alert">{error}</div>}
      {!video && !error && <div className="page-loading"><span className="spinner" /> Loading…</div>}
      {video && <VideoForm initial={video} id={id} />}
    </>
  );
}
