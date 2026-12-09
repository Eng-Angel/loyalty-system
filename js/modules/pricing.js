/**
 * Pricing section: keep the long Starter feature list scannable,
 * with an explicit toggle to reveal every included feature.
 */

import { $, $$ } from './utilities.js';

export function initPricing() {
  const button = $('#showStarterFeats');
  const extra = $$('#starterFeats .feat-extra');
  if (!button || !extra.length) return;

  const label = button.querySelector('span');
  extra.forEach((item) => item.classList.add('is-hidden'));

  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    extra.forEach((item) => item.classList.toggle('is-hidden', expanded));
    button.setAttribute('aria-expanded', String(!expanded));
    label.textContent = expanded ? 'إظهار كل المميزات (١٢)' : 'إظهار أقل';
  });
}
