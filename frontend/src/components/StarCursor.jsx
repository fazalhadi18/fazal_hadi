import { useEffect, useRef } from 'react';

const stars = [
  { size: 20, opacity: 1, speed: 1 },
  { size: 17, opacity: 0.86, speed: 0.34 },
  { size: 15, opacity: 0.72, speed: 0.29 },
  { size: 12, opacity: 0.58, speed: 0.24 },
  { size: 10, opacity: 0.44, speed: 0.2 },
  { size: 8, opacity: 0.3, speed: 0.17 },
];

export default function StarCursor() {
  const refs = useRef([]);

  useEffect(() => {
    const pointer = window.matchMedia('(pointer: fine)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!pointer.matches || motion.matches) return undefined;

    const positions = stars.map(() => ({ x: 0, y: 0 }));
    let target = null;
    let frame = 0;

    const animate = () => {
      if (!target) return;
      positions.forEach((position, index) => {
        const destination = index === 0 ? target : positions[index - 1];
        position.x += (destination.x - position.x) * stars[index].speed;
        position.y += (destination.y - position.y) * stars[index].speed;
        const star = refs.current[index];
        if (star) {
          star.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) translate(-50%, -50%) rotate(${index % 2 ? -12 : 12}deg)`;
        }
      });
      frame = window.requestAnimationFrame(animate);
    };

    const move = (event) => {
      if (!target) {
        positions.forEach((position) => {
          position.x = event.clientX;
          position.y = event.clientY;
        });
      }
      target = { x: event.clientX, y: event.clientY };
      document.documentElement.classList.add('has-star-cursor');
      if (!frame) frame = window.requestAnimationFrame(animate);
    };
    const leave = () => {
      target = null;
      document.documentElement.classList.remove('has-star-cursor');
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.cancelAnimationFrame(frame);
      document.documentElement.classList.remove('has-star-cursor');
    };
  }, []);

  return (
    <div className="star-cursor" aria-hidden="true">
      {stars.map((star, index) => (
        <span
          key={index}
          ref={(node) => { refs.current[index] = node; }}
          className="star-cursor__star"
          style={{
            '--star-size': `${star.size}px`,
            '--star-opacity': star.opacity,
            '--star-delay': `${index * 35}ms`,
          }}
        />
      ))}
    </div>
  );
}
