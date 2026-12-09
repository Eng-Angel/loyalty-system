/**
 * WhatsApp click-to-chat integration.
 *
 * No backend and no WhatsApp API: the visitor reviews a pre-filled message
 * and sends it manually from WhatsApp.
 */

import { BRAND } from '../data/content.js';

export const WHATSAPP_CONFIG = {
  phoneNumber: '201288804625',
  baseUrl: 'https://wa.me/',
};

const SEPARATOR = '━━━━━━━━━━━━━━━━━━';
const bulletList = (items) => items.map((item) => `• ${item}`).join('\n');

/**
 * Build the full Arabic consultation message.
 * @param {object} d Collected form data plus the generated recommendation.
 * @returns {string}
 */
export function buildWhatsAppMessage(d) {
  const parts = [];

  parts.push(SEPARATOR, 'طلب استشارة جديدة', BRAND, SEPARATOR, '', '👤 بيانات العميل', '', 'الاسم: ' + d.name, '', 'رقم الهاتف: ' + d.phone);
  if (d.email) parts.push('', 'البريد الإلكتروني: ' + d.email);
  parts.push('', SEPARATOR, '🏢 بيانات النشاط التجاري', '', 'اسم النشاط: ' + d.business, '', 'نوع النشاط: ' + d.type, '', 'عدد الفروع: ' + d.branches, '', 'متوسط عدد العملاء: ' + d.volume + ' يومياً');
  parts.push('', SEPARATOR, '⚠️ التحديات الحالية', '', bulletList(d.challenges), '', SEPARATOR, '✨ الخدمات المطلوبة', '', bulletList(d.needs));
  parts.push('', SEPARATOR, '📋 ملخص الاستشارة', '', 'الإعداد المقترح: ' + d.rec.plan, '', 'نموذج الولاء: ' + d.rec.model, '', 'أول خطوات مقترحة:', bulletList(d.rec.steps));
  if (d.rec.notes.length) parts.push('', bulletList(d.rec.notes));
  if (d.notes) parts.push('', SEPARATOR, '📝 ملاحظات إضافية', '', d.notes);
  parts.push('', SEPARATOR, '', 'أرغب في مناقشة الحلول المناسبة لنشاطي التجاري.');

  return parts.join('\n');
}

/** Encode the message into the official wa.me click-to-chat URL. */
export function buildWhatsAppUrl(message) {
  return `${WHATSAPP_CONFIG.baseUrl}${WHATSAPP_CONFIG.phoneNumber}?text=${encodeURIComponent(message)}`;
}

let busy = false;

/**
 * Open WhatsApp in the current tab with a ready-to-send message.
 * A direct navigation avoids popup blockers and embedded-preview issues,
 * and a manual fallback link stays available in the result panel.
 *
 * @param {{url: string, button: HTMLElement, statusBox: HTMLElement, retryLink: HTMLAnchorElement}} options
 * @returns {boolean} whether navigation was attempted
 */
export function openWhatsApp({ url, button, statusBox, retryLink }) {
  if (busy) return false;

  // Keep a normal clickable fallback available even if navigation is blocked.
  if (retryLink) {
    retryLink.href = url;
    retryLink.target = '_blank';
    retryLink.rel = 'noopener noreferrer';
  }
  if (statusBox) statusBox.hidden = false;

  busy = true;
  const label = button ? button.querySelector('span') : null;

  if (button) {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
  }
  if (label) label.textContent = 'جاري فتح واتساب…';

  window.location.assign(url);

  setTimeout(() => {
    busy = false;
    if (button) {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
    if (label) label.textContent = 'أرسل الطلب عبر واتساب';
  }, 2500);

  return true;
}
