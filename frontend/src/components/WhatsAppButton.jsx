import { FaWhatsapp } from 'react-icons/fa';
import { resolveWhatsAppNumber } from '../services/mediaHelpers';

export default function WhatsAppButton({ number }) {
  const n = resolveWhatsAppNumber(number);
  if (!n) return null;
  return (
    <a className="wa-float" href={`https://wa.me/${n}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"><FaWhatsapp /></a>
  );
}
