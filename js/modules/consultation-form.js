/**
 * Consultation questionnaire: five steps, validation, review and recommendation.
 * Answers stay in memory only; nothing is stored on the device.
 */

import { $, $$, toLatinDigits, icons } from './utilities.js';
import { CONSULT_LABELS } from '../data/content.js';
import { buildWhatsAppMessage, buildWhatsAppUrl, openWhatsApp } from './whatsapp.js';

const STORAGE_KEY = 'loyalty_consult_v1';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FIELDS = ['bName', 'bType', 'bBranches', 'bVolume', 'cName', 'cPhone', 'cEmail', 'cNotes'];

const answers = { challenges: [], needs: [] };
let step = 0;
let steps = [];

const value = (id) => $('#' + id).value.trim();

function setFieldValidity(id, valid) {
  const field = $('#' + id);
  field.closest('.f').classList.toggle('err', !valid);
  if (valid) field.removeAttribute('aria-invalid');
  else field.setAttribute('aria-invalid', 'true');
  return valid;
}

export function validate(s) {
  let first = null;
  const check = (id, condition) => {
    if (!setFieldValidity(id, condition)) first = first || id;
  };

  if (s === 0) {
    ['bName', 'bType', 'bBranches', 'bVolume'].forEach((id) => check(id, value(id).length > 0));
  }

  if (s === 1 || s === 2) {
    const key = s === 1 ? 'challenges' : 'needs';
    if (!answers[key].length) {
      $('#err-' + key).classList.add('show');
      $('.chip', steps[s]).focus();
      return false;
    }
  }

  if (s === 3) {
    check('cName', value('cName').length >= 2);
    const digits = toLatinDigits(value('cPhone')).replace(/\D/g, '');
    check('cPhone', digits.length >= 8 && digits.length <= 15);
    const email = value('cEmail');
    check('cEmail', !email || EMAIL_RE.test(email));
  }

  if (first) {
    $('#' + first).focus();
    return false;
  }
  return true;
}

function renderReview() {
  const show = (id) => value(id) || '—';
  const rows = [
    ['اسم النشاط', show('bName'), 0],
    ['نوع النشاط', show('bType'), 0],
    ['الفروع', show('bBranches'), 0],
    ['العملاء يومياً', show('bVolume'), 0],
    ['التحديات', answers.challenges.map((x) => CONSULT_LABELS[x]).join('، '), 1],
    ['القدرات المطلوبة', answers.needs.map((x) => CONSULT_LABELS[x]).join('، '), 2],
    ['الاسم', show('cName'), 3],
    ['الموبايل', show('cPhone'), 3],
    ['البريد', show('cEmail'), 3],
    ['ملاحظات', show('cNotes'), 3],
  ];

  $('#review').innerHTML = rows.map((row) =>
    `<div><dt>${row[0]}</dt><dd></dd><button type="button" data-go="${row[2]}" aria-label="تعديل ${row[0]}">تعديل</button></div>`
  ).join('');

  $$('#review dd').forEach((dd, i) => { dd.textContent = rows[i][1]; });
  $$('#review [data-go]').forEach((button) => {
    button.onclick = () => go(Number(button.dataset.go));
  });
}

