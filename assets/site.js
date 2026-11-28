/* وظائف مشتركة: ملخص الإصدار + نسخ بيانات التواصل. تعمل بدون مكتبات خارجية. */
(function () {
  'use strict';

  function announce(element, message, state) {
    if (!element) return;
    element.textContent = message;
    if (state) element.setAttribute('data-state', state);
  }

  async function loadUpdates() {
    const targets = document.querySelectorAll('[data-update-summary]');
    if (!targets.length) return null;
    try {
      const response = await fetch('updates.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      targets.forEach(function (el) {
        el.textContent = 'أندرويد ' + (data.version || '—') +
          ' · ويندوز ' + (data['version W'] || '—');
      });
      return data;
    } catch (error) {
      targets.forEach(function (el) { el.textContent = 'تعذّر جلب رقم الإصدار حالياً'; });
      return null;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadUpdates();

    document.querySelectorAll('[data-copy]').forEach(function (button) {
      button.addEventListener('click', async function () {
        const value = button.getAttribute('data-copy') || '';
        const original = button.textContent;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
          } else {
            const area = document.createElement('textarea');
            area.value = value;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            document.body.removeChild(area);
          }
          button.textContent = '✓ تم النسخ';
          const live = document.getElementById('site-live');
          announce(live, 'تم نسخ ' + value + ' إلى الحافظة.', 'ok');
        } catch (error) {
          button.textContent = 'تعذّر النسخ';
        }
        window.setTimeout(function () { button.textContent = original; }, 1800);
      });
    });
  });
})();
