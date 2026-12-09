/**
 * Industries tabs: switch the illustration and the programme ideas.
 */

import { $, $$, RM, icons } from './utilities.js';
import { INDUSTRIES } from '../data/content.js';

let current = -1;

function showIndustry(index) {
  if (index === current) return;
  current = index;
  const industry = INDUSTRIES[index];

  $$('#indList button').forEach((button) => {
    const selected = Number(button.dataset.i) === index;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });

  const picture = $('#indPic');
  const box = $('#indImg');

  picture.classList.add('swap');
  setTimeout(() => {
    box.classList.remove('failed');
    picture.alt = industry.title;
    picture.src = industry.img;
  }, RM ? 0 : 220);

  $('#indCap').innerHTML = `<i data-lucide="${industry.icon}" style="width:16px;height:16px"></i>${industry.key}`;
  $('#indBody').innerHTML =
    `<div class="fade"><h3>${industry.title}</h3><p>${industry.desc}</p></div>` +
    `<div class="ind-mech fade"><b>أفكار للبرنامج</b><ul>${industry.mechanics.map((idea) => `<li>— ${idea}</li>`).join('')}</ul></div>`;
  icons();
}

export function initIndustries() {
  const list = $('#indList');
  if (!list) return;

  list.innerHTML = INDUSTRIES.map((industry, i) =>
    `<li role="presentation"><button role="tab" aria-selected="false" tabindex="-1" data-i="${i}" aria-controls="indShow">` +
    `<i data-lucide="${industry.icon}" style="width:18px;height:18px"></i>${industry.key}` +
    `<small>${industry.subtitle}</small><i data-lucide="arrow-left" class="go"></i></button></li>`
  ).join('');

  const picture = $('#indPic');
  const box = $('#indImg');
  picture.onerror = () => box.classList.add('failed');
  picture.onload = () => {
    box.classList.remove('failed');
    picture.classList.remove('swap');
  };

  $$('#indList button').forEach((button) => {
    button.addEventListener('click', () => showIndustry(Number(button.dataset.i)));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const next = (current + (event.key === 'ArrowDown' ? 1 : -1) + INDUSTRIES.length) % INDUSTRIES.length;
      showIndustry(next);
      $$('#indList button')[next].focus();
    });
  });

  showIndustry(0);

  // Warm the image cache once the page has settled.
  setTimeout(() => {
    INDUSTRIES.forEach((industry) => {
      const image = new Image();
      image.src = industry.img;
    });
  }, 2500);
}
