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

  if (bar && hero) {
    const progress = document.createElement('span');
    progress.className = 'progress';
    progress.setAttribute('aria-hidden', 'true');
    bar.append(progress);
    const nav = [...bar.querySelectorAll('a[href^="#"]:not(.brand)')];
    const sections = nav.map(a => document.querySelector(a.hash));
    const update = () => {
      const limit = document.documentElement.scrollHeight - innerHeight;
      const y = bar.offsetHeight + 32;
      const active = sections.findIndex(s => s.getBoundingClientRect().top <= y && s.getBoundingClientRect().bottom > y);
      nav.forEach((a,i) => {
        if (i === active) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
      progress.style.transform = `scaleX(${Math.max(0, Math.min(1, scrollY / (limit || 1)))})`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
  }

  // Menü auf kleinen Bildschirmen
  const burger = document.querySelector('.burger');
  if (bar && burger) {
    const set = (open) => { bar.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen'); };
    burger.addEventListener('click', () => set(!bar.classList.contains('is-open')));
    document.querySelectorAll('#menu a').forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('is-open')) { set(false); burger.focus(); } });
  }

  // Seekarte und Register: eine Stadt hervorheben, ihre Verbindungen leuchten.
  // Maus: beim Überfahren. Touch und Tastatur: Antippen bzw. Enter hält die Auswahl fest.
  const chart = document.querySelector('.chart svg');
  if (chart) {
    const cities = [...chart.querySelectorAll('.city')];
    const links = chart.querySelectorAll('.link');
    const rows = document.querySelectorAll('.register a[data-city]');
    const info = document.querySelector('.chart__info');
    const hint = 'Stadt auswählen, um den Verein und seine Verbindungen zu sehen.';
    let pinned = null;
    const showClub = (id) => {
      cities.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.city === id)));
      const row = [...rows].find(r => r.dataset.city === id);
      if (!info) return;
      info.classList.toggle('is-on', !!row);
      if (!row) { info.textContent = hint; return; }
      const logo = row.querySelector('img').cloneNode();
      logo.alt = '';
      const text = document.createElement('span');
      const name = document.createElement('strong');
      text.textContent = row.querySelector('.city').textContent;
      name.textContent = row.querySelector('.name').textContent;
      text.append(name);
      const link = row.cloneNode();
      link.textContent = 'Zum Verein ↗';
      link.setAttribute('aria-label', name.textContent + ' in neuem Tab öffnen');
      info.replaceChildren(logo, text, link);
    };
    const on = (id) => {
      cities.forEach((c) => c.classList.toggle('is-on', c.dataset.city === id));
      links.forEach((l) => l.classList.toggle('is-on', !!id && (l.dataset.a === id || l.dataset.b === id)));
      rows.forEach((r) => r.classList.toggle('is-on', r.dataset.city === id));
    };
    const pin = (id) => { pinned = pinned === id ? null : id; on(pinned); showClub(pinned); };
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
    document.addEventListener('click', (e) => { if (pinned && !e.target.closest('.chart')) { pin(null); } });
    chart.addEventListener('keydown', e => { if (e.key === 'Escape') pin(null); });
    showClub(null);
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

  if (navigator.clipboard?.writeText) document.querySelectorAll('.people .person').forEach(person => {
    const group = document.createElement('div');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-mail';
    button.textContent = 'E-Mail kopieren';
    button.setAttribute('aria-live', 'polite');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(person.querySelector('.mono').textContent);
        button.textContent = 'Adresse kopiert ✓';
      } catch { button.textContent = 'Bitte Adresse manuell kopieren'; }
      setTimeout(() => { button.textContent = 'E-Mail kopieren'; }, 2500);
    });
    person.before(group);
    group.append(person, button);
  });

  // Native swipe and scroll snapping; navigation follows the visible cards.
  const track = document.querySelector('.voices__grid');
  if (track) {
    const cards = [...track.children];
    const controls = track.nextElementSibling;
    const prev = controls.querySelector('.voices__prev');
    const next = controls.querySelector('.voices__next');
    const count = controls.querySelector('.voices__count');
    const mobile = matchMedia('(max-width: 960px)');
    const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const go = i => track.scrollTo({ left: i * step(), behavior: reduce ? 'instant' : 'smooth' });
    const dots = cards.map((card, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', `Stimme ${i + 1} von ${cards.length}`);
      button.addEventListener('click', () => go(i));
      controls.querySelector('.voices__dots').append(button);
      return button;
    });
    let index = 0;
    const pad = n => String(n).padStart(2, '0');
    const sync = () => {
      controls.hidden = track.scrollWidth <= track.clientWidth + 1;
      if (controls.hidden) return;
      const visible = mobile.matches ? 1 : 3;
      index = Math.min(cards.length - visible, Math.max(0, Math.round(track.scrollLeft / step())));
      prev.disabled = index === 0;
      next.disabled = index + visible >= cards.length;
      const range = visible === 1 ? pad(index + 1) : `${pad(index + 1)}–${pad(index + visible)}`;
      const label = `${range} / ${pad(cards.length)}`;
      if (count.textContent === label) return;
      count.textContent = label;
      dots.forEach((dot, i) => {
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    };
    prev.addEventListener('click', () => go(index - 1));
    next.addEventListener('click', () => go(index + 1));
    track.addEventListener('scroll', sync, { passive: true });
    track.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      go(index + (e.key === 'ArrowRight' ? 1 : -1));
    });
    window.addEventListener('resize', sync);
    sync();
  }

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();