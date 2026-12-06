import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import Portfolio from '../models/Portfolio.model.js';
import cloudinary, { deleteAsset, isCloudinaryConfigured } from '../library/cloudinary.js';
import { canStoreUploadsLocally } from '../middleware/upload.middleware.js';
import { ApiError, asyncHandler, defaultPortfolio } from '../utils/helper.js';

const getOrCreate = async () => (await Portfolio.findOne()) || Portfolio.create(defaultPortfolio);

export const getPortfolio = asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await getOrCreate() });
});

const EDITABLE = ['name', 'title', 'logo', 'logoPublicId', 'lightLogo', 'lightLogoPublicId', 'darkLogo', 'darkLogoPublicId', 'heroHeadline', 'heroHighlight', 'heroDescription', 'heroPrimaryCta', 'heroSecondaryCta', 'heroSpecialties', 'heroShowcaseVideo', 'heroShowcaseVideoPublicId', 'about', 'achievements', 'yearsExperience', 'projectsCompleted', 'profileImage', 'profileImagePublicId', 'resumeUrl', 'resumePublicId', 'email', 'whatsapp', 'socialLinks', 'services', 'skills', 'experience'];

export const uploadResumeFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose a PDF resume to upload');
  if (isCloudinaryConfigured()) {
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ public_id: `fazal-hadi/resumes/${randomUUID()}.pdf`, resource_type: 'raw' }, (err, uploaded) => (err ? reject(err) : resolve(uploaded)));
      stream.end(req.file.buffer);
    });
    return res.status(201).json({ success: true, data: { url: result.secure_url, publicId: result.public_id } });
  }
  if (!canStoreUploadsLocally()) throw new ApiError(503, 'Resume uploads need Cloudinary outside local development');
  const filename = `${randomUUID()}.pdf`;
  const uploadDir = fileURLToPath(new URL('../uploads/', import.meta.url));
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), req.file.buffer);
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.status(201).json({ success: true, data: { url: `${baseUrl}/uploads/${filename}`, publicId: `local:${filename}` } });
});

export const updatePortfolio = asyncHandler(async (req, res) => {
  const portfolio = await getOrCreate();
  const data = Object.fromEntries(EDITABLE.filter((k) => req.body[k] !== undefined).map((k) => [k, req.body[k]]));

  for (const [key, value] of Object.entries(data.socialLinks || {})) {
    if (value && !/^https?:\/\//i.test(value)) throw new ApiError(422, `${key} link must start with http:// or https://`);
  }
  if (data.whatsapp) {
    const digits = String(data.whatsapp).replace(/\D/g, '');
    if (/^03\d{9}$/.test(digits)) {
      data.whatsapp = `92${digits.slice(1)}`;
    } else if (!/^\d{8,15}$/.test(digits) && !/^\d+X+$/i.test(data.whatsapp)) {
      throw new ApiError(422, 'WhatsApp number must be digits with country code, e.g. 923001234567');
    } else if (/^\d{8,15}$/.test(digits)) {
      data.whatsapp = digits;
    }
  }
  if (data.profileImagePublicId !== undefined && portfolio.profileImagePublicId && portfolio.profileImagePublicId !== data.profileImagePublicId) {
    await deleteAsset(portfolio.profileImagePublicId, 'image');
  }
  if (data.resumePublicId !== undefined && portfolio.resumePublicId && portfolio.resumePublicId !== data.resumePublicId) {
    await deleteAsset(portfolio.resumePublicId, 'raw');
  }
  if (data.logoPublicId !== undefined && portfolio.logoPublicId && portfolio.logoPublicId !== data.logoPublicId) {
    await deleteAsset(portfolio.logoPublicId, 'image');
  }
  for (const idKey of ['lightLogoPublicId', 'darkLogoPublicId']) {
    if (data[idKey] !== undefined && portfolio[idKey] && portfolio[idKey] !== data[idKey]) {
      await deleteAsset(portfolio[idKey], 'image');
    }
  }
  if (data.heroShowcaseVideoPublicId !== undefined && portfolio.heroShowcaseVideoPublicId && portfolio.heroShowcaseVideoPublicId !== data.heroShowcaseVideoPublicId) {
    await deleteAsset(portfolio.heroShowcaseVideoPublicId, 'video');
  }
  portfolio.set(data);
  await portfolio.save();
  res.json({ success: true, data: portfolio });
});
