const portServiceGuide = document.querySelector('#port-service-guide');

if (portServiceGuide) {
  const portsInput = portServiceGuide.querySelector('#service-tcp-ports');
  const targetInput = portServiceGuide.querySelector('#service-target');
  const command = portServiceGuide.querySelector('.guide-line code');
  const copy = portServiceGuide.querySelector('.guide-line button');
  const feedback = portServiceGuide.querySelector('#service-command-feedback');

  function validPortList(ports) {
    return ports.split(',').every(part => {
      const bounds = part.split('-');
      return bounds.length <= 2
        && bounds.every(bound => /^\d{1,5}$/.test(bound) && Number(bound) >= 1 && Number(bound) <= 65535)
        && (bounds.length === 1 || Number(bounds[0]) <= Number(bounds[1]));
    });
  }

  function targetType(target) {
    if (/^[\da-f:.]+$/i.test(target) && target.includes(':')) {
      try {
        new URL('http://[' + target + ']');
        return 'ipv6';
      } catch {
        return '';
      }
    }

    if (/^[\d.]+$/.test(target)) {
      const octets = target.split('.');
      return octets.length === 4 && octets.every(octet =>
        /^(0|[1-9]\d{0,2})$/.test(octet) && Number(octet) <= 255) ? 'ipv4' : '';
    }

    const hostname = target.replace(/\.$/, '');
    return hostname.length <= 253 && hostname.split('.').every(label =>
      /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label)) ? 'hostname' : '';
  }

  function updateCommand() {
    const ports = portsInput.value.trim().replace(/\s*([,-])\s*/g, '$1');
    const target = targetInput.value.trim();
    const type = targetType(target);
    const portsValid = validPortList(ports);
    portsInput.setAttribute('aria-invalid', String(!portsValid));
    targetInput.setAttribute('aria-invalid', String(Boolean(target && !type)));
    command.textContent = 'nmap ' + (type === 'ipv6' ? '-6 ' : '')
      + '-sT -sV -p ' + (portsValid ? ports : '{ports}') + ' ' + (type ? target : '{target_ip}');
    copy.disabled = !portsValid || !type;

    if (!portsValid) {
      feedback.textContent = 'Enter ports or ascending ranges from 1 to 65535, separated by commas.';
    } else if (!target) {
      feedback.textContent = 'Enter one target to enable copying.';
    } else {
      feedback.textContent = type ? '' : 'Enter a single IP address or hostname.';
    }
  }

  portsInput.addEventListener('input', updateCommand);
  targetInput.addEventListener('input', updateCommand);
  copy.addEventListener('click', async () => {
    const text = command.textContent;
    try {
      await navigator.clipboard.writeText(text);
      if (command.textContent === text) feedback.textContent = 'Command copied.';
    } catch {
      if (command.textContent === text) feedback.textContent = 'Clipboard unavailable. Select the command and copy it manually.';
    }
  });
  updateCommand();
}
