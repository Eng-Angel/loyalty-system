/**
 * Application entry point: initialise every page module.
 */

import { $, $$, ar, icons } from './modules/utilities.js';
import { BRAND } from './data/content.js';
import { initNavigation, closeMenu, isMenuOpen } from './modules/navigation.js';
import { initRevealOnScroll, initHeroParallax } from './modules/animations.js';
import { initDemo, closeVoucher } from './modules/interactive-demo.js';
import { initDashboard } from './modules/dashboard.js';
import { initIndustries } from './modules/industries.js';
import { initPricing } from './modules/pricing.js';
import { initCalculator } from './modules/calculator.js';
import { initConsultationForm } from './modules/consultation-form.js';

// Single source of truth for the brand name.
$$('[data-brand]').forEach((el) => { el.textContent = BRAND; });

initNavigation();
initRevealOnScroll();
initHeroParallax();
initDemo();
initDashboard();
initIndustries();
initPricing();
initCalculator();
initConsultationForm();

addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (isMenuOpen()) closeMenu();
  closeVoucher();
});

$('#yr').textContent = ar(new Date().getFullYear()).replace(/٬/g, '');

icons();
addEventListener('load', icons);
