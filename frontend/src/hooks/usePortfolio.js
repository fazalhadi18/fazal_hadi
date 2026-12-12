import { useEffect, useState } from 'react';
import { portfolioService } from '../services/videoService';
import { useTheme } from '../context/ThemeContext';

// Shown while loading or if the API is unreachable, so the page is never blank.
export const fallbackPortfolio = {
  name: 'Fazal Hadi',
  title: 'Video Editor & Motion Designer',
  logo: '',
  heroHeadline: 'Turning raw footage into',
  heroHighlight: 'stories that move.',
  heroDescription: 'Thoughtful editing, cinematic color, and motion design that make every frame count.',
  heroPrimaryCta: 'Explore my work',
  heroSecondaryCta: 'Let’s work together',
  heroSpecialties: ['Video editing', 'Motion design', 'Color grading'],
  about: 'I am Fazal Hadi, a video editor who cuts raw footage into stories people finish watching.',
  aboutSecondary: 'I treat every edit as storytelling first and software second: find the emotion in the footage, build rhythm with cuts and sound, then polish with color and motion.',
  achievements: [],
  yearsExperience: 3,
  projectsCompleted: 100,
  profileImage: '',
  email: 'fazalwork101@gmail.com',
  whatsapp: '',
  socialLinks: {},
  services: [],
  skills: [],
  experience: [],
};

export default function usePortfolio() {
  const { theme } = useTheme();
  const [portfolio, setPortfolio] = useState(fallbackPortfolio);
  const [state, setState] = useState('loading');
  useEffect(() => {
    portfolioService.get().then((d) => { setPortfolio({ ...fallbackPortfolio, ...d }); setState('ready'); }).catch(() => setState('error'));
  }, []);
  useEffect(() => {
    let icon = document.querySelector('link[rel~="icon"]');
    if (!icon) {
      icon = document.createElement('link');
      icon.rel = 'icon';
      document.head.appendChild(icon);
    }
    icon.href = (theme === 'dark' ? portfolio.darkLogo : portfolio.lightLogo) || `/logo-${theme}.svg`;
  }, [portfolio.logo, portfolio.lightLogo, portfolio.darkLogo, theme]);
  return { portfolio, state };
}
