/**
 * Business impact calculator (illustrative estimate).
 */

import { $, ar, money, animateNumber } from './utilities.js';

export function initCalculator() {
  const sliders = ['Cust', 'Ticket', 'Lift', 'Days'].map((key) => $('#s' + key));
  if (sliders.some((slider) => !slider)) return;

  const displayed = {};

  function animateOutput(el, to, format) {
    const from = displayed[el.id] ?? 0;
    displayed[el.id] = to;
    animateNumber(el, from, to, { format, duration: 500 });
  }

  function update() {
    const [customers, ticket, lift, days] = sliders.map((slider) => Number(slider.value));

    sliders.forEach((slider) => {
      slider.style.setProperty('--p', ((slider.value - slider.min) / (slider.max - slider.min)) * 100 + '%');
    });

    $('#oCust').textContent = ar(customers);
    $('#oTicket').textContent = ar(ticket) + ' ج';
    $('#oLift').textContent = ar(lift) + '٪';
    $('#oDays').textContent = ar(days);

    const base = customers * days * ticket;
    const extra = (base * lift) / 100;
    const visits = (customers * days * lift) / 100;

    animateOutput($('#rMonth'), extra, ar);
    $('#rVisits').textContent = `≈ ${ar(visits)} زيارة إضافية شهرياً من عملاء حاليين`;
    animateOutput($('#rLow'), extra / 2, money);
    animateOutput($('#rMid'), extra, money);
    animateOutput($('#rYear'), extra * 12, money);
    $('#rMidL').textContent = ar(lift) + '٪ تحسّن';

    $('#cNow').textContent = money(base);
    $('#cNew').textContent = money(base + extra);
    $('#bNow').style.width = (base / (base + extra)) * 100 + '%';
    $('#bNew').style.width = '100%';
  }

  sliders.forEach((slider) => slider.addEventListener('input', update));
  update();
}
