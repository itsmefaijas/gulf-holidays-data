(function () {
  'use strict';
  var H = window.Holidays, q = new URLSearchParams(location.search), c = H.COUNTRIES[q.get('c')] ? q.get('c') : 'OM', box = document.getElementById('w');
  if (q.get('theme') === 'dark') document.body.className = 'dark';
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function el(t, x, k) { var e = document.createElement(t); e.textContent = x; if (k) e.className = k; return e; }
  function show(ds) {
    var t = today(), n = H.next(ds.holidays, c, t); box.textContent = '';
    if (!n) { box.appendChild(el('div', 'No more ' + H.COUNTRIES[c].en + ' holidays in ' + ds.year + '.')); return; }
    var k = Math.max(0, Math.round((Date.parse(n.start + 'T00:00:00Z') - Date.parse(t + 'T00:00:00Z')) / 864e5));
    box.appendChild(el('small', 'Next public holiday in ' + H.COUNTRIES[c].en)); box.appendChild(el('b', k ? k + (k === 1 ? ' day' : ' days') : 'Today')); box.appendChild(el('div', n.name.en + (n.status === 'estimated' ? ' (estimated)' : ''), 'n'));
    var ar = el('div', n.name.ar, 'ar'); ar.dir = 'rtl'; ar.lang = 'ar'; box.appendChild(ar);
    box.appendChild(el('small', new Date(n.start + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) + (H.days(n) > 1 ? ' · ' + H.days(n) + ' days' : '')));
    var a = el('a', 'Gulf Holidays'); a.href = 'https://itsmefaijas.github.io/gulf-holidays-data/'; a.target = '_blank'; a.rel = 'noopener'; box.appendChild(a);
  }
  fetch('data/2027.json').then(function (r) { return r.json(); }).then(show).catch(function () { box.textContent = 'Could not load the holidays.'; });
})();
