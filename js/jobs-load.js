// Reads the two job tabs of the team's Google Sheet each time the page opens.
// If Google can't be reached, or sends something that isn't the job list, the saved copy is shown with its date.
(function () {
  var SHEET = "1jKbH-cxcUJFzYkxdre_Pmvv6cmgYsjqTnU-2b0liP0E";
  var TABS = [
    { gid: "1794005891", needs: ["Group", "Level", "Job title", "Employer", "Place", "Direct link"] }, // Confirmed jobs
    { gid: "555000111", needs: ["Job title", "Employer", "Place", "Board date"] }                       // Job board only
  ];
  var WAIT = 15000;

  function parseCsv(text) {
    var rows = [], row = [], cell = "", quoted = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
        else cell += c;
      } else if (c === '"') quoted = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c !== "\r") cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function getTab(tab) {
    var stop = new AbortController();
    var timer = setTimeout(function () { stop.abort(); }, WAIT);
    return fetch("https://docs.google.com/spreadsheets/d/" + SHEET + "/export?format=csv&gid=" + tab.gid, { signal: stop.signal, credentials: "omit", referrerPolicy: "no-referrer" })
      .then(function (r) { if (!r.ok) throw new Error("Google answered " + r.status); return r.text(); })
      .then(function (t) {
        var rows = parseCsv(t);
        var ok = rows.length > 1 && tab.needs.every(function (h) { return rows[0].indexOf(h) !== -1; });
        if (!ok) throw new Error("Not the job list");
        return rows;
      })
      .finally(function () { clearTimeout(timer); });
  }

  function getSaved() {
    return new Promise(function (done, fail) {
      var s = document.createElement("script");
      s.src = "data/jobs-saved.js";
      s.onload = function () { window.SAVED_JOBS ? done(window.SAVED_JOBS) : fail(new Error("No saved copy")); };
      s.onerror = fail;
      document.head.append(s);
    });
  }

  function show(tabs) {
    var data = tabs.map(function (rows) { return { data: rows.map(function (row, i) { return { index_: i, row: row }; }) }; });
    var follow = function (u) { if (/^https?:\/\//i.test(String(u))) window.open(u, "_blank", "noopener"); };
    ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(JobBoard, { data: data, followLink: follow }));
  }

  Promise.all(TABS.map(getTab)).then(show, function (why) {
    console.info("Showing the saved copy:", why.message);
    return getSaved().then(function (saved) {
      var p = document.createElement("p");
      p.textContent = "We can't reach the live list right now. This is a saved copy from " + saved.date + ", so some jobs may have closed.";
      document.getElementById("jobs-note").append(p);
      show(saved.tabs);
    });
  }).catch(function () {
    document.querySelector(".jobs-wait").textContent = "The job list didn't load. Check your connection, then reload this page.";
  });
})();
