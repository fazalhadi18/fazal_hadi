import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Fazal Hadi' },
    title: { type: String, default: 'Video Editor & Motion Designer' },
    logo: { type: String, default: '' },
    logoPublicId: { type: String, default: '' },
    lightLogo: { type: String, default: '' },
    lightLogoPublicId: { type: String, default: '' },
    darkLogo: { type: String, default: '' },
    darkLogoPublicId: { type: String, default: '' },
    heroHeadline: { type: String, default: 'Turning raw footage into' },
    heroHighlight: { type: String, default: 'stories that move.' },
    heroDescription: { type: String, default: 'Thoughtful editing, cinematic color, and motion design that make every frame count.' },
    heroPrimaryCta: { type: String, default: 'Explore my work' },
    heroSecondaryCta: { type: String, default: 'Let’s work together' },
    heroSpecialties: { type: [String], default: ['Video editing', 'Motion design', 'Color grading'] },
    heroShowcaseVideo: { type: String, default: '' },
    heroShowcaseVideoPublicId: { type: String, default: '' },
    about: { type: String, default: '' },
    aboutSecondary: {
      type: String,
      default: 'I treat every edit as storytelling first and software second: find the emotion in the footage, build rhythm with cuts and sound, then polish with color and motion.',
    },
    achievements: [String],
    yearsExperience: { type: Number, default: 0 },
    projectsCompleted: { type: Number, default: 0 },
    profileImage: { type: String, default: '' },
    profileImagePublicId: { type: String, default: '' },
    resumeUrl: { type: String, default: '' },
    resumePublicId: { type: String, default: '' },
    email: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
      linkedin: { type: String, default: '' },
    },
    services: [{ title: String, description: String, icon: { type: String, default: 'film' } }],
    skills: [{ name: String, icon: { type: String, default: 'premiere' }, level: { type: Number, min: 0, max: 100, default: 80 } }],
    experience: [{ company: String, role: String, duration: String, description: String, achievements: [String] }],
  },
  { timestamps: true }
);

export default mongoose.models.Portfolio || mongoose.model('Portfolio', portfolioSchema);
