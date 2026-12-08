import axios from 'axios';
import api from './api';

const unwrap = (p) => p.then((r) => r.data);

export const videoService = {
  list: (params, signal) => unwrap(api.get('/videos', { params, signal })),
  get: (id) => unwrap(api.get(`/videos/${id}`)).then((r) => r.data),
  create: (body) => unwrap(api.post('/videos', body)).then((r) => r.data),
  update: (id, body) => unwrap(api.put(`/videos/${id}`, body)).then((r) => r.data),
  remove: (id) => unwrap(api.delete(`/videos/${id}`)),
  setStatus: (id, status) => unwrap(api.patch(`/videos/${id}/status`, { status })).then((r) => r.data),
};

export const categoryService = {
  list: (params) => unwrap(api.get('/categories', { params })).then((r) => r.data),
  create: (body) => unwrap(api.post('/categories', body)),
  update: (id, body) => unwrap(api.put(`/categories/${id}`, body)),
  remove: (id) => unwrap(api.delete(`/categories/${id}`)),
};

export const portfolioService = {
  get: () => unwrap(api.get('/portfolio')).then((r) => r.data),
  update: (body) => unwrap(api.put('/portfolio', body)).then((r) => r.data),
  uploadResume: (file, onProgress) => {
    const form = new FormData();
    form.append('resume', file);
    return unwrap(api.post('/portfolio/resume', form, {
      onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
    })).then((r) => r.data);
  },
};

export const testimonialService = {
  list: (params) => unwrap(api.get('/testimonials', { params })).then((r) => r.data),
  submit: (body) => unwrap(api.post('/testimonials/submit', body)),
  create: (body) => unwrap(api.post('/testimonials', body)),
  update: (id, body) => unwrap(api.put(`/testimonials/${id}`, body)),
  setStatus: (id, status) => unwrap(api.patch(`/testimonials/${id}/status`, { status })).then((r) => r.data),
  remove: (id) => unwrap(api.delete(`/testimonials/${id}`)),
};

export const dashboardService = {
  stats: () => unwrap(api.get('/admin/dashboard/stats')).then((r) => r.data),
  activity: () => unwrap(api.get('/admin/dashboard/recent-activity')).then((r) => r.data),
};

/* ---------- uploads ---------- */
export const IMAGE_MAX = 4 * 1024 * 1024;
export const VIDEO_MAX = 500 * 1024 * 1024;
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska', 'video/x-msvideo'];
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateFile(file, kind) {
  if (kind === 'image') {
    if (!IMAGE_TYPES.includes(file.type)) return 'Use a JPG, PNG or WebP image.';
    if (file.size > IMAGE_MAX) return 'Image is too large. Maximum size is 4 MB.';
  } else {
    if (!VIDEO_TYPES.includes(file.type)) return 'Use an MP4, MOV, WebM, MKV or AVI video.';
    if (file.size > VIDEO_MAX) return 'Video is too large. Maximum size is 500 MB.';
  }
  return null;
}

const postImage = (endpoint, file, onProgress, signal) => {
  const form = new FormData();
  form.append('image', file);
  return api.post(endpoint, form, {
    signal,
    onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
  }).then(({ data }) => data.data);
};

/** Image upload through the API (multer → Cloudinary or DB). Returns { url, publicId }. */
export const uploadImage = (file, onProgress, signal) => postImage('/videos/upload/image', file, onProgress, signal);

/** Public testimonial client photo upload (rate-limited). */
export const uploadTestimonialImage = (file, onProgress, signal) => postImage('/testimonials/upload-image', file, onProgress, signal);

/** Videos use Cloudinary when configured, otherwise send small chunks to the API. */
export async function uploadVideo(file, onProgress, signal) {
  let s;
  try {
    const { data: sig } = await api.get('/videos/upload/signature', { params: { resourceType: 'video' }, signal });
    s = sig.data;
  } catch (err) {
    if (err.response?.status !== 503) throw err;
    const chunkSize = 3 * 1024 * 1024;
    const count = Math.ceil(file.size / chunkSize);
    const { data: init } = await api.post('/videos/upload/video/init', {
      filename: file.name, size: file.size, contentType: file.type, chunks: count,
    }, { signal });
    const uploadId = init.data.uploadId;
    try {
      for (let index = 0; index < count; index += 1) {
        const form = new FormData();
        form.append('chunk', file.slice(index * chunkSize, Math.min((index + 1) * chunkSize, file.size)), file.name);
        await api.put(`/videos/upload/video/${uploadId}/chunks/${index}`, form, {
          signal,
          onUploadProgress: (e) => e.total && onProgress?.(Math.min(99, Math.round(((index * chunkSize + e.loaded) / file.size) * 100))),
        });
      }
      const { data } = await api.post(`/videos/upload/video/${uploadId}/complete`, {}, { signal });
      onProgress?.(100);
      return data.data;
    } catch (err) {
      if (!signal?.aborted) api.delete(`/uploads/${uploadId}`).catch(() => {});
      throw err;
    }
  }
  const url = `https://api.cloudinary.com/v1_1/${s.cloudName}/video/upload`;
  const buildForm = (blob) => {
    const f = new FormData();
    f.append('file', blob);
    f.append('api_key', s.apiKey);
    f.append('timestamp', s.timestamp);
    f.append('signature', s.signature);
    f.append('folder', s.folder);
    return f;
  };

  const CHUNK = 20 * 1024 * 1024;
  let result;
  if (file.size <= 90 * 1024 * 1024) {
    ({ data: result } = await axios.post(url, buildForm(file), {
      signal,
      onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
    }));
  } else {
    const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let sent = 0;
    for (let start = 0; start < file.size; start += CHUNK) {
      const end = Math.min(start + CHUNK, file.size);
      const res = await axios.post(url, buildForm(file.slice(start, end)), {
        signal,
        headers: { 'X-Unique-Upload-Id': uploadId, 'Content-Range': `bytes ${start}-${end - 1}/${file.size}` },
        onUploadProgress: (e) => onProgress?.(Math.min(99, Math.round(((sent + e.loaded) / file.size) * 100))),
      });
      sent += end - start;
      result = res.data;
    }
  }
  onProgress?.(100);
  return { url: result.secure_url, publicId: result.public_id, duration: result.duration };
}
