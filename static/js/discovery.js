(() => {
  const root = document.querySelector('#discovery');
  const get = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const steps = all('.hd-step'), checks = all('[type=checkbox]'), notes = all('textarea');
  const key = 'shellthisbox.discovery.v1';
  const warning = () => get('#hd-storage').textContent = 'Browser storage unavailable. Copy your notes before leaving.';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch { warning(); }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({
        done: checks.map(c => c.checked), notes: notes.map(n => n.value),
        answer: get(':checked[type=radio]')?.value
      }));
    } catch { warning(); }
  }
  function progress() {
    const n = checks.filter(c => c.checked).length;
    get('progress').value = n;
    get('output').textContent = n + ' / ' + steps.length;
    checks.forEach((c,i) => {
      steps[i].classList.toggle('done', c.checked);
      getSummary(i).textContent = c.checked ? '✓' : String(i+1).padStart(2,'0');
    });
  }
  function getSummary(i) { return steps[i].querySelector('summary span'); }
  function resume() {
    const next = checks.findIndex(c => !c.checked);
    steps.forEach((s,i) => s.open = i === next);
    progress();
  }
  checks.forEach((c,i) => {
    c.checked = saved.done?.[i] === true;
    c.onchange = () => { progress(); save(); };
  });
  notes.forEach((n,i) => { n.value = saved.notes?.[i] || ''; n.oninput = save; });
  resume();

  const range = get('#report-range');
  const ip = n => [24,16,8,0].map(bits => n >>> bits & 255).join('.');
  let summary = '';
  function calculate() {
    const value = range.value.trim();
    const parts = value.split('/');
    const octets = parts[0].split('.');
    const valid = parts.length <= 2 && octets.length === 4 &&
      octets.every(s => /^(0|[1-9]\d{0,2})$/.test(s) && +s <= 255) &&
      /^(0|[1-9]|[12]\d|3[0-2])$/.test(parts[1] ?? '32');
    get('#hd-result').replaceChildren();
    get('[data-copy=summary]').disabled = !valid;
    range.setAttribute('aria-invalid', String(!valid && !!value));
    get('#range-error').textContent = !valid && value ? 'Use an IPv4 address and an optional prefix from /0 to /32.' : '';
    if (!valid) return;
    const prefix = Number(parts[1] ?? 32);
    const count = 2 ** (32 - prefix);
    const address = octets.reduce((n,x) => n * 256 + Number(x), 0);
    const base = Math.floor(address / count) * count;
    const last = base + count - 1;
    const reserved = prefix < 31 ? 1 : 0;
    const rows = [
      ['Network address', ip(base) + '/' + prefix], ['Subnet mask', ip(2 ** 32 - count)],
      ['Broadcast address', reserved ? ip(last) : 'Not applicable'],
      ['First usable address', ip(base + reserved)], ['Last usable address', ip(last - reserved)],
      ['Total addresses', count], [prefix === 31 ? 'Point-to-point endpoints' : 'Usable addresses', count - reserved * 2]
    ];
    summary = rows.map(row => row.join(': ')).join('\n');
    for (const [k,v] of rows) {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = k; dd.textContent = v;
      get('#hd-result').append(dt,dd);
    }
  }
  range.oninput = calculate;
  calculate();

  function options(selector, render) {
    const buttons = all(selector + ' button');
    buttons.forEach((button,i) => button.onclick = () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      render(i);
    });
    buttons[0].click();
  }
  const protocols = [
    ['Sender → Echo request → Receiver → Echo reply → Sender', 'ICMP carries network status messages. An echo reply shows that a response reached the sender.'],
    ['Local device → Address question → Local link → Address reply', 'ARP associates an IPv4 address with a hardware address on the local link.'],
    ['Client ⇄ Connection ⇄ Server', 'TCP provides an ordered stream. A connection refusal is still a response.'],
    ['Sender → Datagram → Receiver', 'UDP sends individual messages without a connection handshake. A reply is not guaranteed.']
  ];
  options('.hd-options', i => {
    get('#hd-diagram').textContent = protocols[i][0];
    get('#hd-definition').textContent = protocols[i][1];
  });
  options('.hd-terminal', i => get('#hd-reading').textContent = i ?
    'Latency is the estimated round-trip time. Multiply 0.024 seconds by 1,000 to get 24 milliseconds.' :
    'Nmap marked this host as up during the observation. This line alone cannot confirm that a particular service is available.');
  const radios = all('[type=radio]');
  function quiz() {
    const box = get('#hd-answer');
    const chosen = radios.findIndex(r => r.checked);
    box.hidden = chosen < 0;
    box.textContent = ['Offline is possible. Filtering or a lost reply could look the same. Try again.',
      'An existing device can stay silent. Try again.',
      'Correct. You can report that no reply was observed. The reason is still unknown.'][chosen] || '';
  }
  radios.forEach(r => { r.checked = r.value === saved.answer; r.onchange = () => { quiz(); save(); }; });
  quiz();
  get('#hd-reset').onclick = () => {
    checks.concat(radios).forEach(c => c.checked = false);
    quiz(); resume(); save();
    steps[0].querySelector('summary').focus();
  };
  all('button[data-copy]').forEach(button => button.onclick = async () => {
    const status = button.closest('.hd-body').querySelector('.hd-feedback');
    const value = {summary, version: 'nmap --version',
      notes: notes.map(n => n.labels[0].firstChild.textContent + '\n' + n.value).join('\n\n')}[button.dataset.copy];
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = 'Copied.';
      setTimeout(() => status.textContent = '', 2000);
    } catch { status.textContent = 'Clipboard unavailable. Select and copy the text manually.'; }
  });
})();
