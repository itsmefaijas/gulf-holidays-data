/* Helpers for the holiday dataset: validation, filtering, CSV and iCalendar export. Browser: window.Holidays. Node: require('./holidays.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Holidays = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var COUNTRIES = { OM: { en: 'Oman', ar: 'عُمان' }, AE: { en: 'United Arab Emirates', ar: 'الإمارات' } }, STATUS = ['announced', 'fixed', 'estimated'], TYPES = ['national', 'religious'];
  /** usual weekend days (0 = Sunday): Oman Friday and Saturday; UAE Saturday and Sunday (federal government since 2022) */
  var WEEKEND = { OM: [5, 6], AE: [6, 0] };
  function ok(d) { return /^\d{4}-\d\d-\d\d$/.test(d) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d; }
  function days(h) { return Math.round((Date.parse(h.end + 'T00:00:00Z') - Date.parse(h.start + 'T00:00:00Z')) / 864e5) + 1; }
  function validate(ds) {
    var e = [], ids = {}; if (!ds || !Array.isArray(ds.holidays)) return ['"holidays" must be a list'];
    ds.holidays.forEach(function (h, i) {
      var w = (h.id || 'item ' + i) + ': ';
      if (!h.id || ids[h.id]) e.push(w + 'missing or duplicate id'); ids[h.id] = 1;
      if (!COUNTRIES[h.country]) e.push(w + 'unknown country'); if (!ok(h.start) || !ok(h.end)) e.push(w + 'bad date'); else if (h.end < h.start) e.push(w + 'end before start'); else if (days(h) > 10) e.push(w + 'longer than 10 days');
      if (String(h.start).slice(0, 4) !== String(ds.year) && String(h.end).slice(0, 4) !== String(ds.year)) e.push(w + 'not in ' + ds.year);
      if (STATUS.indexOf(h.status) < 0) e.push(w + 'bad status'); if (TYPES.indexOf(h.type) < 0) e.push(w + 'bad type');
      if (!h.name || !h.name.en || !h.name.ar) e.push(w + 'needs English and Arabic names'); if (!ds.sources || !/^https:\/\//.test(ds.sources[h.source] || '')) e.push(w + 'needs a source link');
      if (h.status === 'estimated' && !h.rule) e.push(w + 'estimated dates need the rule they follow');
    });
    return e;
  }
  function filter(list, country, from) { return list.filter(function (h) { return (!country || h.country === country) && (!from || h.end >= from); }).sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : a.country < b.country ? -1 : 1; }); }
  function isHoliday(list, country, date) { return list.filter(function (h) { return h.country === country && h.start <= date && h.end >= date; })[0] || null; }
  function next(list, country, today) { return filter(list, country, today)[0] || null; }
  function q(v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csv(list) { return ['id,country,start,end,days,type,status,name_en,name_ar'].concat(list.map(function (h) { return [h.id, h.country, h.start, h.end, days(h), h.type, h.status, h.name.en, h.name.ar].map(q).join(','); })).join('\n') + '\n'; }
  function icsText(s) { return String(s).replace(/[\\;,]/g, function (c) { return '\\' + c; }).replace(/\n/g, '\\n'); }
  function ics(list, stamp, opts) {
    stamp = stamp || '20260101T000000Z'; opts = opts || {}; var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//itsmefaijas//gulf-holidays-data//EN', 'CALSCALE:GREGORIAN'];
    list.forEach(function (h) { var endEx = new Date(Date.parse(h.end + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10).replace(/-/g, ''); L.push('BEGIN:VEVENT', 'UID:' + h.id + '@gulf-holidays-data', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + h.start.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + endEx, 'SUMMARY:' + icsText(COUNTRIES[h.country].en + ': ' + h.name.en + (h.status === 'estimated' ? ' (estimated)' : '')), 'DESCRIPTION:' + icsText(h.name.ar + (h.rule ? ' · ' + h.rule : '')), 'TRANSP:TRANSPARENT'); if (opts.alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(h.name.en + ' tomorrow'), 'TRIGGER:-PT15H', 'END:VALARM'); L.push('END:VEVENT'); });
    L.push('END:VCALENDAR'); return L.join('\r\n') + '\r\n';
  }
  function add(d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function dow(d) { return new Date(d + 'T00:00:00Z').getUTCDay(); }
  function weekend(country, d, wk) { return ((wk || WEEKEND)[country] || []).indexOf(dow(d)) >= 0; }
  /** a day off: weekend or public holiday */
  function isOff(list, country, d, wk) { return weekend(country, d, wk) || !!isHoliday(list, country, d); }
  /** stretches of 3 or more days off in a row that include a public holiday */
  function breaks(list, country, year, wk) {
    var out = [], d = year + '-01-01', end = year + '-12-31', cur = null;
    for (; d <= end; d = add(d, 1)) { if (isOff(list, country, d, wk)) { if (!cur) cur = { start: d, end: d, ids: [] }; cur.end = d; var h = isHoliday(list, country, d); if (h && cur.ids.indexOf(h.id) < 0) cur.ids.push(h.id); } else { if (cur && cur.ids.length && days(cur) >= 3) out.push(cur); cur = null; } }
    if (cur && cur.ids.length && days(cur) >= 3) out.push(cur);
    return out.map(function (b) { return { start: b.start, end: b.end, days: days(b), holidays: b.ids }; });
  }
  /** take up to maxLeave working days next to a holiday to get a longer break: [{leave:[dates], start, end, days, holidays}] best value first */
  function bridges(list, country, year, maxLeave, wk) {
    maxLeave = maxLeave || 2; var out = [], seen = {};
    filter(list, country).filter(function (h) { return h.start.slice(0, 4) === String(year) || h.end.slice(0, 4) === String(year); }).forEach(function (h) {
      for (var before = 0; before <= maxLeave; before++) for (var after = 0; after + before <= maxLeave; after++) {
        if (!before && !after) continue; var s = h.start, e = h.end, leave = [], okk = true, i;
        while (isOff(list, country, add(s, -1), wk)) s = add(s, -1);
        for (i = 0; i < before; i++) { s = add(s, -1); if (isOff(list, country, s, wk)) { okk = false; break; } leave.unshift(s); while (isOff(list, country, add(s, -1), wk)) s = add(s, -1); }
        while (isOff(list, country, add(e, 1), wk)) e = add(e, 1);
        for (i = 0; okk && i < after; i++) { e = add(e, 1); if (isOff(list, country, e, wk)) { okk = false; break; } leave.push(e); while (isOff(list, country, add(e, 1), wk)) e = add(e, 1); }
        if (!okk) continue; var k = leave.join(','); if (seen[k]) continue; seen[k] = 1;
        var ids = []; for (var d = s; d <= e; d = add(d, 1)) { var x = isHoliday(list, country, d); if (x && ids.indexOf(x.id) < 0) ids.push(x.id); }
        out.push({ leave: leave, start: s, end: e, days: days({ start: s, end: e }), holidays: ids });
      }
    });
    var best = {}; out.forEach(function (b) { var k = b.start + b.end; if (!best[k] || b.leave.length < best[k].leave.length) best[k] = b; });
    return Object.keys(best).map(function (k) { return best[k]; }).filter(function (b) { return b.days >= b.leave.length + 3; }).sort(function (a, b) { return b.days / b.leave.length - a.days / a.leave.length || b.days - a.days || (a.start < b.start ? -1 : 1); });
  }
  /** working days from..to (both included) */
  function workingDays(list, country, from, to, wk) { var n = 0; if (to < from) return 0; for (var d = from; d <= to; d = add(d, 1)) if (!isOff(list, country, d, wk)) n++; return n; }
  /** the date n working days after d (n = 0 gives d itself if it is a working day, else the next one) */
  function addWorkingDays(list, country, d, n, wk) { var x = d; while (isOff(list, country, x, wk)) x = add(x, 1); for (var i = 0; i < n; i++) { x = add(x, 1); while (isOff(list, country, x, wk)) x = add(x, 1); } return x; }
  /** Umm al-Qura Hijri date of a Gregorian date, using the browser's or Node's built-in calendar */
  function hijri(d, lang) { try { return new Intl.DateTimeFormat((lang === 'ar' ? 'ar-SA' : 'en') + '-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z')); } catch (e) { return ''; } }
  function gcal(h) { return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(COUNTRIES[h.country].en + ': ' + h.name.en + (h.status === 'estimated' ? ' (estimated)' : '')) + '&dates=' + h.start.replace(/-/g, '') + '/' + add(h.end, 1).replace(/-/g, '') + '&details=' + encodeURIComponent(h.name.ar + (h.rule ? ' · ' + h.rule : '')); }
  /** per-country file for apps: holidays plus long breaks */
  function countryFile(ds, country) { return { year: ds.year, updated: ds.updated, country: country, name: COUNTRIES[country], weekend: WEEKEND[country], sources: ds.sources, holidays: filter(ds.holidays, country), breaks: breaks(ds.holidays, country, ds.year), daysOff: filter(ds.holidays, country).reduce(function (a, h) { return a + days(h); }, 0) }; }
  return { COUNTRIES: COUNTRIES, WEEKEND: WEEKEND, validate: validate, days: days, filter: filter, isHoliday: isHoliday, next: next, csv: csv, ics: ics, add: add, weekend: weekend, isOff: isOff, breaks: breaks, bridges: bridges, workingDays: workingDays, addWorkingDays: addWorkingDays, hijri: hijri, gcal: gcal, countryFile: countryFile };
});
