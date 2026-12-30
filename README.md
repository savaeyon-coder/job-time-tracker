# Job Time Tracker

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-none-brightgreen.svg)](index.html)
[![Live demo](https://img.shields.io/badge/demo-GitHub%20Pages-blue.svg)](https://savaeyon-coder.github.io/job-time-tracker/)

A free, private **time tracker for freelance jobs and client projects**. Create jobs, start and stop a timer or add time manually, see hours and value per job, and export everything to CSV.

**Live demo:** https://savaeyon-coder.github.io/job-time-tracker/

- Static app: plain HTML, CSS and JavaScript, no build step, no dependencies, no account.
- Private by design: data is stored only in your browser's local storage and never uploaded.
- Timer that survives page reloads.
- Manual entries by date and minutes.
- Summary per job: time, hours and value (hours x hourly rate).
- CSV export, JSON backup and restore.

## Use it

Open the [live demo](https://savaeyon-coder.github.io/job-time-tracker/), or run it locally:

```bash
git clone https://github.com/savaeyon-coder/job-time-tracker.git
cd job-time-tracker
```

Then open `index.html` in your browser (double-click it, or serve the folder with `python3 -m http.server`).

### Example workflow

1. Add a job, e.g. *Website redesign*, client *Client A*, hourly rate *45*.
2. Select the job and press **Start**; press **Stop** when you finish. Add an optional note.
3. Forgot the timer? Use **Add time manually** with the date and the minutes worked.
4. Check **Summary per job** for total hours and value.
5. **Export CSV** to use the entries in a spreadsheet or an invoice.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Styles |
| `tracker.js` | Pure logic (jobs, timer, entries, summary, CSV), usable in Node too |
| `app.js` | User interface and local storage |
| `tests/tracker.test.js` | Automated tests (`node --test`) |

## Tests

Requires Node.js 18 or newer:

```bash
node --test tests/*.test.js
```

## Limitations

- Data lives in one browser on one device. Clearing browser data deletes it, so export a JSON backup regularly.
- Only one timer can run at a time.
- Times are recorded in the browser's local time zone.

## Need a ready-made Excel version?

If you prefer spreadsheets, see the [SAVAELYON tools](https://savaeyon-coder.github.io/): **DP-003**, a macro-free Excel quote builder and job tracker, and **SVC-COM-01**, an Excel cash-flow dashboard.

## License

[MIT](LICENSE)
