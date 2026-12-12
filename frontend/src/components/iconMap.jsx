import { FiFilm, FiType, FiCpu, FiYoutube, FiInstagram, FiHeart, FiCamera, FiSliders, FiLayers, FiVolume2, FiBriefcase, FiMonitor, FiScissors, FiZap, FiAperture, FiVideo } from 'react-icons/fi';
import { FaTiktok, FaBullhorn } from 'react-icons/fa';
import { LuAudioLines, LuAudioWaveform, LuBookOpen, LuBuilding, LuCaptions, LuClapperboard, LuMusic, LuPalette, LuScissors, LuWandSparkles } from 'react-icons/lu';
import { SiDavinciresolve } from 'react-icons/si';

// Adobe logos are not in the icon pack, so they are drawn as lettermark badges.
const badge = (letters) =>
  function Badge({ className = '' }) {
    return <span className={`sw-badge ${className}`} aria-hidden="true">{letters}</span>;
  };

export const serviceIcons = {
  'audio-lines': LuAudioLines, type: FiType, cpu: FiCpu, film: FiFilm, building: LuBuilding, 'book-open': LuBookOpen,
  clapperboard: LuClapperboard, scissors: LuScissors, captions: LuCaptions, 'audio-waveform': LuAudioWaveform,
  music: LuMusic, palette: LuPalette, 'wand-sparkles': LuWandSparkles,
  youtube: FiYoutube, instagram: FiInstagram, tiktok: FaTiktok, heart: FiHeart, camera: FiCamera,
  sliders: FiSliders, layers: FiLayers, megaphone: FaBullhorn, briefcase: FiBriefcase, monitor: FiMonitor, video: FiVideo,
};

export const skillIcons = {
  premiere: badge('Pr'), aftereffects: badge('Ae'), photoshop: badge('Ps'), audition: badge('Au'),
  davinci: SiDavinciresolve, capcut: FiScissors, sound: FiVolume2, fast: FiZap, lens: FiAperture,
};

export const serviceIconKeys = Object.keys(serviceIcons);
export const skillIconKeys = Object.keys(skillIcons);
