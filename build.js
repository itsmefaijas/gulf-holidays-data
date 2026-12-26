#!/usr/bin/env node
'use strict';
/* Regenerates data/<year>.csv and data/<year>-<country>.ics from data/<year>.json. Usage: node build.js */
var fs = require('fs'), path = require('path'), H = require('./holidays');
fs.readdirSync(path.join(__dirname, 'data')).filter(function (f) { return /^\d{4}\.json$/.test(f); }).forEach(function (f) {
  var ds = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', f), 'utf8')), errs = H.validate(ds), y = ds.year;
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  fs.writeFileSync(path.join(__dirname, 'data', y + '.csv'), H.csv(H.filter(ds.holidays)));
  Object.keys(H.COUNTRIES).forEach(function (c) { fs.writeFileSync(path.join(__dirname, 'data', y + '-' + c.toLowerCase() + '.ics'), H.ics(H.filter(ds.holidays, c), ds.updated.replace(/-/g, '') + 'T000000Z')); });
  console.log(y + ': ' + ds.holidays.length + ' holidays, files written.');
});
