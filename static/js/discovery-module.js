(() => {
  const module = document.querySelector('.discovery-module');
  if (!module) return;
  const service = module.dataset.module === 'port-and-service-enumeration';
  const known = module.dataset.module === 'known-target-ip' || service;
  const target = module.querySelector('#dm-target');
  const stepNav = module.querySelector('.dm-step-nav');
  const steps = [...stepNav.querySelectorAll('button')].map(button => ({
    button,
    panel: document.getElementById(button.getAttribute('aria-controls')),
  }));
  const showStep = active => {
    for (const step of steps) {
      step.panel.hidden = step !== active;
      if (step === active) step.button.setAttribute('aria-current', 'step');
      else step.button.removeAttribute('aria-current');
    }
  };
  const key = 'shellthisbox.methodology.' + module.dataset.module;
  const ipv4 = value => {
    const parts = value.split('.');
    return parts.length === 4 && parts.every(part => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255);
  };
  const valid = value => {
    if (known) return ipv4(value);
    const parts = value.split('/');
    return parts.length === 2 && ipv4(parts[0]) && /^(0|[1-9]|[12]\d|3[0-2])$/.test(parts[1]);
  };
  const save = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      const next = { ...saved, target: target.value };
      localStorage.setItem(key, JSON.stringify(next));
    } catch { /* The guide remains usable when storage is unavailable. */ }
  };
  const targetParts = [...module.querySelectorAll(".dm-step code")]
    .flatMap(element => element.classList.contains('terminal-output') ? [...element.childNodes] : [element])
    .filter(element => element.textContent.includes("{target}"))
    .map(element => ({ element, template: element.textContent }));
  const portsInput = module.querySelector('#dm-service-ports');
  const portsError = module.querySelector('#dm-ports-error');
  const refresh = () => {
    const value = target.value.trim();
    const ready = valid(value);
    target.setAttribute('aria-invalid', String(Boolean(value && !ready)));
    module.querySelector('#dm-target-error').textContent = value && !ready ? known ? 'Enter one valid IPv4 address.' : 'Enter an IPv4 network and a prefix from /0 to /32.' : '';
    for (const { element, template } of targetParts) {
      const ports = portsInput?.value.trim().replace(/\s*,\s*/g, ',') || '';
      const portNumbers = ports.split(',');
      const portsReady = Boolean(ports) && portNumbers.every(port => /^\d{1,5}$/.test(port) && Number(port) >= 1 && Number(port) <= 65535);
      element.textContent = template.replaceAll("{target}", ready ? value : "{target}")
        .replaceAll('{ports}', portsReady ? ports : '{ports}');
      const copy = element.parentElement.querySelector("[data-copy-command]");
      if (copy) {
        const targetRequired = !service || value !== '';
        copy.disabled = (targetRequired && !ready) || (template.includes('{ports}') && !portsReady);
      }
    }
    if (portsError) {
      const ports = portsInput.value.trim();
      const portsReady = Boolean(ports) && ports.split(',').every(port => /^\s*\d{1,5}\s*$/.test(port) && Number(port.trim()) >= 1 && Number(port.trim()) <= 65535);
      portsInput.setAttribute('aria-invalid', String(Boolean(ports && !portsReady)));
      portsError.textContent = ports && !portsReady ? 'Enter port numbers from 1 to 65535, separated by commas.' : '';
    }
    save();
  };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    target.value = saved.target || '';
    if (service && !Object.hasOwn(saved, 'target')) {
      const previous = JSON.parse(localStorage.getItem('shellthisbox.methodology.known-target-ip') || '{}');
      if (ipv4(previous.target || '')) target.value = previous.target;
    }
  } catch { /* Ignore damaged or unavailable local storage. */ }
  module.addEventListener('input', refresh);
  module.addEventListener('change', refresh);
  module.addEventListener('click', event => {
    const link = event.target.closest('[data-next-step]');
    if (!link) return;
    const next = steps.find(step => step.panel.id === link.dataset.nextStep);
    if (!next) return;
    event.preventDefault();
    showStep(next);
    next.panel.querySelector('h2').focus();
    next.panel.scrollIntoView({ block: 'start' });
  });
  module.addEventListener('click', async event => {
    const button = event.target.closest('button[data-copy], button[data-copy-command], button[data-copy-fallback]');
    if (!button || button.disabled) return;
    const text = button.dataset.copy || button.previousElementSibling.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = 'Copy'; }, 1400);
    } catch {
      button.textContent = 'Copy failed';
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    }
  });
  module.querySelector('[data-reset]').addEventListener('click', () => {
    target.value = '';
    if (portsInput) portsInput.value = '';
    refresh();
    showStep(steps[0]);
    target.focus();
  });
  refresh();
  for (const step of steps) step.button.addEventListener('click', () => showStep(step));
  showStep(steps[0]);
  stepNav.hidden = false;
})();
