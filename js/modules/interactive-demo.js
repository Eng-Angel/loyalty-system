/**
 * Interactive loyalty card demo: visits, bonus offer, rewards, voucher.
 */

import { $, $$, RM, ar, icons, renderStamps, animateNumber } from './utilities.js';
import { REWARDS } from '../data/content.js';

const TIERS = [
  [0, 'فضي', 1000],
  [1000, 'ذهبي', 2500],
  [2500, 'بلاتيني', null],
];

const initialState = () => ({
  pts: 640,
  stamps: 6,
  hist: [
    ['زيارة · فرع المعادي', '+٨٠'],
    ['زيارة · فرع الزمالك', '+٨٠'],
    ['انضمام للبرنامج', '+١٠٠'],
  ],
});

let state = initialState();
let selected = null;
let multiplier = 1;
let toastTimer = null;

function renderDemo(bump) {
  const points = $('#pts');
  points.textContent = ar(state.pts);
  if (bump && !RM) {
    points.classList.remove('bump');
    void points.offsetWidth;
    points.classList.add('bump');
  }

  renderStamps($('#stamps'), state.stamps);

  const tier = TIERS.filter((t) => state.pts >= t[0]).pop();
  $('#tier').textContent = tier[1];
  $('#tierBar').style.width = (tier[2] ? Math.min(100, ((state.pts - tier[0]) / (tier[2] - tier[0])) * 100) : 100) + '%';
  $('#tierTxt').textContent =
    (tier[2] ? `باقي ${ar(tier[2] - state.pts)} نقطة على المستوى التالي` : 'وصلت لأعلى مستوى') +
    ` · ${ar(10 - state.stamps)} أختام على مشروب مجاني`;

  $('#rewards').innerHTML = REWARDS.map((reward) => {
    const affordable = state.pts >= reward.cost;
    return `<button type="button" class="rw" aria-pressed="${selected === reward.id}" data-id="${reward.id}" ${affordable ? '' : 'disabled'}>` +
      `<span class="ic"><i data-lucide="${reward.icon}"></i></span>` +
      `<span><b>${reward.name}</b><small>${affordable ? reward.desc : `ينقصك ${ar(reward.cost - state.pts)} نقطة`}</small></span>` +
      `<span class="cost">${ar(reward.cost)}</span>` +
      `<span class="chk"><i data-lucide="check"></i></span></button>`;
  }).join('');

  $$('#rewards .rw').forEach((button) => {
    button.onclick = () => {
      selected = selected === button.dataset.id ? null : button.dataset.id;
      renderDemo();
      $(`#rewards [data-id="${button.dataset.id}"]`).focus();
    };
  });

  const redeemButton = $('#redeemBtn');
  const reward = REWARDS.find((r) => r.id === selected);
  redeemButton.disabled = !reward;
  redeemButton.textContent = reward ? `استبدل «${reward.name}» · ${ar(reward.cost)} نقطة` : 'اختر مكافأة';

  $('#hist').innerHTML = state.hist.map((entry) =>
    `<li><span>${entry[0]}</span><span class="${entry[1][0] === '+' ? 'plus' : 'minus'}">${entry[1]}</span></li>`
  ).join('');

  icons();
}

function showToast(title, subtitle) {
  $('#ptoastT').textContent = title;
  $('#ptoastS').textContent = subtitle;
  const toast = $('#ptoast');
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/** Animate the card balance, then bump it to draw the eye. */
function countTo(from, to) {
  state.pts = to;
  renderDemo(false);
  animateNumber($('#pts'), from, to, {
    duration: 650,
    onDone: () => {
      if (RM) return;
      const points = $('#pts');
      points.classList.remove('bump');
      void points.offsetWidth;
      points.classList.add('bump');
    },
  });
}

function addVisit() {
  const earned = 80 * multiplier;
  const from = state.pts;
  state.stamps += 1;
  let extra = '';

  if (state.stamps >= 10) {
    state.stamps = 0;
    state.hist.unshift(['اكتمال بطاقة الأختام · مشروب مجاني', '+١']);
    extra = ' · اكتملت الأختام!';
  }

  state.hist.unshift(['زيارة · فرع المعادي' + (multiplier > 1 ? ' (نقاط مضاعفة)' : ''), '+' + ar(earned)]);
  multiplier = 1;
  showToast(`+${ar(earned)} نقطة`, 'تم تسجيل زيارتك' + extra);
  countTo(from, from + earned);
}

function addBonus() {
  multiplier = 2;
  showToast('نقاط مضاعفة على زيارتك الجاية', 'عرض من محمصة الحي · صالح لحد الخميس');
}

function resetDemo() {
  state = initialState();
  selected = null;
  multiplier = 1;
  renderDemo(true);
  showToast('تمت إعادة التجربة', 'الرصيد رجع لـ ٦٤٠ نقطة');
}

function buildVoucherQr(code) {
  const finder = (x, y) => {
    for (const [ox, oy] of [[0, 0], [6, 0], [0, 6]]) {
      const dx = x - ox;
      const dy = y - oy;
      if (dx >= 0 && dx < 3 && dy >= 0 && dy < 3) return !(dx === 1 && dy === 1) ? 1 : 2;
    }
    return 0;
  };
  return Array.from({ length: 81 }, (_, i) => {
    const x = i % 9;
    const y = Math.floor(i / 9);
    const on = finder(x, y) ? true : (code.charCodeAt(i % 6) * (i + 7)) % 5 < 2;
    return `<i class="${on ? '' : 'o'}"></i>`;
  }).join('');
}

function redeem() {
  const reward = REWARDS.find((r) => r.id === selected);
  if (!reward) return;

  const from = state.pts;
  state.hist.unshift(['استبدال · ' + reward.name, '−' + ar(reward.cost)]);
  selected = null;

  const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  $('#vCode').textContent = code.slice(0, 3) + ' ' + code.slice(3);
  $('#vS').textContent = reward.name;
  $('#qr').innerHTML = buildVoucherQr(code);

  countTo(from, from - reward.cost);
  $('#voucher').classList.add('show');
  setTimeout(() => $('#vClose').focus(), 50);
}

/** Close the voucher dialog (also called from the global Escape handler). */
export function closeVoucher() {
  const voucher = $('#voucher');
  if (!voucher || !voucher.classList.contains('show')) return;
  voucher.classList.remove('show');
  showToast('تم الاستبدال بنجاح', 'استمتع بمكافأتك');
  $('#redeemBtn').focus();
}

export function initDemo() {
  if (!$('#demoScreen')) return;

  renderStamps($('#heroStamps'), 8);
  renderStamps($('#miniStamps'), 6);

  $('#addVisit').addEventListener('click', addVisit);
  $('#addBonus').addEventListener('click', addBonus);
  $('#resetDemo').addEventListener('click', resetDemo);
  $('#redeemBtn').addEventListener('click', redeem);
  $('#vClose').addEventListener('click', closeVoucher);

  $$('.app-tabs button').forEach((button) => {
    button.addEventListener('click', () => {
      $$('.app-tabs button').forEach((other) => other.setAttribute('aria-selected', String(other === button)));
      $('#p-rewards').hidden = button.dataset.tab !== 'rewards';
      $('#p-history').hidden = button.dataset.tab !== 'history';
    });
  });

  renderDemo();
}
