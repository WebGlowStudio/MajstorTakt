(function () {
  'use strict';
  // Mobile menu
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Zatvori meni' : 'Otvori meni');
    nav.classList.toggle('open', open);
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (burger.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });

  // Estimator
  var PHONE = '381600000000';
  var SERVICES = {
    namestaj: { name: 'Montaža nameštaja i kuhinja', min: 2500, max: 6000 },
    tv:       { name: 'Kačenje TV-a i polica', min: 1800, max: 4000 },
    elektro:  { name: 'Elektro radovi i LED rasveta', min: 1500, max: 4500 },
    vodovod:  { name: 'Vodovodne popravke', min: 2000, max: 5000 },
    sitne:    { name: 'Sitne popravke u stanu', min: 1500, max: 3500 },
    krecenje: { name: 'Krečenje i gips', min: 250, max: 450, perM2: true }
  };
  var TIMING = {
    hitno:  { label: 'Hitno danas', arrival: 'Istog dana, u zavisnosti od rasporeda' },
    uskoro: { label: 'U naredna 2–3 dana', arrival: 'U roku od 2–3 dana, po dogovoru' },
    fleks:  { label: 'Fleksibilno', arrival: 'Termin po vašem izboru' }
  };
  var form = document.getElementById('estForm');
  var boxes = Array.prototype.slice.call(form.querySelectorAll('input[name="usluga"]'));
  var opstina = document.getElementById('opstina');
  var napomena = document.getElementById('napomena');
  var el = {
    poslovi: document.getElementById('sumPoslovi'),
    opstina: document.getElementById('sumOpstina'),
    termin: document.getElementById('sumTermin'),
    dolazak: document.getElementById('sumDolazak'),
    cena: document.getElementById('sumCena'),
    cenaNote: document.getElementById('sumCenaNote'),
    wa: document.getElementById('btnWa'),
    copy: document.getElementById('btnCopy'),
    copyLabel: document.getElementById('copyLabel'),
    status: document.getElementById('copyStatus')
  };

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  function state() {
    var sel = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    var t = (form.querySelector('input[name="termin"]:checked') || {}).value || 'uskoro';
    return { sel: sel, opstina: opstina.value, termin: t, note: napomena.value.trim() };
  }

  function priceInfo(s) {
    var fixed = s.sel.filter(function (k) { return !SERVICES[k].perM2; });
    var hasPaint = s.sel.indexOf('krecenje') !== -1;
    var min = 0, max = 0;
    fixed.forEach(function (k) { min += SERVICES[k].min; max += SERVICES[k].max; });
    var urgent = s.termin === 'hitno';
    if (urgent && fixed.length) { min = Math.round(min * 1.2 / 100) * 100; max = Math.round(max * 1.2 / 100) * 100; }
    var text;
    if (!s.sel.length) text = '—';
    else if (!fixed.length) text = 'od ' + fmt(SERVICES.krecenje.min) + ' RSD/m²';
    else text = fmt(min) + ' – ' + fmt(max) + ' RSD' + (hasPaint ? ' + krečenje' : '');
    var note;
    if (!s.sel.length) note = 'Izaberite bar jedan posao da biste videli procenu.';
    else {
      var parts = [];
      if (hasPaint) parts.push('krečenje od ' + fmt(SERVICES.krecenje.min) + ' do ' + fmt(SERVICES.krecenje.max) + ' RSD/m²');
      if (urgent && fixed.length) parts.push('uključena doplata za hitan dolazak');
      if (s.opstina === 'Okolina Beograda') parts.push('dolazak van grada po dogovoru');
      note = parts.length ? parts.join(' · ').replace(/^./, function (c) { return c.toUpperCase(); }) : 'Konačna cena zavisi od obima posla i materijala.';
    }
    return { text: text, note: note };
  }

  function message(s) {
    var lines = ['Pozdrav, želim da prijavim posao za Majstor Takt.'];
    lines.push('Poslovi: ' + (s.sel.length ? s.sel.map(function (k) { return SERVICES[k].name; }).join(', ') : 'nije navedeno'));
    lines.push('Opština: ' + (s.opstina || 'nije navedena'));
    lines.push('Termin: ' + TIMING[s.termin].label);
    if (s.note) lines.push('Napomena: ' + s.note);
    var p = priceInfo(s);
    if (s.sel.length) lines.push('Orijentaciona procena sa sajta: ' + p.text);
    return lines.join('\n');
  }

  function render() {
    var s = state();
    if (s.sel.length) {
      el.poslovi.classList.remove('muted');
      el.poslovi.innerHTML = '';
      var ul = document.createElement('ul');
      s.sel.forEach(function (k) { var li = document.createElement('li'); li.textContent = SERVICES[k].name; ul.appendChild(li); });
      el.poslovi.appendChild(ul);
    } else {
      el.poslovi.classList.add('muted');
      el.poslovi.textContent = 'Još nije izabran nijedan posao';
    }
    el.opstina.textContent = s.opstina || 'Nije izabrana';
    el.opstina.classList.toggle('muted', !s.opstina);
    el.termin.textContent = TIMING[s.termin].label;
    el.dolazak.textContent = TIMING[s.termin].arrival;
    var p = priceInfo(s);
    el.cena.textContent = p.text;
    el.cenaNote.textContent = p.note;
    el.wa.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(message(s));
    el.status.textContent = '';
    el.copy.classList.remove('copied');
    el.copyLabel.textContent = 'Kopiraj upit';
  }

  form.addEventListener('change', render);
  napomena.addEventListener('input', render);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copied(ok) {
    if (ok) {
      el.copy.classList.add('copied');
      el.copyLabel.textContent = 'Upit je kopiran';
      el.status.textContent = 'Kopirano! Nalepite upit u WhatsApp, Viber ili SMS.';
    } else {
      el.status.textContent = 'Kopiranje nije uspelo. Označite tekst i kopirajte ručno.';
    }
  }
  el.copy.addEventListener('click', function () {
    var text = message(state());
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { copied(true); }, function () { copied(fallbackCopy(text)); });
    } else {
      copied(fallbackCopy(text));
    }
  });

  render();
})();
