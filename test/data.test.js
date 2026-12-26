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
