/**
 * Shared DOM, formatting and animation helpers used across modules.
 */

export const $ = (selector, scope = document) => scope.querySelector(selector);
export const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

/** Respect the visitor's reduced-motion preference everywhere. */
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Arabic-Indic digits with thousands separators. */
export const ar = (n) => Math.round(n).toLocaleString('ar-EG');

/** Re-run Lucide after injecting markup that contains data-lucide icons. */
export const icons = () => {
  if (window.lucide) window.lucide.createIcons();
};

/** Normalise Arabic-Indic digits so validation can count Latin digits. */
export const toLatinDigits = (value) =>
  value.replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

/** Currency label used by the impact simulator. */
export const money = (value) => `${ar(value)} ج`;

/**
 * Render a loyalty stamp row.
 * @param {HTMLElement} el
 * @param {number} filled
 * @param {number} total
 */
export function renderStamps(el, filled, total = 10) {
  if (!el) return;
  el.innerHTML = Array.from({ length: total }, (_, i) => {
    const on = i < filled;
    return `<span class="stamp${on ? ' on' : ''}">${on ? '<i data-lucide="coffee"></i>' : ''}</span>`;
  }).join('');
  el.setAttribute('aria-label', `${ar(filled)} من ${ar(total)} أختام`);
}

/**
 * Animate a number from a starting value to a target value.
 * Cancels any animation already running on the same element.
 * @param {HTMLElement} el
 * @param {number} from
 * @param {number} to
 * @param {{format?: (n: number) => string, duration?: number, onDone?: () => void}} options
 */
export function animateNumber(el, from, to, { format = ar, duration = 600, onDone } = {}) {
  if (!el) return;
  if (el._countRaf) cancelAnimationFrame(el._countRaf);
  if (RM) {
    el.textContent = format(to);
    if (onDone) onDone();
    return;
  }
  const started = performance.now();
  const tick = (now) => {
    const progress = Math.min(1, (now - started) / duration);
    el.textContent = format(from + (to - from) * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) {
      el._countRaf = requestAnimationFrame(tick);
    } else {
      el._countRaf = null;
      if (onDone) onDone();
    }
  };
  el._countRaf = requestAnimationFrame(tick);
}
