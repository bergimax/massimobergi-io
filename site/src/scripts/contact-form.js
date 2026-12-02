// Contact form script (task 030, A8): vanilla, no dependency, no third-party request. Inlined in the Contatti pages
// by ContactForm.astro (leading whitespace stripped there; keep every statement ending with a semicolon).
// Messages and the public email come from the form's data-i18n attribute (content/{it,en}/contatti.ts).
(() => {
  const fields = ['name', 'email', 'organisation', 'phone', 'request_type', 'message', 'consent'];
  const f = document.getElementById('contact-form');
  if (!f) return;
  const t = JSON.parse(f.dataset.i18n);
  const el = (n) => f.elements[n];
  const st = document.getElementById('form-status');
  const btn = f.querySelector('button');
  const say = (m, mail) => {
    st.textContent = m;
    if (mail) {
      const a = document.createElement('a');
      a.href = 'mailto:' + t.address;
      a.textContent = t.address;
      st.append(' ', a);
    }
  };
  f.hidden = false;
  const q = new URLSearchParams(location.search);
  const tipo = (q.get('tipo') || '').toLowerCase();
  const v = { formazione: 'training', 'assistenza-it': 'it-support', sviluppo: 'development', altro: 'other' }[tipo] || tipo;
  const sel = el('request_type');
  if ([...sel.options].some((o) => o.value && o.value === v)) sel.value = v;
  const slug = q.get('programma') || '';
  if (Object.hasOwn(t.programmes, slug) && !el('message').value) el('message').value = t.programmePrefix + t.programmes[slug];
  const val = (n) => el(n).value.trim();
  const show = (e) => {
    let first;
    for (const n of fields) {
      const m = document.getElementById('err-' + n);
      m.textContent = e[n] || '';
      m.hidden = !e[n];
      if (e[n]) { el(n).setAttribute('aria-invalid', 'true'); first = first || el(n); } else el(n).removeAttribute('aria-invalid');
    }
    if (first) first.focus();
  };
  // Same rule as the server (form-api/app/main.py EMAIL_RE): the browser must not accept what the server refuses.
  const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
  const check = () => {
    const e = {};
    if (!val('name')) e.name = t.required;
    if (!EMAIL_RE.test(val('email'))) e.email = t.email;
    if (val('phone') && !/^[0-9 +().\-/]{3,30}$/.test(val('phone'))) e.phone = t.phone;
    if (!sel.value) e.request_type = t.required;
    if (!val('message')) e.message = t.required;
    if (!el('consent').checked) e.consent = t.consent;
    return e;
  };
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const e = check();
    show(e);
    if (Object.keys(e).length) return say(t.invalid);
    btn.disabled = true;
    say(t.sending);
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: val('name'), email: val('email'), organisation: val('organisation'), phone: val('phone'), request_type: sel.value, message: val('message'), consent: true, website: el('website').value }),
      });
      if (r.ok) { f.reset(); say(t.success); }
      else if (r.status === 422) { say(t.invalid); const j = await r.json().catch(() => ({})); const e2 = {}; for (const n of j.fields || []) if (fields.includes(n)) e2[n] = n === 'email' ? t.email : n === 'phone' ? t.phone : t.invalid; show(e2); }
      else say(r.status === 429 ? t.limited : t.error, true);
    } catch { say(t.error, true); }
    btn.disabled = false;
  });
})();
