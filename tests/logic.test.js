// Ausführen mit:  node tests/logic.test.js
const assert = require("assert");
const L = require("../calendar-logic.js");

let passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ✓ " + name); }
  catch (e) { console.error("  ✗ " + name + "\n    " + e.message); process.exitCode = 1; }
}
const day = (s) => L.parseDateParam(s);
const unlockedList = (d) => Array.from({ length: 24 }, (_, i) => i + 1).filter((n) => L.isUnlocked(n, d));

console.log("Freischalt-Logik");

test("30.11.2026: nichts offen, Startscreen-Phase", () => {
  const s = L.getState(day("2026-11-30"));
  assert.strictEqual(s.phase, "before");
  assert.deepStrictEqual(unlockedList(day("2026-11-30")), []);
  assert.strictEqual(L.lockedMessage(1, day("2026-11-30")), "Nur noch einmal schlafen, Mummel 🤍");
});

test("1.12.2026: nur Türchen 1 offen und heute", () => {
  const s = L.getState(day("2026-12-01"));
  assert.strictEqual(s.phase, "during");
  assert.strictEqual(s.todayDoor, 1);
  assert.deepStrictEqual(unlockedList(day("2026-12-01")), [1]);
});

test("7.12.2026: Türchen 1–7 offen, 10 braucht noch 3 Mal schlafen", () => {
  const d = day("2026-12-07");
  assert.deepStrictEqual(unlockedList(d), [1, 2, 3, 4, 5, 6, 7]);
  assert.strictEqual(L.getState(d).todayDoor, 7);
  assert.strictEqual(L.daysUntilDoor(10, d), 3);
  assert.match(L.lockedMessage(10, d), /Noch 3 Mal schlafen/);
});

test("24.12.2026: alle 24 offen, Türchen 24 ist heute", () => {
  const d = day("2026-12-24");
  assert.strictEqual(unlockedList(d).length, 24);
  assert.strictEqual(L.getState(d).todayDoor, 24);
});

test("2.1.2027: alle offen zum Nachlesen, kein heutiges Türchen", () => {
  const s = L.getState(day("2027-01-02"));
  assert.strictEqual(s.phase, "after");
  assert.strictEqual(s.todayDoor, null);
  assert.strictEqual(unlockedList(day("2027-01-02")).length, 24);
});

console.log("Zeitzone Europe/Berlin");

test("1.12. 00:00 Berlin = 30.11. 23:00 UTC", () => {
  assert.strictEqual(new Date(L.startInstant()).toISOString(), "2026-11-30T23:00:00.000Z");
});

test("30.11. 23:30 UTC ist in Berlin schon der 1.12.", () => {
  assert.deepStrictEqual(L.berlinToday(new Date("2026-11-30T23:30:00Z")), { y: 2026, m: 12, d: 1 });
});

test("30.11. 22:59 UTC ist in Berlin noch der 30.11.", () => {
  assert.deepStrictEqual(L.berlinToday(new Date("2026-11-30T22:59:00Z")), { y: 2026, m: 11, d: 30 });
});

test("New York um 18:30 am 30.11. → in Berlin schon 1.12. (Geräte-Zeitzone egal)", () => {
  // 30.11. 18:30 in New York (UTC-5) = 23:30 UTC = 00:30 Berlin
  assert.deepStrictEqual(L.berlinToday(new Date("2026-11-30T18:30:00-05:00")), { y: 2026, m: 12, d: 1 });
});

console.log("URL-Parameter");

test("?date= wird geprüft", () => {
  assert.deepStrictEqual(day("2026-12-07"), { y: 2026, m: 12, d: 7 });
  assert.strictEqual(day("2026-02-31"), null);
  assert.strictEqual(day("quatsch"), null);
});

console.log(`\n${passed} Tests bestanden` + (process.exitCode ? " – es gab Fehler!" : " 🎄"));
