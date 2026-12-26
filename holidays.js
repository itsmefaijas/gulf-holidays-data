/* Helpers for the holiday dataset: validation, filtering, CSV and iCalendar export. Browser: window.Holidays. Node: require('./holidays.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Holidays = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var COUNTRIES = { OM: { en: 'Oman', ar: 'عُمان' }, AE: { en: 'United Arab Emirates', ar: 'الإمارات' } }, STATUS = ['announced', 'fixed', 'estimated'], TYPES = ['national', 'religious'];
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
  function ics(list, stamp) {
    stamp = stamp || '20260101T000000Z'; var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//itsmefaijas//gulf-holidays-data//EN', 'CALSCALE:GREGORIAN'];
    list.forEach(function (h) { var endEx = new Date(Date.parse(h.end + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10).replace(/-/g, ''); L.push('BEGIN:VEVENT', 'UID:' + h.id + '@gulf-holidays-data', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + h.start.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + endEx, 'SUMMARY:' + icsText(COUNTRIES[h.country].en + ': ' + h.name.en + (h.status === 'estimated' ? ' (estimated)' : '')), 'DESCRIPTION:' + icsText(h.name.ar + (h.rule ? ' · ' + h.rule : '')), 'TRANSP:TRANSPARENT', 'END:VEVENT'); });
    L.push('END:VCALENDAR'); return L.join('\r\n') + '\r\n';
  }
  return { COUNTRIES: COUNTRIES, validate: validate, days: days, filter: filter, isHoliday: isHoliday, next: next, csv: csv, ics: ics };
});
