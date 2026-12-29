const reportRange = document.querySelector('#report-range');
if (reportRange) {
  const label = document.querySelector('#report-label');
  const initial = label.textContent;
  const update = () => {
    const value = reportRange.value.trim();
    const [address, prefix] = value.split('/');
    const parts = address.split('.');
    const valid = parts.length === 4 && parts.every(p => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255)
      && value.split('/').length <= 2 && (prefix === undefined || /^(0|[1-9]|[12]\d|3[0-2])$/.test(prefix));
    label.textContent = valid ? 'Report scope: ' + value : initial;
    label.nextElementSibling.disabled = !valid;
    reportRange.setAttribute('aria-invalid', String(Boolean(value && !valid)));
    document.querySelector('#range-error').textContent = value && !valid ? 'Enter an IPv4 address with an optional prefix from /0 to /32.' : '';
  };
  reportRange.addEventListener('input', update);
  update();
  for (const button of document.querySelectorAll('.guide-line button')) {
    button.addEventListener('click', async () => {
      const feedback = document.querySelector('.guide-feedback');
      try {
        await navigator.clipboard.writeText(button.previousElementSibling.textContent);
        feedback.textContent = '';
        button.textContent = 'Copied';
        setTimeout(() => { button.textContent = 'Copy'; }, 1400);
      } catch {
        feedback.textContent = 'Clipboard unavailable. Select the text and copy it manually.';
      }
    });
  }
}

for (const module of document.querySelectorAll('details.checklist')) {
  const key = 'shellthisbox.checklists.' + module.id;
  const boxes = [...module.querySelectorAll('input[type="checkbox"]')];
  const progress = module.querySelector('progress');
  const count = module.querySelector('[role="status"]');
  const message = module.querySelector('.cl-tools span');
  const reset = module.querySelector('button');
  let undo = null;
  let persistent = true;

  function restore(ids) {
    for (const box of boxes) box.checked = ids.includes(box.value);
  }

  function update(save) {
    const checked = boxes.filter(box => box.checked).map(box => box.value);
    if (save) {
      try {
        if (checked.length) localStorage.setItem(key, JSON.stringify(checked));
        else localStorage.removeItem(key);
        persistent = true;
      } catch {
        persistent = false;
      }
    }
    progress.value = checked.length;
    count.textContent = checked.length + ' / ' + boxes.length + ' complete';
    message.textContent = persistent ? 'Progress saved in this browser.' : 'Progress lasts until you reload this page.';
    reset.textContent = undo ? 'Undo reset' : 'Reset progress';
    reset.disabled = !undo && checked.length === 0;
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(saved)) restore(saved);
  } catch {
    persistent = false;
  }
  progress.max = boxes.length;
  update(false);
  module.querySelector('.cl-progress').hidden = false;
  module.querySelector('.cl-tools').hidden = false;
  module.addEventListener('change', () => {
    undo = null;
    update(true);
  });
  reset.addEventListener('click', () => {
    if (undo) {
      restore(undo);
      undo = null;
    } else {
      undo = boxes.filter(box => box.checked).map(box => box.value);
      restore([]);
    }
    update(true);
  });
}
