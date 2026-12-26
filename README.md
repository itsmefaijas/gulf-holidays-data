# Gulf Holidays Data

An open dataset of public holidays in **Oman** and the **UAE** for 2027, in JSON, CSV and calendar (.ics) files, with a small viewer and tests that check every entry.

**Viewer:** https://itsmefaijas.github.io/gulf-holidays-data/

## What is in it

| File | Contents |
|---|---|
| `data/2027.json` | Every holiday with start and end dates, English and Arabic names, type, status and source |
| `data/2027.csv` | The same as a spreadsheet |
| `data/2027-om.ics`, `data/2027-ae.ics` | Add to Google Calendar, Outlook or Apple Calendar |

Each holiday has a **status**:

- `announced`: published by the government. Oman's Ministry of Labour published the full 2027 calendar on 23 December 2026 (16 days off).
- `fixed`: the same date every year by law (UAE New Year's Day and National Day).
- `estimated`: worked out from the Umm al-Qura calendar and the official rule (for example "9 to 12 Dhu al-Hijjah"). The final dates depend on the moon sighting and on official announcements. Update them when the government confirms.

Holiday dates are days off, so they can differ from the date of the occasion itself (Oman sometimes moves a holiday next to the weekend).

## Use it

```js
const data = await (await fetch('https://itsmefaijas.github.io/gulf-holidays-data/data/2027.json')).json();
const H = require('./holidays.js');
H.isHoliday(data.holidays, 'OM', '2027-03-10'); // Eid Al Fitr
```

## Update the data

Edit `data/2027.json`, then run `node build.js` to rebuild the CSV and .ics files and `node --test` to check everything. The tests reject bad dates, missing Arabic names, missing sources and estimated dates without a rule.

## Sources

- Oman 2027: Ministry of Labour announcement, reported by Oman Observer (23 Dec 2026)
- UAE: the official UAE government portal (u.ae) public holidays page

Always check official announcements before booking travel or planning staff leave.

## License

MIT © Faijas Thacharakkal
