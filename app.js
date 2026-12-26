(function () {
  'use strict';
  var H = window.Holidays, $ = function (id) { return document.getElementById(id); }, ds = null, country = '';
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmt(s) { return new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); }
  function range(h) { return h.start === h.end ? fmt(h.start) : fmt(h.start) + ' – ' + fmt(h.end); }
  function el(t, x, c) { var e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }
  function render() {
    var t = today(), list = H.filter(ds.holidays, country), tb = $('rows'); tb.textContent = '';
    list.forEach(function (h) { var tr = el('tr', null, h.end < t ? 'past' : ''); tr.appendChild(el('td', range(h) + (H.days(h) > 1 ? ' (' + H.days(h) + ' days)' : ''))); var n = el('td'); n.appendChild(el('div', h.name.en)); var ar = el('div', h.name.ar, 'ar'); ar.dir = 'rtl'; ar.lang = 'ar'; n.appendChild(ar); if (h.rule) n.appendChild(el('small', h.rule)); tr.appendChild(n); tr.appendChild(el('td', H.COUNTRIES[h.country].en)); var st = el('td'); st.appendChild(el('span', h.status, 'b ' + h.status)); tr.appendChild(st); tb.appendChild(tr); });
    var nx = H.filter(ds.holidays, country, t)[0];
    if (nx) { var dd = Math.round((Date.parse(nx.start + 'T00:00:00Z') - Date.parse(t + 'T00:00:00Z')) / 864e5); $('next').textContent = (dd <= 0 ? 'Today: ' : 'Next: ') + nx.name.en + ' in ' + H.COUNTRIES[nx.country].en + ', ' + range(nx) + (dd > 0 ? ' (in ' + dd + ' day' + (dd === 1 ? '' : 's') + ')' : '') + (nx.status === 'estimated' ? ', estimated' : '') + '.'; }
    else $('next').textContent = 'No more holidays in this list for ' + ds.year + '.';
    var tot = list.reduce(function (s, h) { return s + H.days(h); }, 0); $('total').textContent = list.length + ' holidays, ' + tot + ' days off in total' + (country ? ' in ' + H.COUNTRIES[country].en : '') + '. Updated ' + ds.updated + '.';
    $('src').textContent = 'Sources: ' + Object.keys(ds.sources).map(function (k) { return ds.sources[k]; }).join(' · ');
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === country)); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { country = b.dataset.c; render(); }; });
  function start(d) { ds = d; render(); }
  if (window.HOLIDAYS) return start(window.HOLIDAYS);
  fetch('data/2027.json').then(function (r) { return r.json(); }).then(start).catch(function () { $('next').textContent = 'Could not load data/2027.json.'; });
})();
