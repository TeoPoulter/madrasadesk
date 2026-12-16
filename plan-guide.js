(() => {
  const box = document.querySelector('#plan-guide');
  const plans = new Map();
  // Read the published cards so that there is only one price source.
  for (const card of document.querySelectorAll('.comparison-plan')) {
    const name = card.querySelector('h3')?.textContent.trim();
    const price = selector => {
      const match = card.querySelector(selector)?.firstChild?.textContent.trim().match(/^£([0-9]+)$/);
      return match ? Number(match[1]) : null;
    };
    const setup = price('.comparison-price'), monthly = price('.comparison-monthly');
    const href = card.querySelector('a.button')?.getAttribute('href');
    if (!setup || !monthly || !href) return;
    plans.set(name, {setup, monthly, href});
  }
  if (!box || !['Teacher','Madrasa','Tailored'].every(name => plans.has(name))) return;
  const money = n => '£' + n.toLocaleString('en-GB', {minimumFractionDigits: Number.isInteger(n) ? 0 : 2});
  const result = box.querySelector('.estimate');
  const link = result.querySelector('a');
  const fields = [...box.querySelectorAll('select')];
  const chosen = new Set();
  function show() {
    const [size, team, scope] = fields.map(field => field.value);
    const review = size === 'large' || team === 'large' || scope === 'custom';
    const name = review ? 'Tailored' : ['small','thirty'].includes(size) && team === 'solo' && scope === 'standard' ? 'Teacher' : 'Madrasa';
    const {setup, monthly, href} = plans.get(name);
    result.querySelector('h3').textContent = review ? 'Tailored · scope review' : name;
    result.querySelector('.reason').textContent = review
      ? 'Capacity and custom work need a written scope. These are the published plan figures. Your project may cost more.'
      : name === 'Teacher' ? 'One teacher, up to 30 active pupils and a standard portal with family access.'
      : 'One institution, up to 150 active pupils and 10 staff accounts. Includes family fee records and staff roles.';
    const totals = [setup, monthly, setup + 12 * monthly];
    result.querySelectorAll('dd').forEach((el,i) => el.textContent = money(totals[i]));
    result.querySelector('.timing').textContent = name === 'Teacher' ? 'Setup is payable after you accept the scope.'
      : name === 'Madrasa' ? 'You can split setup into ' + money(setup/2) + ' to start and ' + money(setup/2) + ' after setup approval, before launch.'
      : 'Setup normally has two equal milestones. Larger projects are agreed separately.';
    // Only pass explicit choices. Defaults illustrate prices without claiming facts.
    const target = new URL(href, location.href);
    fields.forEach((field,i) => {
      if (chosen.has(field)) target.searchParams.set(['pupils','staff','scope'][i], field.value);
    });
    link.href = target.href;
    link.textContent = review ? 'Discuss my requirements →' : 'Ask about ' + name + ' →';
  }
  box.addEventListener('change', event => {
    chosen.add(event.target);
    show();
  });
  window.addEventListener('pageshow', show);
  show();
  box.hidden = false;
})();
