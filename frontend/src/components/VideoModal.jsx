import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiX } from 'react-icons/fi';
import { getEmbedUrl, getThumb } from '../services/mediaHelpers';

export default function VideoModal({ video, onClose }) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [video, onClose]);

  const embed = video && getEmbedUrl(video);
  return (
    <AnimatePresence>
      {video && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className="modal" role="dialog" aria-modal="true" aria-label={video.title} initial={{ scale: 0.96, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 20 }} onClick={(e) => e.stopPropagation()}>
            <button className="modal-close icon-btn" onClick={onClose} aria-label="Close video"><FiX /></button>
            <div className="player">
              {embed ? (
                <iframe src={embed} title={video.title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
              ) : (
                <video src={video.videoUrl} poster={getThumb(video) || undefined} controls autoPlay playsInline />
              )}
            </div>
            <div className="modal-info">
              <h3>{video.title}</h3>
              {video.description && <p>{video.description}</p>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
