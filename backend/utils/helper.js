import jwt from 'jsonwebtoken';

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const slugify = (s = '') =>
  s.toString().toLowerCase().trim().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const escapeRegex = (s = '') => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const signToken = (admin) =>
  jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const defaultCategories = [
  ['YouTube Videos', 'Long-form edits for YouTube creators and channels.'],
  ['Instagram Reels', 'Short vertical edits made for Instagram.'],
  ['TikTok Videos', 'Fast, trend-aware edits for TikTok.'],
  ['Wedding Videos', 'Wedding films and highlight reels.'],
  ['Cinematic Videos', 'Cinematic storytelling and trailers.'],
  ['Commercial Videos', 'Ads and brand films.'],
  ['Motion Graphics', 'Animated titles, logos and explainers.'],
].map(([name, description]) => ({ name, slug: slugify(name), description }));

// Editable placeholder content. Replace it from Admin → About Me / Services / etc.
export const defaultPortfolio = {
  name: 'Fazal Hadi',
  title: 'Video Editor & Motion Designer',
  logo: '',
  logoPublicId: '',
  heroHeadline: 'Turning raw footage into',
  heroHighlight: 'stories that move.',
  heroDescription: 'Thoughtful editing, cinematic color, and motion design that make every frame count.',
  heroPrimaryCta: 'Explore my work',
  heroSecondaryCta: 'Let’s work together',
  heroSpecialties: ['Video editing', 'Motion design', 'Color grading'],
  about:
    'I am Fazal Hadi, a video editor who cuts raw footage into stories people finish watching. (Placeholder text — edit it from the admin dashboard.)',
  aboutSecondary:
    'I treat every edit as storytelling first and software second: find the emotion in the footage, build rhythm with cuts and sound, then polish with color and motion.',
  achievements: [
    'Edited 100+ videos for creators and brands (placeholder)',
    'Specialist in short-form content with high retention (placeholder)',
  ],
  yearsExperience: 3,
  projectsCompleted: 100,
  profileImage: '',
  email: 'fazalwork101@gmail.com',
  whatsapp: '923348349537',
  socialLinks: { instagram: '', facebook: '', youtube: '', linkedin: '' },
  services: [
    ['Professional Video Editing', 'film', 'Clean, well-paced edits that keep the story clear from the first frame to the last.'],
    ['YouTube Video Editing', 'youtube', 'Hooks, pacing, captions and sound design built for audience retention.'],
    ['Instagram Reels & Shorts', 'instagram', 'Vertical edits with sharp timing, captions and trending audio.'],
    ['TikTok Video Editing', 'tiktok', 'Fast cuts and effects tuned to how TikTok viewers watch.'],
    ['Wedding Video Editing', 'heart', 'Highlight films that preserve the emotion of the day.'],
    ['Cinematic Video Editing', 'film', 'Film-style cuts, grading and sound for trailers and brand films.'],
    ['Color Grading', 'sliders', 'Consistent, mood-driven color that matches your story.'],
    ['Motion Graphics', 'layers', 'Animated titles, lower thirds, logos and explainers.'],
    ['Typography', 'type', 'Custom typography and text treatments for titles, captions, and motion graphics.'],
    ['AI Video Creation', 'cpu', 'Create polished videos with AI-powered generation and editing workflows.'],
    ['Promotional Videos', 'megaphone', 'Short promos that explain an offer and drive action.'],
    ['Commercial Video Editing', 'briefcase', 'Polished ads and product videos for brands.'],
  ].map(([title, icon, description]) => ({ title, icon, description })),
  skills: [
    ['Adobe Premiere Pro', 'premiere', 95],
    ['Adobe After Effects', 'aftereffects', 85],
    ['Adobe Photoshop', 'photoshop', 80],
    ['Adobe Audition', 'audition', 75],
    ['DaVinci Resolve', 'davinci', 85],
    ['CapCut', 'capcut', 90],
  ].map(([name, icon, level]) => ({ name, icon, level })),
  experience: [
    {
      company: 'Your Company or Client (placeholder)',
      role: 'Video Editor',
      duration: '2022 – Present',
      description: 'Describe the work you did here. Edit this from Admin → Experience.',
      achievements: ['Add a measurable result here'],
    },
  ],
};
