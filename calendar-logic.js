// Reine Datums-/Freischaltlogik. Läuft im Browser (window.CalendarLogic) und in Node (require).
(function (root) {
  "use strict";

  var TZ = "Europe/Berlin";
  var YEAR = 2026;
  var DOORS = 24;

  var wallFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23"
  });

  // Wanduhrzeit in Berlin für einen Zeitpunkt – unabhängig von der Zeitzone des Geräts.
  function berlinParts(date) {
    var out = {};
    wallFormatter.formatToParts(date).forEach(function (p) {
      if (p.type !== "literal") out[p.type] = parseInt(p.value, 10);
    });
    return { y: out.year, m: out.month, d: out.day, h: out.hour % 24, mi: out.minute, s: out.second };
  }

  function berlinToday(date) {
    var p = berlinParts(date);
    return { y: p.y, m: p.m, d: p.d };
  }

  // UTC-Zeitpunkt von 00:00 Uhr Berliner Zeit an einem Kalendertag.
  function berlinMidnight(y, m, d) {
    var guess = Date.UTC(y, m - 1, d);
    var p = berlinParts(new Date(guess));
    var wall = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
    var offset = wall - guess;
    var t = guess - offset;
    // Nachjustieren, falls an diesem Tag die Sommer-/Winterzeit wechselt
    p = berlinParts(new Date(t));
    wall = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s);
    return t - (wall - Date.UTC(y, m - 1, d));
  }

  function dayIndex(day) {
    return Math.round(Date.UTC(day.y, day.m - 1, day.d) / 86400000);
  }

  function parseDateParam(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || "");
    if (!m) return null;
    var day = { y: +m[1], m: +m[2], d: +m[3] };
    var check = new Date(Date.UTC(day.y, day.m - 1, day.d));
    if (check.getUTCMonth() !== day.m - 1 || check.getUTCDate() !== day.d) return null;
    return day;
  }

  // phase: "before" (vor dem 1.12.), "during" (1.–24.12.), "after" (ab 25.12.)
  function getState(today) {
    var t = dayIndex(today);
    var start = dayIndex({ y: YEAR, m: 12, d: 1 });
    var end = dayIndex({ y: YEAR, m: 12, d: DOORS });
    if (t < start) return { phase: "before", unlocked: 0, todayDoor: null };
    if (t <= end) {
      var n = t - start + 1;
      return { phase: "during", unlocked: n, todayDoor: n };
    }
    return { phase: "after", unlocked: DOORS, todayDoor: null };
  }

  function isUnlocked(n, today) {
    return n <= getState(today).unlocked;
  }

  function daysUntilDoor(n, today) {
    return dayIndex({ y: YEAR, m: 12, d: n }) - dayIndex(today);
  }

  function lockedMessage(n, today) {
    var k = daysUntilDoor(n, today);
    if (k <= 0) return "";
    if (k === 1) return "Nur noch einmal schlafen, Mummel 🤍";
    var extras = [
      "Noch " + k + " Mal schlafen, Mummel 🤍",
      "Nicht schummeln, Mummel 😌 Noch " + k + " Mal schlafen.",
      "Geduld, mein Herz. Noch " + k + " Mal schlafen 🤍"
    ];
    return extras[n % extras.length];
  }

  var api = {
    TZ: TZ, YEAR: YEAR, DOORS: DOORS,
    berlinParts: berlinParts,
    berlinToday: berlinToday,
    berlinMidnight: berlinMidnight,
    parseDateParam: parseDateParam,
    getState: getState,
    isUnlocked: isUnlocked,
    daysUntilDoor: daysUntilDoor,
    lockedMessage: lockedMessage,
    startInstant: function () { return berlinMidnight(YEAR, 12, 1); }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CalendarLogic = api;
})(typeof window !== "undefined" ? window : this);
