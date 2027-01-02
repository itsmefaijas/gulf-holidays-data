# Gulf Holidays Data

An open dataset of public holidays in **Oman** and the **UAE** for 2027, in JSON, CSV and calendar (.ics) files, with a small viewer and tests that check every entry.

**Viewer:** https://itsmefaijas.github.io/gulf-holidays-data/

## What is in it

| File | Contents |
|---|---|
| `data/2027.json` | Every holiday with start and end dates, English and Arabic names, type, status and source |
| `data/2027.csv` | The same as a spreadsheet |
| `data/2027-om.ics`, `data/2027-ae.ics` | Add to Google Calendar, Outlook or Apple Calendar |
| `data/2027-om.json`, `data/2027-ae.json` | One country each, with its weekend days, total days off and every long break (3+ days off in a row) |

Each holiday has a **status**:

- `announced`: published by the government. Oman's Ministry of Labour published the full 2027 calendar on 23 December 2026 (16 days off).
- `fixed`: the same date every year by law (UAE New Year's Day and National Day).
- `estimated`: worked out from the Umm al-Qura calendar and the official rule (for example "9 to 12 Dhu al-Hijjah"). The final dates depend on the moon sighting and on official announcements. Update them when the government confirms.

Holiday dates are days off, so they can differ from the date of the occasion itself (Oman sometimes moves a holiday next to the weekend).

## The viewer

- Countdown to the next holiday in each country, and the full list with Hijri dates, filters (type, status, past) and a "+ Google" calendar link on every holiday
- Download the list you see as a calendar file, with a reminder the day before if you like, or print it
- A year at a glance: 12 months with Oman and UAE holidays coloured and the chosen country's weekends shaded
- Long weekends and bridge days: every break you get with no leave, and where 1 to 3 days of leave give you the longest break (for example "Take 1, get 9")
- Working days calculator: working days between two dates, and the date that is N working days after a start date
- A small widget for your own website that shows the next holiday (`widget.html?c=OM` or `?c=AE`, add `&theme=dark`), with the embed code ready to copy

Weekends follow the usual rule: Friday and Saturday in Oman, Saturday and Sunday in the UAE.

## Use it

```js
const data = await (await fetch('https://itsmefaijas.github.io/gulf-holidays-data/data/2027.json')).json();
const H = require('./holidays.js');
H.isHoliday(data.holidays, 'OM', '2027-03-10'); // Eid Al Fitr
H.breaks(data.holidays, 'OM', 2027);          // long breaks with weekends
H.bridges(data.holidays, 'AE', 2027, 2);      // where 1 or 2 days of leave give a longer break
H.workingDays(data.holidays, 'OM', '2027-03-01', '2027-03-14'); // 6
H.addWorkingDays(data.holidays, 'OM', '2027-03-07', 1);          // '2027-03-14'
H.hijri('2027-03-08');                        // 'Ramadan 29, 1448 AH'
```

## Update the data

Edit `data/2027.json`, then run `node build.js` to rebuild the CSV, .ics and per-country JSON files and `node --test` to check everything. The tests reject bad dates, missing Arabic names, missing sources and estimated dates without a rule.

## Sources

- Oman 2027: Ministry of Labour announcement, reported by Oman Observer (23 Dec 2026)
- UAE: the official UAE government portal (u.ae) public holidays page

Always check official announcements before booking travel or planning staff leave.

## License

MIT © Faijas · AutoTechServe
