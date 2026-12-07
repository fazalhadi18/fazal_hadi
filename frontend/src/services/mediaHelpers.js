export const ytId = (url = '') => url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
export const vimeoId = (url = '') => url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1];
export const googleDriveId = (url = '') => {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'drive.google.com') return null;
    return parsed.searchParams.get('id') || parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || null;
  } catch { return null; }
};

export const googleDriveEmbedUrl = (url = '') => {
  const id = googleDriveId(url);
  return id && /^[\w-]+$/.test(id) ? `https://drive.google.com/file/d/${id}/preview` : null;
};

/** Best available thumbnail: uploaded → YouTube → Cloudinary frame grab → null. */
export function getThumb(v) {
  if (v.thumbnail) return v.thumbnail;
  if (v.videoSource === 'youtube') {
    const id = ytId(v.videoUrl);
    if (id) return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  }
  if (v.videoSource === 'upload' && v.videoUrl?.includes('/video/upload/')) {
    return v.videoUrl.replace('/video/upload/', '/video/upload/so_0,w_800/').replace(/\.[a-z0-9]+$/i, '.jpg');
  }
  return null;
}

export function getEmbedUrl(v) {
  if (v.videoSource === 'youtube') {
    const id = ytId(v.videoUrl);
    return id ? `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` : null;
  }
  if (v.videoSource === 'vimeo') {
    const id = vimeoId(v.videoUrl);
    return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : null;
  }
  if (v.videoSource === 'google-drive') return googleDriveEmbedUrl(v.videoUrl);
  return null;
}

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '');

const cleanWhatsApp = (val = '') => {
  const s = String(val).trim();
  if (!s || /x/i.test(s)) return '';
  let digits = s.replace(/\D/g, '');
  if (/^03\d{9}$/.test(digits)) digits = `92${digits.slice(1)}`;
  return digits.length >= 8 ? digits : '';
};

export const resolveWhatsAppNumber = (portfolioNumber) =>
  cleanWhatsApp(portfolioNumber) || cleanWhatsApp(import.meta.env.VITE_WHATSAPP_NUMBER);

export const getResumeDownloadUrl = (url = '') => {
  if (!url) return '';
  if (!url.includes('/api/uploads/')) return url;
  return `${url}${url.includes('?') ? '&' : '?'}download=1`;
};
