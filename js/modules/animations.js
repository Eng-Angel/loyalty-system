/**
 * Scroll reveal and hero parallax effects.
 */

import { $, $$, RM } from './utilities.js';

export function initRevealOnScroll() {
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }
    }),
    { threshold: 0.12 }
  );

  $$('.rv, #journey').forEach((el) => observer.observe(el));
}

export function initHeroParallax() {
  const stage = $('.stage');
  if (!stage || RM || !matchMedia('(pointer: fine)').matches) return;

  stage.addEventListener('pointermove', (event) => {
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    $$('.layer', stage).forEach((layer) => {
      const depth = Number(layer.dataset.depth);
      layer.style.transform = `translate(${x * -16 * depth}px,${y * -16 * depth}px)`;
    });
  });

  stage.addEventListener('pointerleave', () => {
    $$('.layer', stage).forEach((layer) => { layer.style.transform = ''; });
  });
}
