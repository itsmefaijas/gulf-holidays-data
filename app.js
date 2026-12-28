(function () {
  'use strict';
  var H = window.Holidays, $ = function (id) { return document.getElementById(id); }, ds = null, country = '', MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fmt(s) { return new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); }
  function range(a, b) { return a === b ? fmt(a) : fmt(a) + ' to ' + fmt(b); }
  function el(t, x, c) { var e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }
  function daysTo(d) { return Math.round((Date.parse(d + 'T00:00:00Z') - Date.parse(today() + 'T00:00:00Z')) / 864e5); }
  function list() { var t = today(), ty = $('fType').value, st = $('fStatus').value; return H.filter(ds.holidays, country).filter(function (h) { return (!ty || h.type === ty) && (!st || h.status === st) && ($('fPast').checked || h.end >= t || t > ds.year + '-12-31'); }); }
  function render() {
    var t = today(), rows = list(), tb = $('rows'), hj = $('fHijri').checked; tb.textContent = '';
    if (!rows.length) { var tr0 = el('tr'), td0 = el('td', 'No holidays match. Show past holidays or change the filters.'); td0.colSpan = 5; tr0.appendChild(td0); tb.appendChild(tr0); }
    rows.forEach(function (h) {
      var tr = el('tr', null, h.end < t ? 'past' : ''), d = el('td', range(h.start, h.end) + (H.days(h) > 1 ? ' (' + H.days(h) + ' days)' : '')); if (hj) d.appendChild(el('small', H.hijri(h.start), 'hj')); tr.appendChild(d);
      var n = el('td'); n.appendChild(el('div', h.name.en)); var ar = el('div', h.name.ar, 'ar'); ar.dir = 'rtl'; ar.lang = 'ar'; n.appendChild(ar); if (h.rule) n.appendChild(el('small', h.rule)); tr.appendChild(n);
      tr.appendChild(el('td', H.COUNTRIES[h.country].en)); var st = el('td'); st.appendChild(el('span', h.status, 'b ' + h.status)); tr.appendChild(st);
      var g = el('td'), a = el('a', '+ Google'); a.href = H.gcal(h); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', 'Add ' + h.name.en + ' to Google Calendar'); g.appendChild(a); tr.appendChild(g); tb.appendChild(tr);
    });
    var nx = H.filter(ds.holidays, country, t)[0];
    if (nx) { var dd = daysTo(nx.start); $('next').textContent = (dd <= 0 ? 'Today: ' : 'Next: ') + nx.name.en + ' in ' + H.COUNTRIES[nx.country].en + ', ' + range(nx.start, nx.end) + (dd > 0 ? ' (in ' + dd + ' day' + (dd === 1 ? '' : 's') + ')' : '') + (nx.status === 'estimated' ? ', estimated' : '') + '.'; }
    else $('next').textContent = 'No more holidays in this list for ' + ds.year + '.';
    var cd = $('cd'); cd.textContent = ''; Object.keys(H.COUNTRIES).filter(function (c) { return !country || c === country; }).forEach(function (c) { var n = H.next(ds.holidays, c, t), box = el('div'); if (!n) return; var k = Math.max(0, daysTo(n.start)); box.appendChild(el('b', k ? String(k) : 'Today')); box.appendChild(el('span', (k ? (k === 1 ? 'day' : 'days') + ' to ' : '') + n.name.en)); box.appendChild(el('small', H.COUNTRIES[c].en + ' · ' + fmt(n.start))); cd.appendChild(box); });
    var all = H.filter(ds.holidays, country), tot = all.reduce(function (s, h) { return s + H.days(h); }, 0); $('total').textContent = all.length + ' holidays, ' + tot + ' days off in total' + (country ? ' in ' + H.COUNTRIES[country].en : '') + '. Updated ' + ds.updated + '.';
    $('src').textContent = 'Sources: ' + Object.keys(ds.sources).map(function (k) { return ds.sources[k]; }).join(' · ');
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === country)); });
    year();
  }
  function year() {
    var box = $('months'), y = ds.year, t = today(); box.textContent = ''; $('yearNote').textContent = country ? 'Weekends shaded for ' + H.COUNTRIES[country].en + '.' : 'Pick Oman or UAE above to shade its weekends.';
    for (var m = 0; m < 12; m++) {
      var sec = el('div', null, 'mon'), tbl = el('table'), hd = el('tr'); sec.appendChild(el('h3', MONTHS[m])); ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(function (x) { hd.appendChild(el('th', x)); }); var th = el('thead'); th.appendChild(hd); tbl.appendChild(th); var tb = el('tbody'), tr = el('tr'), first = new Date(Date.UTC(y, m, 1)).getUTCDay(), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      for (var i = 0; i < first; i++) tr.appendChild(el('td'));
      for (var d = 1; d <= n; d++) {
        var ds2 = y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2), om = H.isHoliday(ds.holidays, 'OM', ds2), ae = H.isHoliday(ds.holidays, 'AE', ds2), cls = [];
        if ((!country || country === 'OM') && om) cls.push('om'); if ((!country || country === 'AE') && ae) cls.push('ae'); if (cls.length === 2) cls = ['both']; if (country && H.weekend(country, ds2)) cls.push('wk'); if (ds2 === t) cls.push('today');
        var td = el('td', String(d), cls.join(' ')); var names = [om && (!country || country === 'OM') ? 'Oman: ' + om.name.en : '', ae && (!country || country === 'AE') ? 'UAE: ' + ae.name.en : ''].filter(Boolean); if (names.length) td.title = names.join('\n');
        tr.appendChild(td); if ((first + d) % 7 === 0) { tb.appendChild(tr); tr = el('tr'); }
      }
      if (tr.children.length) tb.appendChild(tr); tbl.appendChild(tb); sec.appendChild(tbl); box.appendChild(sec);
    }
  }
  function name(id) { var h = ds.holidays.filter(function (x) { return x.id === id; })[0]; return h ? h.name.en : id; }
  function plan() {
    var c = $('pC').value, b = H.breaks(ds.holidays, c, ds.year), g = H.bridges(ds.holidays, c, ds.year, +$('pL').value), ul = $('brk'), ul2 = $('brg'); ul.textContent = ''; ul2.textContent = '';
    b.forEach(function (x) { var li = el('li'); li.appendChild(el('b', x.days + ' days off')); li.appendChild(el('span', ' · ' + range(x.start, x.end) + ' · ' + x.holidays.map(name).join(', '))); ul.appendChild(li); });
    if (!g.length) ul2.appendChild(el('li', 'No bridge days found for this choice.'));
    g.slice(0, 8).forEach(function (x) { var li = el('li'); li.appendChild(el('b', 'Take ' + x.leave.length + ', get ' + x.days)); li.appendChild(el('span', ' · leave on ' + x.leave.map(fmt).join(' and ') + ' · off ' + range(x.start, x.end) + ' · ' + x.holidays.map(name).join(', '))); ul2.appendChild(li); });
  }
  function work() {
    var c = $('wC').value, f = $('wF').value, t = $('wT').value;
    if (f && t) { var n = H.workingDays(ds.holidays, c, f, t), all = Math.max(0, Math.round((Date.parse(t) - Date.parse(f)) / 864e5) + 1); $('wOut').textContent = t < f ? 'The end date is before the start date.' : n + ' working day' + (n === 1 ? '' : 's') + ' in ' + all + ' calendar day' + (all === 1 ? '' : 's') + ' (' + (all - n) + ' off).'; }
    var k = parseInt($('wN').value, 10); if (f && k >= 0) { var r = H.addWorkingDays(ds.holidays, c, f, k); $('wAdd').textContent = k + ' working day' + (k === 1 ? '' : 's') + ' after ' + fmt(f) + ' is ' + fmt(r) + (r.slice(0, 4) !== String(ds.year) ? ' (past the data for ' + ds.year + ', so later holidays are not counted)' : '') + '.'; }
  }
  function embed() { var u = location.href.replace(/[#?].*$/, '').replace(/index\.html$/, '') + 'widget.html?c=' + $('eC').value + '&theme=' + $('eT').value; $('embed').value = '<iframe src="' + u + '" title="Next public holiday" width="320" height="150" style="border:0;border-radius:12px" loading="lazy"></iframe>'; $('ePrev').href = u; }
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { country = b.dataset.c; render(); }; });
  ['fPast', 'fHijri', 'fType', 'fStatus'].forEach(function (id) { $(id).onchange = render; });
  $('pC').onchange = $('pL').onchange = plan; ['wC', 'wF', 'wT', 'wN'].forEach(function (id) { $(id).addEventListener('input', work); $(id).addEventListener('change', work); });
  $('eC').onchange = $('eT').onchange = embed;
  $('eCopy').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText($('embed').value) : Promise.reject()).then(function () { $('eCopy').textContent = 'Copied'; }, function () { $('embed').select(); }); };
  $('icsDl').onclick = function () { var a = document.createElement('a'), l = list(); a.href = URL.createObjectURL(new Blob([H.ics(l, ds.updated.replace(/-/g, '') + 'T000000Z', { alarm: $('icsAlarm').checked })], { type: 'text/calendar' })); a.download = 'holidays-' + ds.year + (country ? '-' + country.toLowerCase() : '') + '.ics'; document.body.appendChild(a); a.click(); a.remove(); };
  $('print').onclick = function () { window.print(); };
  function start(d) { ds = d; var t = today(), y = String(d.year); $('wF').value = t.slice(0, 4) === y ? t : y + '-01-01'; $('wT').value = y + '-12-31'; render(); plan(); work(); embed(); }
  if (window.HOLIDAYS) return start(window.HOLIDAYS);
  fetch('data/2027.json').then(function (r) { return r.json(); }).then(start).catch(function () { $('next').textContent = 'Could not load data/2027.json.'; });
})();
