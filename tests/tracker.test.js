const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const C = require("../tracker.js");

const MIN = 60000;

test("add job validates input", () => {
  const s = C.emptyState();
  const j = C.addJob(s, "  Website ", "Client A", "45,5");
  assert.equal(j.name, "Website");
  assert.equal(j.rate, 45.5);
  assert.throws(() => C.addJob(s, "   "), /required/);
  assert.throws(() => C.addJob(s, "X", "", "-3"), /rate/);
});

test("timer records an entry", () => {
  const s = C.emptyState();
  const j = C.addJob(s, "Logo", "Client B", 50);
  const t0 = Date.UTC(2027, 0, 5, 9, 0, 0);
  C.startTimer(s, j.id, t0);
  assert.throws(() => C.startTimer(s, j.id, t0), /already running/);
  const e = C.stopTimer(s, "drafts", t0 + 90 * MIN);
  assert.equal(C.durationMs(e), 90 * MIN);
  assert.equal(s.running, null);
  assert.equal(e.note, "drafts");
  assert.throws(() => C.stopTimer(s), /No timer/);
  assert.throws(() => C.startTimer(s, "missing"), /Unknown job/);
});

test("manual entries and validation", () => {
  const s = C.emptyState();
  const j = C.addJob(s, "Audit");
  C.addManualEntry(s, j.id, "2027-01-10", 45, "review");
  C.addManualEntry(s, j.id, "2027-01-11", "30");
  assert.equal(C.summary(s)[0].hours, 1.25);
  assert.equal(C.summary(s)[0].value, 0);
  assert.throws(() => C.addManualEntry(s, j.id, "10/01/2027", 10), /YYYY-MM-DD/);
  assert.throws(() => C.addManualEntry(s, j.id, "2027-01-10", 0), /greater than 0/);
  assert.throws(() => C.addManualEntry(s, j.id, "2027-01-10", 1500), /24 hours/);
});

test("summary computes value from rate", () => {
  const s = C.emptyState();
  const j = C.addJob(s, "App", "Client C", 40);
  C.addManualEntry(s, j.id, "2027-02-01", 150);
  const row = C.summary(s)[0];
  assert.equal(row.hours, 2.5);
  assert.equal(row.value, 100);
});

test("removing a job removes its entries and stops its timer", () => {
  const s = C.emptyState();
  const a = C.addJob(s, "A");
  const b = C.addJob(s, "B");
  C.addManualEntry(s, a.id, "2027-01-01", 60);
  C.addManualEntry(s, b.id, "2027-01-01", 30);
  C.startTimer(s, a.id, 0);
  C.removeJob(s, a.id);
  assert.equal(s.jobs.length, 1);
  assert.equal(s.entries.length, 1);
  assert.equal(s.running, null);
});

test("CSV export escapes and sorts", () => {
  const s = C.emptyState();
  const j = C.addJob(s, 'Site, "v2"', "Client; D", 10);
  C.addManualEntry(s, j.id, "2027-01-12", 60, "later");
  C.addManualEntry(s, j.id, "2027-01-11", 30, "earlier");
  const csv = C.toCSV(s);
  const lines = csv.trim().split("\n");
  assert.equal(lines[0], "date,start,end,job,client,minutes,hours,note");
  assert.ok(lines[1].startsWith("2027-01-11"));
  assert.ok(lines[1].includes('"Site, ""v2"""'));
  assert.ok(lines[1].includes('"Client; D"'));
  assert.equal(lines.length, 3);
});

test("serialize / deserialize round trip and corrupt data", () => {
  const s = C.emptyState();
  const j = C.addJob(s, "Keep");
  C.addManualEntry(s, j.id, "2027-01-01", 15);
  const back = C.deserialize(C.serialize(s));
  assert.deepEqual(back, s);
  assert.deepEqual(C.deserialize("{not json"), C.emptyState());
  assert.deepEqual(C.deserialize(null), C.emptyState());
});

test("duration formatting", () => {
  assert.equal(C.formatDuration(0), "0h 00m");
  assert.equal(C.formatDuration(125 * MIN), "2h 05m");
});

test("page references existing local assets and the storefront", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const asset of ["style.css", "tracker.js", "app.js"]) {
    assert.ok(html.includes(asset), asset);
    assert.ok(fs.existsSync(path.join(__dirname, "..", asset)), asset + " exists");
  }
  assert.ok(html.includes("https://savaeyon-coder.github.io/"));
  assert.ok(!/<script[^>]+src="http/.test(html), "no external scripts");
});
