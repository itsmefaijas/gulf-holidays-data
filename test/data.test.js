const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const H = require('../holidays.js');
const ds = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', '2027.json'), 'utf8'));
test('dataset is valid', () => { assert.deepEqual(H.validate(ds), []); });
test('known 2027 facts', () => {
  const om = H.filter(ds.holidays, 'OM'), ae = H.filter(ds.holidays, 'AE');
  assert.equal(om.length, 8); assert.equal(om.reduce((s, h) => s + H.days(h), 0), 16, 'Oman announced 16 days off');
  assert.equal(H.isHoliday(ds.holidays, 'OM', '2027-03-10').id, 'om-2027-fitr'); assert.equal(H.isHoliday(ds.holidays, 'OM', '2027-03-13'), null);
  assert.equal(H.isHoliday(ds.holidays, 'AE', '2027-12-03').id, 'ae-2027-national'); assert.equal(H.next(ds.holidays, 'AE', '2027-06-07').id, 'ae-2027-mawlid');
  assert.ok(ae.filter(h => h.status === 'estimated').every(h => h.type === 'religious'), 'only religious dates are estimated');
});
test('validation catches mistakes', () => {
  const bad = { year: 2027, sources: {}, holidays: [{ id: 'x', country: 'ZZ', start: '2027-02-30', end: '2027-02-28', type: 'other', status: 'maybe', name: { en: 'X' } }, { id: 'x', country: 'OM', start: '2027-01-02', end: '2027-01-01', type: 'national', status: 'estimated', source: 's', name: { en: 'a', ar: 'b' } }] };
  const e = H.validate(bad).join('\n'); ['unknown country', 'bad date', 'bad status', 'bad type', 'needs English and Arabic names', 'needs a source link', 'duplicate id', 'end before start', 'need the rule'].forEach(m => assert.ok(e.includes(m), m));
});
test('exports', () => {
  const om = H.filter(ds.holidays, 'OM'), c = H.csv(om);
  assert.ok(c.startsWith('id,country,start,end,days,type,status,name_en,name_ar\nom-2027-isra-1,OM,2027-01-13,2027-01-13,1,religious,announced,Al Isra Wal Miraj,الإسراء والمعراج\n'));
  const i = H.ics(om); assert.match(i, /DTSTART;VALUE=DATE:20270308\r\nDTEND;VALUE=DATE:20270313\r\nSUMMARY:Oman: Eid Al Fitr\r\n/); assert.equal((i.match(/BEGIN:VEVENT/g) || []).length, 8);
  const built = fs.readFileSync(path.join(__dirname, '..', 'data', '2027.csv'), 'utf8'); assert.equal(built, H.csv(H.filter(ds.holidays)), 'data/2027.csv is up to date (run node build.js)');
});
test('weekends, long breaks, bridge days and working days', () => {
  const L = ds.holidays;
  assert.ok(H.weekend('OM', '2027-01-15') && H.weekend('OM', '2027-01-16') && !H.weekend('OM', '2027-01-17'), 'Oman: Friday and Saturday');
  assert.ok(H.weekend('AE', '2027-01-16') && H.weekend('AE', '2027-01-17') && !H.weekend('AE', '2027-01-15'), 'UAE: Saturday and Sunday');
  const om = H.breaks(L, 'OM', 2027);
  const fitr = om.find(b => b.holidays.includes('om-2027-fitr')); assert.deepEqual([fitr.start, fitr.end, fitr.days], ['2027-03-08', '2027-03-13', 6], 'Eid Al Fitr Monday to Friday runs into the weekend');
  const jan = om.find(b => b.holidays.includes('om-2027-isra-1')); assert.deepEqual([jan.start, jan.end, jan.days, jan.holidays.length], ['2027-01-13', '2027-01-16', 4, 2]);
  assert.ok(om.every(b => b.days >= 3));
  const br = H.bridges(L, 'AE', 2027, 2); assert.ok(br.length > 0); br.forEach(b => { assert.ok(b.leave.length >= 1 && b.leave.length <= 2); b.leave.forEach(d => assert.ok(!H.isOff(L, 'AE', d))); assert.ok(b.days >= b.leave.length + 3); });
  const nd = br.find(b => b.holidays.includes('ae-2027-national') && b.leave.length === 1); assert.deepEqual([nd.leave[0], nd.start, nd.end, nd.days], ['2027-12-01', '2027-12-01', '2027-12-05', 5], 'take Wednesday 1 Dec for 5 days off');
  for (let i = 1; i < br.length; i++) assert.ok(br[i - 1].days / br[i - 1].leave.length >= br[i].days / br[i].leave.length);
  assert.equal(H.workingDays(L, 'OM', '2027-03-01', '2027-03-14'), 6, 'Mon to Thu, Sun 7 and Sun 14'); assert.equal(H.workingDays(L, 'OM', '2027-03-14', '2027-03-01'), 0);
  assert.equal(H.addWorkingDays(L, 'OM', '2027-03-04', 1), '2027-03-07'); assert.equal(H.addWorkingDays(L, 'OM', '2027-03-07', 1), '2027-03-14', 'skips Eid and the weekend'); assert.equal(H.addWorkingDays(L, 'OM', '2027-03-06', 0), '2027-03-07');
});
test('hijri dates, calendar links, alarms and country files', () => {
  assert.equal(H.hijri('2027-03-08'), 'Ramadan 29, 1448 AH'); assert.match(H.hijri('2027-05-16', 'ar'), /^10 ذو الحجة 1448/);
  const h = ds.holidays.find(x => x.id === 'ae-2027-adha'); assert.ok(H.gcal(h).startsWith('https://calendar.google.com/calendar/render?action=TEMPLATE&text=United%20Arab%20Emirates%3A%20Arafat%20Day%20and%20Eid%20Al%20Adha%20(estimated)&dates=20270515/20270519&details='));
  const a = H.ics([h], 'X', { alarm: true }); assert.match(a, /BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Arafat Day and Eid Al Adha tomorrow\r\nTRIGGER:-PT15H\r\nEND:VALARM\r\nEND:VEVENT/); assert.ok(!/VALARM/.test(H.ics([h])));
  ['OM', 'AE'].forEach(c => { const f = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', '2027-' + c.toLowerCase() + '.json'), 'utf8')); assert.deepEqual(f, JSON.parse(JSON.stringify(H.countryFile(ds, c))), c + ' file is up to date (run node build.js)'); });
  assert.equal(H.countryFile(ds, 'OM').daysOff, 16);
});
