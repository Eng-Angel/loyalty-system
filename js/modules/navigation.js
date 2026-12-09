/**
 * Sticky header, mobile menu and active-section navigation.
 */

import { $, $$ } from './utilities.js';

let mobileMenu = null;
let menuButton = null;

function setMenu(open) {
  if (!mobileMenu || !menuButton) return;
  mobileMenu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  (open ? $('#menuClose') : menuButton).focus({ preventScroll: true });
}

export const closeMenu = () => setMenu(false);

export const isMenuOpen = () => Boolean(mobileMenu && mobileMenu.classList.contains('open'));

export function initNavigation() {
  const nav = $('#nav');
  if (!nav) return;

  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  mobileMenu = $('#mobileMenu');
  menuButton = $('#menuBtn');

  if (mobileMenu && menuButton) {
    $('#menuClose').addEventListener('click', () => setMenu(false));
    menuButton.addEventListener('click', () => setMenu(true));
    $$('#mobileMenu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  // Highlight the section currently in the middle of the viewport.
  const links = $$('.nav-links a');
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id));
      }
    }),
    { rootMargin: '-45% 0px -50% 0px' }
  );
  links.forEach((link) => {
    const section = $(link.getAttribute('href'));
    if (section) observer.observe(section);
  });
}