function recommend() {
  const type = $('#bType').value;
  const branches = $('#bBranches').value;
  const volume = $('#bVolume').value;
  const challenges = answers.challenges;
  const needs = answers.needs;

  const frequent = ['كافيه', 'محمصة قهوة', 'صالون حلاقة', 'جيم'].includes(type);
  const model = frequent
    ? 'بطاقة أختام بسيطة (مثلاً: كل ١٠ زيارات = مكافأة) مع نقاط إضافية للعروض الخاصة، لأن طبيعة نشاطك قائمة على الزيارات المتكررة.'
    : 'نظام نقاط حسب قيمة الفاتورة مع مستويات للعملاء الأوفى، لأن قيمة الشراء عندك بتختلف من زيارة للتانية.';

  const plan = branches === 'فرع واحد' || !branches
    ? 'بداية مركّزة: فرع واحد، بطاقة رقمية، ومكافأة أو اتنين واضحين، ولوحة تحكم أساسية.'
    : (branches === 'أكثر من ١٠'
      ? 'إعداد مؤسسي: إدارة مركزية للفروع، صلاحيات متقدمة للموظفين، وتقارير مقارنة بين الفروع.'
      : 'إعداد للنمو: بطاقة موحّدة لكل الفروع مع تقرير أداء لكل فرع وصلاحيات للمديرين.');

  const steps_ = [];
  if (challenges.includes('paper')) steps_.push('استبدال الكارت الورقي بكود QR على الكاونتر، ونقل أختام العملاء الحاليين في أول أسبوع.');
  if (challenges.includes('retention')) steps_.push('حملة «وحشتنا» للعملاء اللي غابوا أكتر من ٣٠ يوم.');
  if (challenges.includes('data') || needs.includes('crm') || needs.includes('analytics')) steps_.push('تفعيل ملفات العملاء وتقسيمهم لشرائح (جديد، دائم، غائب) من أول يوم.');
  if (challenges.includes('marketing') || needs.includes('campaigns')) steps_.push('إرسال عروض موجهة لشريحة واحدة بدل خصم عام للكل، ومقارنة النتيجة.');
  if (challenges.includes('offers')) steps_.push('جدولة العروض والكوبونات من لوحة التحكم بتاريخ بداية ونهاية.');
  if (needs.includes('branches') && branches !== 'فرع واحد') steps_.push('ربط كل الفروع ببطاقة واحدة مع تقرير لكل فرع.');
  if (!steps_.length) steps_.push('البدء ببطاقة ولاء رقمية ومكافأة واحدة واضحة، ثم التوسع حسب البيانات.');

  const notes = [];
  if (volume === 'أكثر من ٤٠٠') notes.push('مع حجم العملاء ده، الأفضل تسجيل الزيارة بمسح سريع من الموظف لتقليل الانتظار.');
  if (needs.includes('campaigns')) notes.push('إرسال SMS أو واتساب يحتاج مزوّد رسائل خارجي بتكلفة منفصلة.');

  return { model, plan, steps: steps_, notes };
}

function collectConsultationData() {
  return {
    name: value('cName'),
    phone: value('cPhone'),
    email: value('cEmail'),
    notes: value('cNotes'),
    business: value('bName'),
    type: value('bType'),
    branches: value('bBranches'),
    volume: value('bVolume'),
    challenges: answers.challenges.map((x) => CONSULT_LABELS[x]),
    needs: answers.needs.map((x) => CONSULT_LABELS[x]),
    rec: recommend(),
  };
}

function validateConsultationData(data) {
  const missing = [];
  if (!data.business) missing.push(0);
  if (!data.type) missing.push(0);
  if (!data.branches) missing.push(0);
  if (!data.volume) missing.push(0);
  if (!data.challenges.length) missing.push(1);
  if (!data.needs.length) missing.push(2);

  const digits = toLatinDigits(data.phone).replace(/\D/g, '');
  if (data.name.length < 2 || digits.length < 8 || digits.length > 15) missing.push(3);
  if (data.email && !EMAIL_RE.test(data.email)) missing.push(3);

  return missing.length ? Math.min(...missing) : -1;
}

function buildResult() {
  const recommendation = recommend();
  const businessName = value('bName');
  const el = $('#resultStep');

  el.innerHTML = `
    <div class="result">
      <div class="head"><span class="ic"><i data-lucide="check"></i></span><div><small style="color:var(--bronze);font-family:var(--f-display)">توصية مبدئية</small><h3 style="margin:0" tabindex="-1"></h3></div></div>
      <div class="rec plan"><h4><i data-lucide="layers"></i>الإعداد المقترح</h4><p data-r="plan"></p></div>
      <div class="rec"><h4><i data-lucide="wallet-cards"></i>نموذج الولاء المناسب</h4><p data-r="model" style="color:var(--muted);font-size:.92rem"></p></div>
      <div class="rec"><h4><i data-lucide="list-checks"></i>أول خطوات مقترحة</h4><ul>${recommendation.steps.map(() => '<li><i data-lucide="arrow-left"></i><span></span></li>').join('')}</ul></div>
      ${recommendation.notes.length ? '<div class="note"><i data-lucide="info"></i><span data-r="notes"></span></div>' : ''}
      <div class="note"><i data-lucide="shield-check"></i><span>التوصية دي اتولّدت على جهازك من إجاباتك. لما تضغط الزر تحت، هيفتح واتساب برسالة جاهزة فيها كل إجاباتك، ومش هيتبعت حاجة غير لما تضغط إرسال بنفسك.</span></div>
      <div class="res-actions">
        <button type="button" class="btn btn-wa" id="rWa"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.8.6-.1 1.8-.7 2-1.5.2-.7.2-1.4.2-1.5-.1-.1-.3-.2-.6-.3zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg><span>أرسل الطلب عبر واتساب</span></button>
        <button type="button" class="btn btn-ghost" id="rCopy"><i data-lucide="copy"></i>نسخ الرسالة</button>
        <button type="button" class="btn btn-ghost" id="rNew"><i data-lucide="rotate-ccw"></i>بدء من جديد</button>
      </div>
      <div class="wa-ok" id="waOk" role="status" aria-live="polite" hidden><span class="ic"><i data-lucide="message-circle"></i></span><div><b>تم تجهيز رسالة الاستشارة!</b><p>راجع بياناتك في واتساب واضغط إرسال لإتمام طلب الاستشارة.</p><p class="sub">واتساب مفتحش؟ <a id="waAgain" target="_blank" rel="noopener">فتح واتساب مرة أخرى</a></p></div></div>
      <p id="rMsg" role="status" style="font-size:.84rem;color:var(--forest-3);margin-top:10px"></p>
    </div>`;

  $('h3', el).textContent = `خطة مقترحة لـ ${businessName}`;
  $('[data-r=plan]', el).textContent = recommendation.plan;
  $('[data-r=model]', el).textContent = recommendation.model;
  $$('.rec ul li span', el).forEach((span, i) => { span.textContent = recommendation.steps[i]; });
  if (recommendation.notes.length) $('[data-r=notes]', el).textContent = recommendation.notes.join(' ');

  $('#rCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppMessage(collectConsultationData()));
      $('#rMsg').textContent = 'تم نسخ الرسالة.';
    } catch (error) {
      $('#rMsg').textContent = 'تعذّر النسخ تلقائياً.';
    }
  };

  $('#rWa').onclick = openWhatsAppConsultation;

  $('#rNew').onclick = () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch (error) { /* storage unavailable */ }
    $('#qForm').reset();
    if ($('#waOk')) $('#waOk').hidden = true;
    answers.challenges = [];
    answers.needs = [];
    $$('.chip').forEach((chip) => chip.setAttribute('aria-pressed', 'false'));
    go(0);
  };

  icons();
}

