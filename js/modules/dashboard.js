/**
 * Business dashboard demo: KPIs, activity chart, rewards chart, tabs.
 * All values are illustrative demo data.
 */

import { $, $$, RM, ar, icons, animateNumber } from './utilities.js';
import { DASHBOARD_KPIS, DASHBOARD_KPI_LABELS, DASHBOARD_DAYS, DASHBOARD_CUSTOMERS } from '../data/content.js';

const TITLES = { overview: 'نظرة عامة', customers: 'العملاء', campaigns: 'الحملات', branches: 'الفروع' };

let period = 30;
let dashboardReady = false;

/** Deterministic pseudo-random generator so the demo chart is stable per period. */
const seededRandom = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const SERIES = {};
[7, 30, 90].forEach((days) => {
  const random = seededRandom(days * 97 + 11);
  const count = days === 90 ? 13 : days;
  const base = days === 90 ? 960 : days === 7 ? 150 : 140;
  const visits = Array.from({ length: count }, (_, i) => Math.round(base + i * (base * 0.012) + (random() - 0.5) * base * 0.28));
  SERIES[days] = {
    visits,
    redemptions: visits.map((value) => Math.round(value * (0.15 + random() * 0.08))),
  };
});

const pointLabel = (i) => (period === 7 ? DASHBOARD_DAYS[i] : period === 90 ? 'الأسبوع ' + ar(i + 1) : 'يوم ' + ar(i + 1));

function renderKpis() {
  $('#kpis').innerHTML = DASHBOARD_KPIS[period].map((kpi, i) =>
    `<div class="kpi"><small><i data-lucide="${DASHBOARD_KPI_LABELS[i][0]}"></i>${DASHBOARD_KPI_LABELS[i][1]}</small>` +
    `<div class="v num">٠</div><div class="d ${kpi[1][0] === '−' ? 'neg' : ''}">${kpi[1]} عن الفترة السابقة</div></div>`
  ).join('');

  $$('#kpis .v').forEach((value, i) => {
    animateNumber(value, 0, DASHBOARD_KPIS[period][i][0], {
      duration: 800,
      format: (n) => ar(n) + DASHBOARD_KPI_LABELS[i][2],
    });
  });
}

