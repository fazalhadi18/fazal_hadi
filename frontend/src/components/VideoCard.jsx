import { FiPlay } from 'react-icons/fi';
import { getThumb } from '../services/mediaHelpers';

export default function VideoCard({ video, categoryName, onOpen }) {
  const thumb = getThumb(video);
  return (
    <article className="vcard">
      <button className="vthumb" onClick={() => onOpen(video)} aria-label={`Play ${video.title}`}>
        {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span className="vthumb-ph" />}
        <span className="vplay"><FiPlay /></span>
        {video.duration && <span className="vdur">{video.duration}</span>}
      </button>
      <div className="vmeta">
        <span className="vcat">{categoryName}</span>
        <h3>{video.title}</h3>
        {video.description && <p>{video.description}</p>}
      </div>
    </article>
  );
}
