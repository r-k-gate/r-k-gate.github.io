/* صفحة التحميل: تقرأ updates.json من نفس المستودع وتجهّر رابط التنزيل. */
(function () {
  'use strict';

  const LABELS = {
    android_apk: 'نسخة أندرويد (APK)',
    windows_exe: 'نسخة ويندوز (Setup EXE)',
    windows_zip: 'نسخة ويندوز (ZIP/EXE)'
  };

  let updates = null;
  const select = document.getElementById('edition');
  const prepare = document.getElementById('prepare');
  const status = document.getElementById('download-status');
  const result = document.getElementById('download-result');
  const versionBadge = document.getElementById('result-version');
  const notes = document.getElementById('result-notes');
  const link = document.getElementById('result-link');
  const appName = document.getElementById('result-app');

  function say(message, state) {
    status.textContent = message;
    if (state) status.setAttribute('data-state', state);
    else status.removeAttribute('data-state');
  }

  function showResult() {
    if (!updates) {
      say('بيانات الإصدارات لم تُحمّل بعد، انتظر قليلاً ثم حاول مرة أخرى.', 'error');
      return;
    }
    const key = select.value;
    const url = (updates.downloads || {})[key];
    if (!url) {
      result.hidden = true;
      say('لا يوجد رابط متاح لهذا الخيار في ملف التحديثات.', 'error');
      return;
    }
    const isAndroid = key === 'android_apk';
    const version = isAndroid ? updates.version : updates['version W'];
    appName.textContent = updates.app_name || 'بوابة القراءة والمعرفة';
    versionBadge.textContent = version ? 'الإصدار ' + version : '';
    notes.textContent = updates.release_notes || 'لا توجد ملاحظات لهذا الإصدار.';
    link.href = url;
    link.textContent = 'تحميل ' + LABELS[key];
    result.hidden = false;
    say('تم تجهيز رابط ' + LABELS[key] + (version ? '، الإصدار ' + version : '') + '.', 'ok');
    link.focus();
  }

  async function load() {
    say('جارٍ تحميل بيانات الإصدارات من ملف التحديثات...');
    try {
      const response = await fetch('updates.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      updates = await response.json();
      say('تم تحميل ملف التحديثات. اختر النسخة ثم اضغط «تجهيز الرابط».', 'ok');
    } catch (error) {
      say('تعذّر قراءة ملف التحديثات. تأكد من وجود updates.json في المستودع.', 'error');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    prepare.addEventListener('click', showResult);
    load();
  });
})();