function renderChart() {
  const data = SERIES[period];
  const W = 600;
  const H = 200;
  const P = 14;
  const n = data.visits.length;
  const max = Math.max(...data.visits) * 1.12;

  // RTL: time flows from right to left.
  const X = (i) => W - (P + (i * (W - P * 2)) / (n - 1));
  const Y = (v) => H - P - (v / max) * (H - P * 2);
  const path = (values) => values.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  const linePath = path(data.visits);

  $('#chartSub').textContent = period === 90 ? 'زيارات مسجلة أسبوعياً' : 'زيارات مسجلة يومياً';

  $('#chart').innerHTML =
    `<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#3E6352" stop-opacity=".22"/><stop offset="1" stop-color="#3E6352" stop-opacity="0"/></linearGradient></defs>` +
    `<g class="grid">${[0, 1, 2, 3].map((i) =>
      `<line x1="${P}" x2="${W - P}" y1="${P + (i * (H - P * 2)) / 3}" y2="${P + (i * (H - P * 2)) / 3}"/>`
    ).join('')}</g>` +
    `<path class="area" d="${linePath}L${X(n - 1)} ${H - P}L${X(0)} ${H - P}Z"/>` +
    `<path class="line" id="ln" d="${linePath}"/>` +
    `<path class="line2" d="${path(data.redemptions)}"/>` +
    `<line class="hl" id="hl" y1="${P}" y2="${H - P}"/>` +
    `<rect class="hit" x="0" y="0" width="${W}" height="${H}" id="hit"/>`;

  $('#axis').innerHTML = [0, Math.floor((n - 1) / 2), n - 1].map((i) => `<span>${pointLabel(i)}</span>`).join('');

  const line = $('#ln');
  if (!RM) {
    line.style.strokeDasharray = '2000';
    line.style.strokeDashoffset = '2000';
    line.getBoundingClientRect();
    line.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.22,.8,.24,1)';
    line.style.strokeDashoffset = '0';
  }

  const hit = $('#hit');
  const tip = $('#tip');
  const wrap = $('#chartWrap');
  const head = $('#hd');

  const showPoint = (event) => {
    const rect = wrap.getBoundingClientRect();
    const sx = ((event.clientX - rect.left) / rect.width) * W;
    let i = Math.round((W - P - sx) / ((W - P * 2) / (n - 1)));
    i = Math.max(0, Math.min(n - 1, i));

    const px = (X(i) / W) * rect.width;
    const py = (Y(data.visits[i]) / H) * rect.height;

    $('#hl').setAttribute('x1', X(i));
    $('#hl').setAttribute('x2', X(i));
    $('#hl').style.opacity = 0.25;
    head.style.left = px + 'px';
    head.style.top = py + 'px';
    head.style.opacity = 1;

    tip.textContent = `${pointLabel(i)} · ${ar(data.visits[i])} زيارة · ${ar(data.redemptions[i])} استبدال`;
    tip.style.opacity = 1;
    const tipWidth = tip.offsetWidth;
    tip.style.left = Math.max(0, Math.min(rect.width - tipWidth, px - tipWidth / 2)) + 'px';
    tip.style.top = Math.max(-30, py - 44) + 'px';
  };

  const hidePoint = () => {
    tip.style.opacity = 0;
    $('#hl').style.opacity = 0;
    head.style.opacity = 0;
  };

  hit.addEventListener('pointermove', showPoint);
  hit.addEventListener('pointerdown', showPoint);
  hit.addEventListener('pointerleave', hidePoint);

  const returning = DASHBOARD_KPIS[period][1][0];
  $('#donutA').setAttribute('stroke-dasharray', `${3.016 * returning} 302`);
  $('#donutT').textContent = ar(returning) + '٪';
  $('#dlA').textContent = ar(returning) + '٪';
  $('#dlB').textContent = ar(100 - returning) + '٪';

  $('#topRewards').innerHTML = [['مشروب مجاني', 46], ['حلى مع الطلب', 31], ['خصم البن', 23]].map((entry) =>
    `<div><div class="lbl"><span>${entry[0]}</span><b>${ar(entry[1])}٪</b></div><div class="bar"><i style="width:0" data-w="${entry[1] * 2}"></i></div></div>`
  ).join('');

  $('#branchBars').innerHTML = [['فرع المعادي', 0.42], ['فرع الزمالك', 0.35], ['فرع التجمع', 0.23]].map((branch) =>
    `<div><div class="lbl"><span>${branch[0]}</span><b>${ar(DASHBOARD_KPIS[period][2][0] * branch[1])} زيارة</b></div><div class="bar"><i style="width:0" data-w="${(branch[1] / 0.42) * 100}"></i></div></div>`
  ).join('');

  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('#dashboard .bar i').forEach((bar) => { bar.style.width = bar.dataset.w + '%'; });
  }));

  const scale = period / 30;
  $('#campCards').innerHTML = [
    ['نقاط مضاعفة الخميس', 420 * scale, 'عميل استخدم العرض'],
    ['وحشتنا', 96 * scale, 'عميل استلم الرسالة'],
    ['عيد ميلاد سعيد', 38 * scale, 'مكافأة اتبعتت'],
  ].map((card) => `<div class="panel"><p>${card[0]}</p><div class="v num">${ar(card[1])}</div><p>${card[2]}</p></div>`).join('');

  $('#funnel').innerHTML = [
    ['استلموا الرسالة', 100, 96],
    ['فتحوا البطاقة', 64, 61],
    ['رجعوا وزاروا', 28, 27],
  ].map((row) => `<div style="width:${row[1]}%"><span>${row[0]}</span><b class="num">${ar(row[2] * scale)}</b></div>`).join('');
}

export function initDashboard() {
  const app = $('.app');
  if (!app) return;

  $('#custRows').innerHTML = DASHBOARD_CUSTOMERS.map((customer) =>
    `<tr><td><span class="who"><span class="av">${customer[0][0]}</span>${customer[0]}</span></td>` +
    `<td>${customer[1]}</td><td class="num">${ar(customer[2])}</td><td class="num">${ar(customer[3])}</td>` +
    `<td><span class="pill ${customer[5]}">${customer[4]}</span></td></tr>`
  ).join('');

  $$('.side-nav button').forEach((button) => {
    button.addEventListener('click', () => {
      $$('.side-nav button').forEach((other) => other.setAttribute('aria-selected', String(other === button)));
      $$('.view').forEach((view) => view.classList.toggle('on', view.dataset.v === button.dataset.view));
      $('#viewTitle').textContent = TITLES[button.dataset.view];
      renderChart();
    });
  });

  $$('.seg button').forEach((button) => {
    button.addEventListener('click', () => {
      $$('.seg button').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      period = Number(button.dataset.period);
      renderKpis();
      renderChart();
      icons();
    });
  });

  new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !dashboardReady) {
      dashboardReady = true;
      renderKpis();
      renderChart();
      icons();
    }
  }, { threshold: 0.15 }).observe(app);
}