function openWhatsAppConsultation() {
  const data = collectConsultationData();
  const invalidStep = validateConsultationData(data);

  if (invalidStep >= 0) {
    go(invalidStep);
    validate(invalidStep);
    return;
  }

  const message = buildWhatsAppMessage(data);
  const url = buildWhatsAppUrl(message);

  openWhatsApp({
    url,
    button: $('#rWa'),
    statusBox: $('#waOk'),
    retryLink: $('#waAgain'),
  });
}

function go(next, shouldFocus = true) {
  step = next;
  steps.forEach((el, i) => el.classList.toggle('on', i === next));

  $$('#qSteps li').forEach((li, i) => {
    li.classList.toggle('cur', i === next);
    li.classList.toggle('done', i < next);
  });

  $('#qBar').style.width = (Math.min(next + 1, 5) / 5) * 100 + '%';
  $('#qPrev').hidden = next === 0;
  $('#qNav').style.display = next === 5 ? 'none' : 'flex';
  $('#qNext').innerHTML = next === 4
    ? 'اعرض التوصية<i data-lucide="sparkles"></i>'
    : 'التالي<i data-lucide="arrow-left" class="arrow"></i>';

  if (next === 4) renderReview();
  if (next === 5) buildResult();
  icons();

  if (!shouldFocus) return;

  const heading = $('h3', steps[next]);
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  const shell = $('.q-shell');
  if (shell.getBoundingClientRect().top < 0) {
    shell.scrollIntoView({ behavior: RMScroll(), block: 'start' });
  }
}

// Kept local so the form module owns its scrolling behaviour.
const RMScroll = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

export function initConsultationForm() {
  const form = $('#qForm');
  if (!form) return;

  steps = $$('.q-step');

  $$('.chips').forEach((group) => {
    const key = group.dataset.group;
    $$('.chip', group).forEach((chip) => {
      chip.setAttribute('aria-pressed', String(answers[key].includes(chip.dataset.v)));
      chip.onclick = () => {
        const on = chip.getAttribute('aria-pressed') !== 'true';
        chip.setAttribute('aria-pressed', String(on));
        answers[key] = on ? [...answers[key], chip.dataset.v] : answers[key].filter((x) => x !== chip.dataset.v);
        $('#err-' + key).classList.remove('show');
      };
    });
  });

  FIELDS.forEach((id) => {
    const el = $('#' + id);
    const message = $('.em', el.closest('.f'));
    if (message) {
      message.id = 'em-' + id;
      el.setAttribute('aria-describedby', 'em-' + id);
    }
    el.addEventListener('input', () => {
      el.closest('.f').classList.remove('err');
      el.removeAttribute('aria-invalid');
    });
  });

  $('#qNext').addEventListener('click', () => {
    if (validate(step)) go(step + 1);
  });
  $('#qPrev').addEventListener('click', () => go(step - 1));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    $('#qNext').click();
  });
}
