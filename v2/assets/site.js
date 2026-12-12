// NCN v2 – Navigation, Seekarte, Gastgeber-Rad
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Kopfleiste: über dem Hero transparent, danach fest
  const bar = document.getElementById('top-bar');
  const hero = document.getElementById('start');
  if (bar) {
    const solid = () => bar.classList.toggle('is-solid', !hero || window.scrollY > hero.offsetHeight - 90);
    solid(); window.addEventListener('scroll', solid, { passive: true });
    if (!hero) bar.classList.add('is-solid');
  }

  // Menü auf kleinen Bildschirmen
  const burger = document.querySelector('.burger');
  if (bar && burger) {
    const set = (open) => { bar.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen'); };
    burger.addEventListener('click', () => set(!bar.classList.contains('is-open')));
    document.querySelectorAll('#menu a').forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  // Seekarte und Register: eine Stadt hervorheben, ihre Verbindungen leuchten.
  // Maus: beim Überfahren. Touch und Tastatur: Antippen bzw. Enter hält die Auswahl fest.
  const chart = document.querySelector('.chart svg');
  if (chart) {
    const cities = [...chart.querySelectorAll('.city')];
    const links = chart.querySelectorAll('.link');
    const rows = document.querySelectorAll('.register a[data-city]');
    const info = document.querySelector('.chart__info');
    const touch = window.matchMedia('(hover: none)').matches;
    const hint = touch ? 'Stadt antippen, um ihre Verbindungen zu sehen' : '';
    let pinned = null;
    const on = (id) => {
      cities.forEach((c) => c.classList.toggle('is-on', c.dataset.city === id));
      links.forEach((l) => l.classList.toggle('is-on', !!id && (l.dataset.a === id || l.dataset.b === id)));
      rows.forEach((r) => r.classList.toggle('is-on', r.dataset.city === id));
      if (info) {
        const c = cities.find((x) => x.dataset.city === id);
        if (c) { const [place, club] = c.getAttribute('aria-label').split(': '); info.innerHTML = `<b>${place.split(',')[0]}</b><span>${club}</span>`; }
        else info.textContent = hint;
        info.classList.toggle('is-on', !!c);
      }
    };
    const pin = (id) => { pinned = pinned === id ? null : id; on(pinned); };
    cities.forEach((c) => {
      c.addEventListener('mouseenter', () => on(c.dataset.city));
      c.addEventListener('mouseleave', () => on(pinned));
      c.addEventListener('click', (e) => { e.stopPropagation(); pin(c.dataset.city); });
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pin(c.dataset.city); } });
      c.addEventListener('focus', () => on(c.dataset.city));
      c.addEventListener('blur', () => on(pinned));
    });
    rows.forEach((r) => {
      r.addEventListener('mouseenter', () => on(r.dataset.city));
      r.addEventListener('mouseleave', () => on(pinned));
      r.addEventListener('focus', () => on(r.dataset.city));
      r.addEventListener('blur', () => on(pinned));
    });
    document.addEventListener('click', (e) => { if (pinned && !e.target.closest('.chart')) { pinned = null; on(null); } });
    on(null);
  }

  // Gastgeber-Rad: die Rolle wandert von Stadt zu Stadt
  const wheel = document.getElementById('wheel');
  if (wheel) {
    const nodes = [...wheel.querySelectorAll('.node')];
    const label = document.getElementById('wheel-host');
    let i = Math.max(0, nodes.findIndex((n) => n.dataset.host === 'Greifswald'));
    const show = () => { nodes.forEach((n, j) => n.classList.toggle('is-host', j === i)); label.textContent = nodes[i].dataset.host; };
    show();
    if (!reduce) {
      // läuft nur, solange das Rad sichtbar ist
      setInterval(() => {
        const r = wheel.getBoundingClientRect();
        if (document.hidden || r.bottom < 0 || r.top > innerHeight) return;
        i = (i + 1) % nodes.length; show();
      }, 2200);
    }
  }

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
