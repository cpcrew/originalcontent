// The job board, as tested on 30 December 2026. Built from source/board-original.html by source/build.py.
var JobBoard = (function () {
const import_react = { default: React, ...React };
const CITY_KEYS = { ny: "New York", la: "Los Angeles", both: "All" };
function sharedCity() { try { return CITY_KEYS[localStorage.getItem("cp-city")] || "All"; } catch (e) { return "All"; } }
function shareCity(v) { const k = Object.keys(CITY_KEYS).find((x) => CITY_KEYS[x] === v); if (k) try { localStorage.setItem("cp-city", k); } catch (e) {} }
const HOME_CITIES = ["New York", "Los Angeles"];
function homeCities(place) {
  if (/remote \(california\)|remote,\s*(los angeles|based in the los angeles area)/.test(place)) return ["Los Angeles"];
  if (/remote \(us east coast\)/.test(place)) return ["New York"];
  return HOME_CITIES;
}

var THEME = {
    name: "Call Sheet (Print)",
    fontHeading: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    fontBody: '"Helvetica Neue", Helvetica, Arial, sans-serif',
    bg: "#FFFFFF",
    lane: "#FFFFFF",
    card: "#FFFFFF",
    fg: "#0A0A0A",
    mutedText: "#555555",
    primary: "#0A0A0A",
    primaryFg: "#FFFFFF",
    secondary: "#0A0A0A",
    accent: "#0A0A0A",
    chartPalette: ["#0A0A0A"],
    status: {
      neutral: { bg: "#FFFFFF", fg: "#0A0A0A" },
      info: { bg: "#FFFFFF", fg: "#0A0A0A" },
      warning: { bg: "#FFFFFF", fg: "#0A0A0A" },
      review: { bg: "#FFFFFF", fg: "#0A0A0A" },
      delayed: { bg: "#FFFFFF", fg: "#0A0A0A" },
      danger: { bg: "#FFFFFF", fg: "#0A0A0A" },
      success: { bg: "#FFFFFF", fg: "#0A0A0A" }
    }
  };
  var BATCH_SIZE = 40;
  function slug(str) {
    return String(str || "item").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);
  }
  function isEmptyVal(val) {
    if (val === null || val === void 0)
      return true;
    const s = String(val).trim();
    return s === "" || s === "Not shown" || s === "Not stated" || s === "Not on posting" || s === "Not seen";
  }
  var MONTH_MAP = {
    jan: 0,
    january: 0,
    feb: 1,
    february: 1,
    mar: 2,
    march: 2,
    apr: 3,
    april: 3,
    may: 4,
    jun: 5,
    june: 5,
    jul: 6,
    july: 6,
    aug: 7,
    august: 7,
    sep: 8,
    sept: 8,
    september: 8,
    oct: 9,
    october: 9,
    nov: 10,
    november: 10,
    dec: 11,
    december: 11
  };
  function parseDateSafe(val) {
    if (isEmptyVal(val))
      return null;
    const str = String(val).trim();
    const isoMatch = str.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const dt = new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
      return Number.isNaN(dt.getTime()) ? null : dt;
    }
    const dmyMatch = str.match(/\b(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\b/);
    if (dmyMatch) {
      const m = MONTH_MAP[dmyMatch[2].toLowerCase()];
      if (m !== void 0) {
        const dt = new Date(Number(dmyMatch[3]), m, Number(dmyMatch[1]));
        return Number.isNaN(dt.getTime()) ? null : dt;
      }
    }
    return null;
  }
  function parseBoardClosingDate(boardDateVal) {
    if (isEmptyVal(boardDateVal))
      return null;
    const str = String(boardDateVal).trim();
    const afterKeyword = str.match(/(?:closes|ends)\s+(.+)/i);
    if (!afterKeyword)
      return null;
    const tail = afterKeyword[1];
    const fullDate = parseDateSafe(tail);
    if (fullDate)
      return fullDate;
    const dmMatch = tail.match(/\b(\d{1,2})\s+([A-Za-z]+)\b/);
    if (!dmMatch)
      return null;
    const m = MONTH_MAP[dmMatch[2].toLowerCase()];
    if (m === void 0)
      return null;
    const d = Number(dmMatch[1]);
    const postDate = parseDateSafe(str);
    if (!postDate)
      return null;
    const postYear = postDate.getFullYear();
    let candidate = new Date(postYear, m, d);
    if (candidate.getTime() < postDate.getTime()) {
      candidate = new Date(postYear + 1, m, d);
    }
    return Number.isNaN(candidate.getTime()) ? null : candidate;
  }
  function formatDateDisplay(dt) {
    if (!dt || Number.isNaN(dt.getTime()))
      return "";
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(dt);
  }
  function formatShortDate(dt) {
    if (!dt || Number.isNaN(dt.getTime()))
      return "";
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short"
    }).format(dt);
  }
  function formatCount(n) {
    return new Intl.NumberFormat("en-US").format(Number(n) || 0);
  }
  function isPostedMoreThan45DaysAgo(dt) {
    if (!dt || Number.isNaN(dt.getTime()))
      return false;
    const now = /* @__PURE__ */ new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const diffDays = Math.floor((today.getTime() - target.getTime()) / (1e3 * 60 * 60 * 24));
    return diffDays > 45;
  }
  function formatRelativeAge(dt, prefix = "Posted") {
    if (!dt || Number.isNaN(dt.getTime()))
      return "";
    const now = /* @__PURE__ */ new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const diffDays = Math.floor((today.getTime() - target.getTime()) / (1e3 * 60 * 60 * 24));
    if (diffDays <= 0)
      return `${prefix} today`;
    if (diffDays === 1)
      return `${prefix} yesterday`;
    if (diffDays < 14)
      return `${prefix} ${diffDays} days ago`;
    const weeks = Math.floor(diffDays / 7);
    if (weeks < 8)
      return `${prefix} ${weeks} weeks ago`;
    const months = Math.floor(diffDays / 30);
    return months === 1 ? `${prefix} 1 month ago` : `${prefix} ${months} months ago`;
  }
  function getAgeGroup(dt) {
    if (!dt || Number.isNaN(dt.getTime()))
      return "Posting date not shown";
    const now = /* @__PURE__ */ new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const diffDays = Math.floor((today.getTime() - target.getTime()) / (1e3 * 60 * 60 * 24));
    if (diffDays <= 7)
      return "Posted in the past 7 days";
    if (diffDays <= 14)
      return "Posted the week before";
    return "Posted 15 to 45 days ago";
  }
  function getEffectiveGroup(rawGroup, title) {
    const g = String(rawGroup || "").trim();
    if (g === "Creative" && /\b(?:design|designer|artworker|production\s+artist)\b/i.test(String(title || ""))) {
      return "Design";
    }
    return g;
  }
  function isWithinNext10Days(dt) {
    if (!dt || Number.isNaN(dt.getTime()))
      return false;
    const now = /* @__PURE__ */ new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    const diffDays = (target.getTime() - today.getTime()) / (1e3 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 10;
  }
  function hasNumericPay(val) {
    if (isEmptyVal(val))
      return false;
    return /\d/.test(String(val));
  }
  function formatPayDisplay(payVal, placeVal) {
    if (!hasNumericPay(payVal))
      return "";
    const str = String(payVal).trim();
    if (/^\d+(?:\.\d+)?$/.test(str)) {
      const num = Number(str);
      const isUk = /\b(uk|united kingdom|london|brighton|bristol|leeds|liverpool|nottingham|salford)\b/i.test(
        String(placeVal || "")
      );
      const formatted = new Intl.NumberFormat(isUk ? "en-GB" : "en-US", {
        maximumFractionDigits: str.includes(".") ? 2 : 0
      }).format(num);
      return `${isUk ? "\xA3" : "$"}${formatted}`;
    }
    return str;
  }
  function normalizeWorkMode(val) {
    if (isEmptyVal(val))
      return "Not stated";
    const s = String(val).trim().toLowerCase();
    if (s.includes("on site and remote shows") || s.includes("remote shoots")) {
      return "Not stated";
    }
    if (s.includes("not remote"))
      return "On-site";
    if (s.includes("flexible fridays") || s.includes("some on-site days")) {
      return "Hybrid or part week";
    }
    const dayNames = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
    const rangeMatch = s.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\s*(?:to|-|–)\s*(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/);
    if (rangeMatch) {
      const start = dayNames.indexOf(rangeMatch[1]);
      const end = dayNames.indexOf(rangeMatch[2]);
      const span = end >= start ? end - start + 1 : 7 - start + end + 1;
      if (span < 5)
        return "Hybrid or part week";
    }
    const mentionedDays = dayNames.filter((d) => new RegExp(`\\b${d}\\b`).test(s));
    if (mentionedDays.length > 0 && mentionedDays.length < 5) {
      return "Hybrid or part week";
    }
    const daysMatch = s.match(/\b(\d+)\+?(?:\s*[-–to]+\s*(\d+))?\s*(?:[a-z-]+\s+){0,2}days?\b/);
    if (daysMatch) {
      const maxDays = daysMatch[2] ? Number(daysMatch[2]) : Number(daysMatch[1]);
      if (maxDays < 5)
        return "Hybrid or part week";
      return "On-site";
    }
    if (s.includes("hybrid"))
      return "Hybrid or part week";
    if (s.includes("remote"))
      return "Remote";
    if (s.includes("office based") || s.includes("at the venue") || s.includes("full-time in the office") || s.includes("on site") || s.includes("on-site") || s.includes("in office")) {
      return "On-site";
    }
    return "Not stated";
  }
  function extractCanonicalCities(placeVal) {
    if (isEmptyVal(placeVal))
      return [];
    const raw = String(placeVal).trim();
    const s = raw.toLowerCase();
    const matched = [];
    if (/\b(los angeles|beverly hills|burbank|santa monica|calabasas|culver city|universal city|hollywood|west hollywood|studio city|el segundo|torrance|ventura county)\b/.test(s)) {
      matched.push("Los Angeles");
    }
    if (/\b(new york|brooklyn|jersey city)\b/.test(s)) {
      matched.push("New York");
    }
    if (/\blondon\b/.test(s)) {
      matched.push("London, UK");
    }
    if (/\bremote \(us\)/.test(s) || /\bremote \(california\)/.test(s) || /\bremote \(us east coast\)/.test(s) || /\bus \(office days not stated\)/.test(s) || /\b(us remote|us remote eligible)\b/.test(s) || /\bremote \(company in\b/.test(s) || /^us$/.test(s) || /\bremote,\s*(los angeles|based in the los angeles area)\b/.test(s)) {
      matched.push("Remote (US)");
      if (s.includes("remote"))
        homeCities(s).forEach((c) => matched.includes(c) || matched.push(c));
    }
    const otherCities = [
      [/\bsan francisco\b/, "San Francisco"],
      [/\bboston\b/, "Boston"],
      [/\bnashville\b/, "Nashville"],
      [/\bseattle\b/, "Seattle"],
      [/\bwashington(,?\s*dc)?\b/, "Washington, DC"],
      [/\bsan bruno\b/, "San Bruno"],
      [/\bbethesda\b/, "Bethesda"],
      [/\bberlin\b/, "Berlin"],
      [/\bbrighton\b/, "Brighton, UK"],
      [/\bbristol\b/, "Bristol, UK"],
      [/\bleeds\b/, "Leeds, UK"],
      [/\bliverpool\b/, "Liverpool, UK"],
      [/\bnottingham\b/, "Nottingham, UK"],
      [/\bsalford\b/, "Salford, UK"]
    ];
    otherCities.forEach(([regex, label]) => {
      if (regex.test(s))
        matched.push(label);
    });
    if (matched.length === 0) {
      matched.push(raw);
    }
    return matched;
  }
  var FIELD_RULES = [
    ["Design", /\b(designer|design director|design lead|artworker|production artist)\b/i],
    ["Production", /\b(producer|producers|production|music videos)\b/i],
    ["Talent booking", /\b(talent|casting|booking|bookings|influencer|creators|creator (partnerships?|relations|management))\b/i],
    ["Design", /\bdesign\b/i],
    ["Production", /\b(project manager|project management|event|events|experiential|operations|resource|studio manager|touring|vj)\b/i],
    ["Creative", /\b(creative|copy|copywriter|art director|content|editor|social|socials|community|video|animator|animation|motion)\b/i]
  ];
  var LEVEL_RULES = [
    ["Junior", /\b(assistant|junior|intern|trainee)\b/i],
    ["Senior", /\b(senior|sr)\b(?!.*\b(creative director|director of|head)\b)/i],
    ["Junior", /\bcoordinator\b/i],
    ["Mid", /\bart director\b|\bmid[/-]/i],
    ["Director and up", /\b(director|head|vp|svp|evp|chief|president|executive producer|acd)\b/i],
    ["Senior", /\b(lead|principal|supervisor)\b/i]
  ];
  var CONTRACT_TITLE = /\b(freelance|freelancer|contract|temp|temporary|ftc|fixed[- ]term|maternity cover|mat cover|seasonal|project-based|job share)\b/i;
  var CONTRACT_NOTE = /contract: (?!permanent)[^.]*(contract|fixed|month|maternity|freelance|temporary)|(short|month|year) contract\b|listed as temporary|calls it freelance|freelance podcast/i;
  function firstMatch(rules, title, fallback) {
    const hit = rules.find(([, pattern]) => pattern.test(title));
    return hit ? hit[0] : fallback;
  }
  function isContract(row, cIdx) {
    return CONTRACT_TITLE.test(String(row[cIdx.title] || "")) || CONTRACT_NOTE.test(String(row[cIdx.whyFit] || ""));
  }
  function getLevel(row, cIdx) {
    return isContract(row, cIdx) ? "Contract work" : row[cIdx.level];
  }
  function toIso(d) {
    if (!d)
      return "";
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function fromBoard(item, cIdx) {
    const [title, employer, place, pay, boardDate, link] = item.row;
    const when = String(boardDate || "").trim();
    const seen = /^seen\b/i.test(when);
    const row = Array(16).fill("");
    row[cIdx.group] = firstMatch(FIELD_RULES, String(title || ""), "Artist and label relations");
    row[cIdx.level] = firstMatch(LEVEL_RULES, String(title || ""), "Mid");
    row[cIdx.title] = title;
    row[cIdx.employer] = employer;
    row[cIdx.place] = place;
    row[cIdx.officeDays] = /remote|hybrid|in office|office days/i.test(String(place)) ? place : "";
    row[cIdx.pay] = pay;
    row[cIdx.firstPosted] = seen ? "" : toIso(parseDateSafe(when));
    row[cIdx.closingDate] = toIso(parseBoardClosingDate(when));
    row[cIdx.link] = link;
    return { index_: `b${item.index_}`, row, isBoard: true, seenDate: seen ? parseDateSafe(when) : null, adEnds: /\bends\b/i.test(when) };
  }
  function splitNote(note) {
    const text = String(note || "");
    const stop = "(?= Work rights:| Contract:| The closing| Closes at|$)";
    const find = (label) => (text.match(new RegExp(`${label}: (.*?)${stop}`)) || [])[1] || "";
    return {
      note: text.replace(new RegExp(` ?(Work rights|Contract): .*?${stop}`, "g"), "").trim(),
      contract: find("Contract").replace(/\.$/, "").replace(/^Contract, /, ""),
      workRights: find("Work rights")
    };
  }
  function foldText(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }
  var SHORT_NAMES = { ny: "new york", nyc: "new york", la: "los angeles" };
  function searchWords(query) {
    return foldText(query).split(/[\s\/,()\u2013\u2014-]+/).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")).filter(Boolean).flatMap((w) => (SHORT_NAMES[w] || w).split(" "));
  }
  function hasClosed(item, cIdx) {
    const closing = parseDateSafe(item.row[cIdx.closingDate]);
    const now = /* @__PURE__ */ new Date();
    return !!closing && closing < new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  var FIELD_TILES = [
    { value: "Production", name: "Production", color: "#FFDB39", ink: "#0A0A0A" },
    { value: "Creative", name: "Creative", color: "#BA4433", ink: "#FFFFFF" },
    { value: "Design", name: "Design", color: "#5C85BD", ink: "#0A0A0A" },
    { value: "Talent booking", name: "Talent booking", color: "#CEE2D7", ink: "#0A0A0A" },
    { value: "Artist and label relations", name: "Artist and label", color: "#F18D85", ink: "#0A0A0A" }
  ];
  var LEVEL_NAMES = { "Director and up": "Director or above", "Contract work": "Contract", "Junior": "Entry level" };
  function brandFirst(name) {
    const m = String(name).match(/^(Live Nation|Condé Nast|Sony Music|Paramount|Amazon|Apple|Fox Entertainment|Universal Music UK) \(([A-Z].*)\)$/);
    if (!m)
      return name;
    return m[2].startsWith(m[1]) ? m[2] : `${m[2]} (${m[1]})`;
  }
  var CITY_NAMES = { "London, UK": "London", "Remote (US)": "Remote in the US", "Remote, UK": "Remote in the UK", "Remote, global": "Remote, anywhere" };
  var OFFICE_NAMES = { "Hybrid or part week": "Hybrid", "On-site": "On site" };
  var FOCUS_RING = "focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px]";
  function FilterMenu({ label, allText, value, options, counts, names, onChange, className, wrapClassName, ink }) {
    const chosen = value !== "All";
    const shown = options.filter((o) => (counts[o] || 0) > 0 || o === value);
    const displayText = chosen ? (names == null ? void 0 : names[value]) || value : allText;
    const menuSlug = slug(label);
    return /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `filter-menu-${menuSlug}-wrap`, className: wrapClassName || "" }, /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `filter-menu-${menuSlug}-label`, className: "text-[16px] font-bold mb-0.5 sm:mb-1.5", style: { color: ink } }, label), /* @__PURE__ */ import_react.default.createElement(
      "label",
      {
        "data-canvas-id": `filter-menu-${menuSlug}`,
        className: `relative w-full inline-flex items-center justify-between gap-2 min-h-[44px] px-3 py-2 border-2 border-[#0A0A0A] text-[16px] cursor-pointer ${FOCUS_RING} focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-[3px] focus-within:outline-[#0A0A0A] ${chosen ? "font-bold bg-[#0A0A0A] text-white" : "bg-white text-[#0A0A0A]"} ${className || ""}`,
        style: { borderColor: ink, outlineColor: ink }
      },
      /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `filter-menu-${menuSlug}-text`, className: "truncate" }, displayText),
      /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `filter-menu-${menuSlug}-arrow`, "aria-hidden": "true", className: "text-[12px] shrink-0" }, "\u25BE"),
      /* @__PURE__ */ import_react.default.createElement(
        "select",
        {
          "data-canvas-id": `filter-menu-${menuSlug}-select`,
          "aria-label": label,
          value,
          onChange: (e) => onChange(e.target.value),
          className: "absolute inset-0 w-full h-full opacity-0 cursor-pointer text-[16px]"
        },
        /* @__PURE__ */ import_react.default.createElement("option", { "data-canvas-id": `filter-menu-${menuSlug}-opt-all`, value: "All" }, allText, " (", formatCount(counts.All || 0), ")"),
        shown.map((o) => /* @__PURE__ */ import_react.default.createElement("option", { key: o, "data-canvas-id": `filter-menu-${menuSlug}-opt-${slug(o)}`, value: o }, (names == null ? void 0 : names[o]) || o, " (", formatCount(counts[o] || 0), ")"))
      )
    ));
  }
  function FilterPanel({ total, field, level, city, office, fieldCounts, levelCounts, cityCounts, officeCounts, levels, cities, offices, onField, onLevel, onCity, onOffice, onClear }) {
    const tile = FIELD_TILES.find((t) => t.value === field);
    const ink = tile ? tile.ink : "#0A0A0A";
    const [open, setOpen] = (0, import_react.useState)(false);
    const inMenus = [level, city, office].filter((v) => v !== "All").length;
    const chosenNames = [
      tile && tile.name,
      level !== "All" && (LEVEL_NAMES[level] || level),
      city !== "All" && (HOME_CITIES.includes(city) && office === "All" ? `${city} or US remote` : CITY_NAMES[city] || city),
      office !== "All" && (OFFICE_NAMES[office] || office)
    ].filter(Boolean);
    return /* @__PURE__ */ import_react.default.createElement(
      "section",
      {
        "data-canvas-id": "filter-panel",
        "aria-label": "Filters",
        className: `my-2 sm:my-4 space-y-2 sm:space-y-4 ${tile ? "p-3 sm:p-7" : ""}`,
        style: { backgroundColor: tile ? tile.color : "#FFFFFF", color: ink }
      },
      /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "filter-panel-field-group", className: "space-y-2" }, /* @__PURE__ */ import_react.default.createElement(
        "h2",
        {
          "data-canvas-id": "filter-panel-question",
          className: "text-[22px] sm:text-[40px] font-bold leading-tight tracking-tight",
          style: { color: ink }
        },
        "What kind of work do you do?"
      ), /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "filter-panel-tiles", role: "group", "aria-label": "Type of work", className: "grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-5 gap-2" }, FIELD_TILES.map((t, i) => {
        const on = t.value === field;
        const count = fieldCounts[t.value] || 0;
        return /* @__PURE__ */ import_react.default.createElement(
          "button",
          {
            key: t.value,
            type: "button",
            "data-canvas-id": `filter-tile-${slug(t.value)}`,
            "aria-pressed": on,
            onClick: () => onField(on ? "All" : t.value),
            className: `min-w-0 min-h-[48px] md:min-h-[118px] px-2.5 py-2 md:p-3.5 flex items-center md:items-start md:flex-col justify-between gap-2 text-left border-2 cursor-pointer hover:underline ${i === 4 ? "min-[360px]:col-span-2 md:col-span-1" : ""} ${FOCUS_RING}`,
            style: {
              backgroundColor: on ? ink : tile ? "transparent" : t.color,
              color: on ? tile.color : tile ? ink : t.ink,
              borderColor: tile ? ink : t.color,
              outlineColor: ink
            }
          },
          /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `filter-tile-${slug(t.value)}-name`, className: "text-[16px] font-bold leading-snug" }, t.name),
          /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `filter-tile-${slug(t.value)}-count`, className: "text-[18px] md:text-[36px] font-bold leading-none shrink-0" }, formatCount(count))
        );
      }))),
      import_react.default.createElement("button", { type: "button", className: `filters-btn ${FOCUS_RING}`, "aria-expanded": open, "aria-controls": "filter-menus", onClick: () => setOpen(!open), style: { borderColor: ink, outlineColor: ink } }, inMenus ? `Filters (${inMenus})` : "Filters", import_react.default.createElement("span", { "aria-hidden": "true" }, open ? "\u2013" : "+")),
      /* @__PURE__ */ import_react.default.createElement("div", { id: "filter-menus", "data-open": open, "data-canvas-id": "filter-panel-menus", className: "grid grid-cols-2 sm:grid-cols-3 gap-2" }, /* @__PURE__ */ import_react.default.createElement(
        FilterMenu,
        {
          label: "Level",
          allText: "All levels",
          value: level,
          options: levels,
          counts: levelCounts,
          names: LEVEL_NAMES,
          onChange: onLevel,
          ink
        }
      ), /* @__PURE__ */ import_react.default.createElement(
        FilterMenu,
        {
          label: "City",
          allText: "All cities",
          value: city,
          options: cities,
          counts: cityCounts,
          names: CITY_NAMES,
          onChange: onCity,
          ink
        }
      ), /* @__PURE__ */ import_react.default.createElement(
        FilterMenu,
        {
          label: "Office or remote",
          allText: "Either",
          value: office,
          options: offices,
          counts: officeCounts,
          names: OFFICE_NAMES,
          onChange: onOffice,
          wrapClassName: "col-span-2 sm:col-span-1",
          ink
        }
      )),
      /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "filter-panel-summary", className: "flex flex-wrap items-center justify-between gap-2 pt-1" }, /* @__PURE__ */ import_react.default.createElement("p", { "data-canvas-id": "filter-panel-count", className: "text-[20px] font-bold leading-tight", style: { color: ink } }, `${total.toLocaleString("en-US")} ${total === 1 ? "job" : "jobs"}`, chosenNames.length > 0 ? `: ${chosenNames.join(", ")}` : ""), chosenNames.length > 0 && /* @__PURE__ */ import_react.default.createElement(
        "button",
        {
          type: "button",
          "data-canvas-id": "filter-panel-clear-btn",
          onClick: onClear,
          className: `min-h-[44px] sm:min-h-0 py-1 text-[16px] font-bold underline cursor-pointer ${FOCUS_RING}`,
          style: { color: ink, outlineColor: ink, backgroundColor: "transparent" }
        },
        /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": "filter-panel-clear-text" }, "Show all jobs")
      ))
    );
  }
  function JobBoard({ data, updateItem, deleteItem, insertItem, moveItem, followLink }) {
    var _a, _b, _c, _d, _e, _f;
    const [activeTab, setActiveTab] = (0, import_react.useState)("confirmed");
    const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
    const [selectedGroup, setSelectedGroup] = (0, import_react.useState)("All");
    const [selectedLevel, setSelectedLevel] = (0, import_react.useState)("All");
    const [selectedChangeType, setSelectedChangeType] = (0, import_react.useState)("All");
    const [selectedChangeDate, setSelectedChangeDate] = (0, import_react.useState)("All");
    const [selectedCity, setSelectedCity] = (0, import_react.useState)(sharedCity);
    const [selectedWorkMode, setSelectedWorkMode] = (0, import_react.useState)("All");
    const [hideOlder45, setHideOlder45] = (0, import_react.useState)(false);
    const [payListedOnly, setPayListedOnly] = (0, import_react.useState)(false);
    const [closingSoonOnly, setClosingSoonOnly] = (0, import_react.useState)(false);
    const [sortBy, setSortBy] = (0, import_react.useState)("newest");
    const [expandedKey, setExpandedKey] = (0, import_react.useState)(null);
    const [visibleCount, setVisibleCount] = (0, import_react.useState)(BATCH_SIZE);
    const listRef = (0, import_react.useRef)(null);
    const barRef = (0, import_react.useRef)(null);
    const titleBtnRefs = (0, import_react.useRef)({});
    const applyBtnRefs = (0, import_react.useRef)({});
    const pendingFocusIdxRef = (0, import_react.useRef)(null);
    const closingByLabel = (0, import_react.useMemo)(() => {
      const now = /* @__PURE__ */ new Date();
      const target = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 10);
      return `Closing by ${formatShortDate(target)}`;
    }, []);
    const scrollToBarIfNeeded = () => {
      if (barRef.current) {
        const above = barRef.current.previousElementSibling;
        const edge = above ? above.getBoundingClientRect().bottom : 0;
        if (edge < 0) {
          window.scrollTo({ top: window.scrollY + edge, behavior: "auto" });
        }
      }
    };
    const confirmedRange = data == null ? void 0 : data[0];
    const boardRange = data == null ? void 0 : data[1];
    const changesRange = data == null ? void 0 : data[2];
    const confirmedHeaders = ((_b = (_a = confirmedRange == null ? void 0 : confirmedRange.data) == null ? void 0 : _a[0]) == null ? void 0 : _b.row) || [];
    const boardHeaders = ((_d = (_c = boardRange == null ? void 0 : boardRange.data) == null ? void 0 : _c[0]) == null ? void 0 : _d.row) || [];
    const changesHeaders = ((_f = (_e = changesRange == null ? void 0 : changesRange.data) == null ? void 0 : _e[0]) == null ? void 0 : _f.row) || [];
    const cIdx = (0, import_react.useMemo)(() => {
      const find = (name) => confirmedHeaders.findIndex((h) => String(h).trim().toLowerCase() === name.toLowerCase());
      return {
        group: find("Group") !== -1 ? find("Group") : 0,
        level: find("Level") !== -1 ? find("Level") : 1,
        title: find("Job title") !== -1 ? find("Job title") : 2,
        employer: find("Employer") !== -1 ? find("Employer") : 3,
        place: find("Place") !== -1 ? find("Place") : 4,
        officeDays: find("Office days") !== -1 ? find("Office days") : 5,
        pay: find("Pay") !== -1 ? find("Pay") : 6,
        firstPosted: find("First posted") !== -1 ? find("First posted") : 7,
        older45: find("Older than 45 days") !== -1 ? find("Older than 45 days") : 8,
        closingDate: find("Closing date") !== -1 ? find("Closing date") : 9,
        yearsAsked: find("Years asked") !== -1 ? find("Years asked") : 10,
        whyFit: find("Why it could fit") !== -1 ? find("Why it could fit") : 11,
        link: find("Direct link") !== -1 ? find("Direct link") : 12,
        checkedOn: find("Checked on") !== -1 ? find("Checked on") : 13
      };
    }, [confirmedHeaders]);
    const confirmedRows = (0, import_react.useMemo)(
      () => ((confirmedRange == null ? void 0 : confirmedRange.data) || []).filter((r) => {
        if (!(r.index_ > 0 && r.row && r.row.some((c) => c !== null && c !== "")))
          return false;
        const postedDt = parseDateSafe(r.row[cIdx.firstPosted]);
        if (postedDt && isPostedMoreThan45DaysAgo(postedDt))
          return false;
        return true;
      }),
      [confirmedRange, cIdx.firstPosted]
    );
    const boardRows = (0, import_react.useMemo)(
      () => ((boardRange == null ? void 0 : boardRange.data) || []).filter((r) => {
        if (!(r.index_ > 0 && r.row && r.row.some((c) => c !== null && c !== "")))
          return false;
        const rawDate = String(r.row[4] || "").trim();
        if (!/^seen\b/i.test(rawDate)) {
          const postedDt = parseDateSafe(rawDate);
          if (postedDt && isPostedMoreThan45DaysAgo(postedDt))
            return false;
        }
        return true;
      }),
      [boardRange]
    );
    const allJobs = (0, import_react.useMemo)(
      () => [...confirmedRows, ...boardRows.map((item) => fromBoard(item, cIdx))].filter((item) => !hasClosed(item, cIdx)),
      [confirmedRows, boardRows, cIdx]
    );
    const changesRows = (0, import_react.useMemo)(
      () => ((changesRange == null ? void 0 : changesRange.data) || []).filter((r) => r.index_ > 0 && r.row && r.row.some((c) => c !== null && c !== "")),
      [changesRange]
    );
    const groups = (0, import_react.useMemo)(() => {
      const set = /* @__PURE__ */ new Set();
      allJobs.forEach((r) => {
        const g = getEffectiveGroup(r.row[cIdx.group], r.row[cIdx.title]);
        if (g)
          set.add(g);
      });
      const arr = Array.from(set);
      const designIdx = arr.indexOf("Design");
      const creativeIdx = arr.indexOf("Creative");
      if (designIdx !== -1 && creativeIdx !== -1) {
        arr.splice(designIdx, 1);
        const newCreativeIdx = arr.indexOf("Creative");
        arr.splice(newCreativeIdx + 1, 0, "Design");
      }
      return arr;
    }, [allJobs, cIdx.group, cIdx.title]);
    const levels = (0, import_react.useMemo)(() => {
      const order = ["Junior", "Mid", "Senior", "Director and up", "Contract work"];
      const set = /* @__PURE__ */ new Set();
      allJobs.forEach((r) => {
        const l = getLevel(r.row, cIdx);
        if (l)
          set.add(String(l));
      });
      return Array.from(set).sort((a, b) => {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        if (ia !== -1 && ib !== -1)
          return ia - ib;
        if (ia !== -1)
          return -1;
        if (ib !== -1)
          return 1;
        return a.localeCompare(b);
      });
    }, [allJobs, cIdx]);
    const workModeCounts = (0, import_react.useMemo)(() => {
      const counts = {};
      allJobs.forEach((r) => {
        const mode = normalizeWorkMode(r.row[cIdx.officeDays]);
        counts[mode] = (counts[mode] || 0) + 1;
      });
      return counts;
    }, [allJobs, cIdx.officeDays]);
    const workModes = (0, import_react.useMemo)(() => {
      const order = ["Remote", "Hybrid or part week", "On-site", "Not stated"];
      return order.filter((m) => (workModeCounts[m] || 0) > 0);
    }, [workModeCounts]);
    const cityCounts = (0, import_react.useMemo)(() => {
      const counts = {};
      allJobs.forEach((r) => {
        const uniqueCities = new Set(extractCanonicalCities(r.row[cIdx.place]));
        uniqueCities.forEach((city) => {
          counts[city] = (counts[city] || 0) + 1;
        });
      });
      return counts;
    }, [allJobs, cIdx.place]);
    const cities = (0, import_react.useMemo)(() => {
      return Object.keys(cityCounts).sort((a, b) => (cityCounts[b] || 0) - (cityCounts[a] || 0) || a.localeCompare(b));
    }, [cityCounts]);
    const checkedDatesSummary = (0, import_react.useMemo)(() => {
      let oldest = null;
      let latest = null;
      confirmedRows.forEach((r) => {
        const dt = parseDateSafe(r.row[cIdx.checkedOn]);
        if (dt) {
          if (!oldest || dt < oldest)
            oldest = dt;
          if (!latest || dt > latest)
            latest = dt;
        }
      });
      if (!oldest || !latest)
        return { oldest: null, allSame: true };
      return { oldest, latest, allSame: oldest.getTime() === latest.getTime() };
    }, [confirmedRows, cIdx.checkedOn]);
    const recentUpdatesSummary = (0, import_react.useMemo)(() => {
      var _a2;
      if (changesRows.length === 0)
        return { date: "", addedCount: 0 };
      const latestRow = changesRows[changesRows.length - 1];
      const latestDate = String(((_a2 = latestRow == null ? void 0 : latestRow.row) == null ? void 0 : _a2[0]) || "").trim();
      const addedCount = changesRows.filter(
        (r) => String(r.row[0] || "").trim() === latestDate && String(r.row[1] || "").toLowerCase().includes("added")
      ).length;
      return { date: latestDate, addedCount };
    }, [changesRows]);
    const matchesSearchFn = (0, import_react.useMemo)(() => {
      const words = searchWords(searchQuery);
      const wordStartRegexes = words.map(
        (w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i")
      );
      return (item) => {
        if (wordStartRegexes.length === 0)
          return true;
        const row = item.row;
        const fields = [
          row[cIdx.title],
          row[cIdx.employer],
          row[cIdx.place],
          ...item.isBoard ? [] : [getEffectiveGroup(row[cIdx.group], row[cIdx.title]), getLevel(row, cIdx), LEVEL_NAMES[row[cIdx.level]] || row[cIdx.level]],
          row[cIdx.officeDays],
          row[cIdx.yearsAsked],
          row[cIdx.whyFit]
        ];
        return wordStartRegexes.every(
          (re) => fields.some((cell) => cell !== null && cell !== void 0 && re.test(foldText(cell)))
        );
      };
    }, [searchQuery, cIdx]);
    const groupOptionCounts = (0, import_react.useMemo)(() => {
      const counts = { All: 0 };
      groups.forEach((g) => {
        counts[g] = 0;
      });
      allJobs.forEach((r) => {
        if (selectedLevel !== "All" && String(getLevel(r.row, cIdx)) !== selectedLevel)
          return;
        if (selectedCity !== "All" && !extractCanonicalCities(r.row[cIdx.place]).includes(selectedCity))
          return;
        if (selectedWorkMode !== "All" && normalizeWorkMode(r.row[cIdx.officeDays]) !== selectedWorkMode)
          return;
        if (closingSoonOnly && !isWithinNext10Days(parseDateSafe(r.row[cIdx.closingDate])))
          return;
        if (!matchesSearchFn(r))
          return;
        counts.All += 1;
        const g = getEffectiveGroup(r.row[cIdx.group], r.row[cIdx.title]);
        if (counts[g] !== void 0)
          counts[g] += 1;
      });
      return counts;
    }, [allJobs, groups, selectedLevel, selectedCity, selectedWorkMode, closingSoonOnly, matchesSearchFn, cIdx]);
    const levelOptionCounts = (0, import_react.useMemo)(() => {
      const counts = { All: 0 };
      levels.forEach((l) => {
        counts[l] = 0;
      });
      allJobs.forEach((r) => {
        if (selectedGroup !== "All" && getEffectiveGroup(r.row[cIdx.group], r.row[cIdx.title]) !== selectedGroup)
          return;
        if (selectedCity !== "All" && !extractCanonicalCities(r.row[cIdx.place]).includes(selectedCity))
          return;
        if (selectedWorkMode !== "All" && normalizeWorkMode(r.row[cIdx.officeDays]) !== selectedWorkMode)
          return;
        if (closingSoonOnly && !isWithinNext10Days(parseDateSafe(r.row[cIdx.closingDate])))
          return;
        if (!matchesSearchFn(r))
          return;
        counts.All += 1;
        const l = String(getLevel(r.row, cIdx) || "");
        if (counts[l] !== void 0)
          counts[l] += 1;
      });
      return counts;
    }, [allJobs, levels, selectedGroup, selectedCity, selectedWorkMode, closingSoonOnly, matchesSearchFn, cIdx]);
    const workModeOptionCounts = (0, import_react.useMemo)(() => {
      const counts = { All: 0 };
      workModes.forEach((m) => {
        counts[m] = 0;
      });
      allJobs.forEach((r) => {
        if (selectedGroup !== "All" && getEffectiveGroup(r.row[cIdx.group], r.row[cIdx.title]) !== selectedGroup)
          return;
        if (selectedLevel !== "All" && String(getLevel(r.row, cIdx)) !== selectedLevel)
          return;
        if (selectedCity !== "All" && !extractCanonicalCities(r.row[cIdx.place]).includes(selectedCity))
          return;
        if (closingSoonOnly && !isWithinNext10Days(parseDateSafe(r.row[cIdx.closingDate])))
          return;
        if (!matchesSearchFn(r))
          return;
        counts.All += 1;
        const m = normalizeWorkMode(r.row[cIdx.officeDays]);
        if (counts[m] !== void 0)
          counts[m] += 1;
      });
      return counts;
    }, [allJobs, workModes, selectedGroup, selectedLevel, selectedCity, closingSoonOnly, matchesSearchFn, cIdx]);
    const cityOptionCounts = (0, import_react.useMemo)(() => {
      const counts = { All: 0 };
      cities.forEach((c) => {
        counts[c] = 0;
      });
      allJobs.forEach((r) => {
        if (selectedGroup !== "All" && getEffectiveGroup(r.row[cIdx.group], r.row[cIdx.title]) !== selectedGroup)
          return;
        if (selectedLevel !== "All" && String(getLevel(r.row, cIdx)) !== selectedLevel)
          return;
        if (selectedWorkMode !== "All" && normalizeWorkMode(r.row[cIdx.officeDays]) !== selectedWorkMode)
          return;
        if (closingSoonOnly && !isWithinNext10Days(parseDateSafe(r.row[cIdx.closingDate])))
          return;
        if (!matchesSearchFn(r))
          return;
        counts.All += 1;
        const unique = new Set(extractCanonicalCities(r.row[cIdx.place]));
        unique.forEach((c) => {
          if (counts[c] !== void 0)
            counts[c] += 1;
        });
      });
      return counts;
    }, [allJobs, cities, selectedGroup, selectedLevel, selectedWorkMode, closingSoonOnly, matchesSearchFn, cIdx]);
    const closingSoonCount = (0, import_react.useMemo)(() => {
      return allJobs.filter((r) => {
        if (selectedGroup !== "All" && getEffectiveGroup(r.row[cIdx.group], r.row[cIdx.title]) !== selectedGroup)
          return false;
        if (selectedLevel !== "All" && String(getLevel(r.row, cIdx)) !== selectedLevel)
          return false;
        if (selectedCity !== "All" && !extractCanonicalCities(r.row[cIdx.place]).includes(selectedCity))
          return false;
        if (selectedWorkMode !== "All" && normalizeWorkMode(r.row[cIdx.officeDays]) !== selectedWorkMode)
          return false;
        if (!matchesSearchFn(r))
          return false;
        return isWithinNext10Days(parseDateSafe(r.row[cIdx.closingDate]));
      }).length;
    }, [
      allJobs,
      selectedGroup,
      selectedLevel,
      selectedCity,
      selectedWorkMode,
      matchesSearchFn,
      cIdx
    ]);
    const { filteredRows, searchCounts } = (0, import_react.useMemo)(() => {
      const foldedQuery = foldText(searchQuery.trim());
      const words = searchWords(searchQuery);
      const wordStartRegexes = words.map(
        (w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i")
      );
      const result = allJobs.filter((r) => {
        if (selectedGroup !== "All" && getEffectiveGroup(r.row[cIdx.group], r.row[cIdx.title]) !== selectedGroup)
          return false;
        if (selectedLevel !== "All" && String(getLevel(r.row, cIdx)) !== selectedLevel)
          return false;
        if (selectedCity !== "All" && !extractCanonicalCities(r.row[cIdx.place]).includes(selectedCity))
          return false;
        if (selectedWorkMode !== "All" && normalizeWorkMode(r.row[cIdx.officeDays]) !== selectedWorkMode)
          return false;
        if (closingSoonOnly && !isWithinNext10Days(parseDateSafe(r.row[cIdx.closingDate])))
          return false;
        return matchesSearchFn(r);
      });
      const compareRows = (a, b) => {
        if (sortBy === "company") {
          const empA = brandFirst(String(a.row[cIdx.employer] || ""));
          const empB = brandFirst(String(b.row[cIdx.employer] || ""));
          return empA.localeCompare(empB);
        }
        if (sortBy === "closing") {
          const closeA = parseDateSafe(a.row[cIdx.closingDate]);
          const closeB = parseDateSafe(b.row[cIdx.closingDate]);
          if (!closeA && !closeB)
            return 0;
          if (!closeA)
            return 1;
          if (!closeB)
            return -1;
          return closeA.getTime() - closeB.getTime();
        }
        const dateA = a.seenDate ? null : parseDateSafe(a.row[cIdx.firstPosted]);
        const dateB = b.seenDate ? null : parseDateSafe(b.row[cIdx.firstPosted]);
        if (!dateA && !dateB)
          return 0;
        if (!dateA)
          return 1;
        if (!dateB)
          return -1;
        return dateB.getTime() - dateA.getTime();
      };
      if (words.length > 0) {
        const titleIdx = cIdx.title;
        const empIdx = cIdx.employer;
        const placeIdx = cIdx.place;
        const isBestMatch = (row) => {
          const primaryText = foldText(`${row[titleIdx] || ""} ${row[empIdx] || ""} ${row[placeIdx] || ""}`);
          return wordStartRegexes.every((re) => re.test(primaryText));
        };
        const best = [];
        const notes = [];
        result.forEach((item) => {
          if (isBestMatch(item.row))
            best.push(item);
          else
            notes.push(item);
        });
        const sortSearchGroup = (arr) => {
          const copy = [...arr];
          if (sortBy === "newest") {
            copy.sort((a, b) => {
              const titleA = foldText(a.row[titleIdx] || "");
              const titleB = foldText(b.row[titleIdx] || "");
              const exactA = titleA.includes(foldedQuery) ? 0 : wordStartRegexes.every((re) => re.test(titleA)) ? 1 : 2;
              const exactB = titleB.includes(foldedQuery) ? 0 : wordStartRegexes.every((re) => re.test(titleB)) ? 1 : 2;
              if (exactA !== exactB)
                return exactA - exactB;
              return compareRows(a, b);
            });
          } else {
            copy.sort(compareRows);
          }
          return copy;
        };
        const sortedBest = sortSearchGroup(best);
        const sortedNotes = sortSearchGroup(notes);
        return {
          filteredRows: [...sortedBest, ...sortedNotes],
          searchCounts: { best: sortedBest.length, notes: sortedNotes.length }
        };
      }
      const sorted = [...result].sort(compareRows);
      return { filteredRows: sorted, searchCounts: { best: 0, notes: 0 } };
    }, [
      allJobs,
      selectedGroup,
      selectedLevel,
      selectedCity,
      selectedWorkMode,
      closingSoonOnly,
      sortBy,
      searchQuery,
      matchesSearchFn,
      cIdx
    ]);
    const visibleRows = (0, import_react.useMemo)(() => {
      return filteredRows.slice(0, visibleCount);
    }, [filteredRows, visibleCount]);
    (0, import_react.useEffect)(() => {
      var _a2;
      if (pendingFocusIdxRef.current !== null) {
        const targetItem = filteredRows[pendingFocusIdxRef.current];
        pendingFocusIdxRef.current = null;
        if (targetItem) {
          const key = String(targetItem.index_);
          (_a2 = titleBtnRefs.current[key]) == null ? void 0 : _a2.focus();
        }
      }
    }, [visibleCount, filteredRows]);
    const groupedVisibleRows = (0, import_react.useMemo)(() => {
      const words = searchWords(searchQuery);
      if (words.length > 0) {
        const wordStartRegexes = words.map(
          (w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i")
        );
        const titleIdx = cIdx.title;
        const empIdx = cIdx.employer;
        const placeIdx = cIdx.place;
        const bestItems = [];
        const noteItems = [];
        visibleRows.forEach((item) => {
          const primaryText = foldText(`${item.row[titleIdx] || ""} ${item.row[empIdx] || ""} ${item.row[placeIdx] || ""}`);
          if (wordStartRegexes.every((re) => re.test(primaryText))) {
            bestItems.push(item);
          } else {
            noteItems.push(item);
          }
        });
        const groupsOut = [];
        if (bestItems.length > 0) {
          groupsOut.push({ heading: `Best matches (${formatCount(searchCounts.best)})`, items: bestItems });
        }
        if (noteItems.length > 0) {
          groupsOut.push({
            heading: `Also mentioned in the details (${formatCount(searchCounts.notes)})`,
            items: noteItems,
            isWeakOnly: bestItems.length === 0
          });
        }
        return groupsOut;
      }
      if (sortBy === "closing") {
        const withClosing = [];
        const withoutClosing = [];
        visibleRows.forEach((item) => {
          if (parseDateSafe(item.row[cIdx.closingDate]))
            withClosing.push(item);
          else
            withoutClosing.push(item);
        });
        const out = [];
        if (withClosing.length > 0)
          out.push({ heading: "Closing first", items: withClosing });
        if (withoutClosing.length > 0)
          out.push({ heading: "No closing date given", items: withoutClosing });
        return out;
      }
      if (sortBy === "company") {
        return visibleRows.length > 0 ? [{ heading: "Company A to Z", items: visibleRows }] : [];
      }
      const order = [
        "Posted in the past 7 days",
        "Posted the week before",
        "Posted 15 to 45 days ago",
        "Posting date not shown"
      ];
      const map = {};
      order.forEach((o) => {
        map[o] = [];
      });
      visibleRows.forEach((item) => {
        const dt = item.seenDate ? null : parseDateSafe(item.row[cIdx.firstPosted]);
        const grp = getAgeGroup(dt);
        map[grp].push(item);
      });
      return order.filter((o) => map[o].length > 0).map((o) => ({ heading: o, items: map[o] }));
    }, [visibleRows, searchQuery, searchCounts, sortBy, cIdx.firstPosted, cIdx.closingDate, cIdx.title, cIdx.employer, cIdx.place]);
    const handleTabChange = (tab) => {
      setActiveTab(tab);
      setSelectedGroup("All");
      setSelectedLevel("All");
      setSelectedChangeType("All");
      setSelectedChangeDate("All");
      setSelectedCity("All");
      setSelectedWorkMode("All");
      setHideOlder45(false);
      setPayListedOnly(false);
      setClosingSoonOnly(false);
      setSortBy("newest");
      setExpandedKey(null);
      setVisibleCount(BATCH_SIZE);
    };
    const clearAllFilters = () => {
      var _a2;
      shareCity("All");
      setSearchQuery("");
      setSelectedGroup("All");
      setSelectedLevel("All");
      setSelectedChangeType("All");
      setSelectedChangeDate("All");
      setSelectedCity("All");
      setSelectedWorkMode("All");
      setHideOlder45(false);
      setPayListedOnly(false);
      setClosingSoonOnly(false);
      setSortBy("newest");
      setExpandedKey(null);
      setVisibleCount(BATCH_SIZE);
      (_a2 = listRef.current) == null ? void 0 : _a2.focus({ preventScroll: true });
    };
    const hasActiveFilters = searchQuery.trim() !== "" || selectedGroup !== "All" || selectedLevel !== "All" || selectedCity !== "All" || selectedWorkMode !== "All" || hideOlder45 || payListedOnly || closingSoonOnly || selectedChangeType !== "All" || selectedChangeDate !== "All";
    const activeFilterChips = (0, import_react.useMemo)(() => {
      const chips = [];
      if (searchQuery.trim()) {
        chips.push({ key: "search", label: `Search: "${searchQuery.trim()}"`, onRemove: () => setSearchQuery("") });
      }
      if (activeTab === "confirmed" && selectedGroup !== "All") {
        chips.push({ key: "group", label: `Type of work: ${selectedGroup}`, onRemove: () => setSelectedGroup("All") });
      }
      if (activeTab === "confirmed" && selectedLevel !== "All") {
        chips.push({ key: "level", label: `Level: ${selectedLevel}`, onRemove: () => setSelectedLevel("All") });
      }
      if ((activeTab === "confirmed" || activeTab === "board") && selectedCity !== "All") {
        chips.push({ key: "city", label: `City: ${selectedCity}`, onRemove: () => setSelectedCity("All") });
      }
      if (activeTab === "confirmed" && selectedWorkMode !== "All") {
        chips.push({ key: "workMode", label: `Office or remote: ${selectedWorkMode}`, onRemove: () => setSelectedWorkMode("All") });
      }
      if (activeTab === "confirmed" && hideOlder45) {
        chips.push({ key: "older45", label: "Hide jobs older than 45 days", onRemove: () => setHideOlder45(false) });
      }
      if ((activeTab === "confirmed" || activeTab === "board") && payListedOnly) {
        chips.push({ key: "payOnly", label: "Only jobs that show pay", onRemove: () => setPayListedOnly(false) });
      }
      if (activeTab === "changes" && selectedChangeType !== "All") {
        chips.push({ key: "changeType", label: `Change: ${selectedChangeType}`, onRemove: () => setSelectedChangeType("All") });
      }
      if (activeTab === "changes" && selectedChangeDate !== "All") {
        chips.push({ key: "changeDate", label: `Date: ${selectedChangeDate}`, onRemove: () => setSelectedChangeDate("All") });
      }
      return chips;
    }, [
      searchQuery,
      activeTab,
      selectedGroup,
      selectedLevel,
      selectedCity,
      selectedWorkMode,
      hideOlder45,
      payListedOnly,
      selectedChangeType,
      selectedChangeDate
    ]);
    const handleMatrixClick = (g, l) => {
      if (selectedGroup === g && selectedLevel === l) {
        setSelectedGroup("All");
        setSelectedLevel("All");
      } else {
        setSelectedGroup(g);
        setSelectedLevel(l);
      }
      setPage(1);
    };
    if (!data) {
      return /* @__PURE__ */ import_react.default.createElement(
        "div",
        {
          "data-canvas-id": "loading-state",
          className: "min-h-screen w-full p-8 text-[14px]",
          style: { backgroundColor: "#FFFFFF", color: "#111111", fontFamily: THEME.fontBody }
        },
        "Loading jobs"
      );
    }
    if (!Array.isArray(data) || data.length === 0 || !confirmedRange) {
      return /* @__PURE__ */ import_react.default.createElement(
        "div",
        {
          "data-canvas-id": "error-state",
          className: "min-h-screen w-full p-8 text-[14px]",
          style: { backgroundColor: "#FFFFFF", color: "#111111", fontFamily: THEME.fontBody }
        },
        "The jobs did not load. Refresh the page."
      );
    }
    return /* @__PURE__ */ import_react.default.createElement(
      "div",
      {
        "data-canvas-id": "app-root",
        className: "min-h-screen w-full overflow-x-clip",
        style: {
          backgroundColor: "#FFFFFF",
          color: "#0A0A0A",
          fontFamily: THEME.fontBody,
          fontVariantNumeric: "tabular-nums",
          fontSize: "16px"
        }
      },
      /* @__PURE__ */ import_react.default.createElement(
        "button",
        {
          type: "button",
          "data-canvas-id": "skip-to-jobs-btn",
          onClick: () => {
            var _a2;
            return (_a2 = listRef.current) == null ? void 0 : _a2.focus();
          },
          className: "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#0A0A0A] focus:text-white focus:px-4 focus:py-3 focus:text-[16px] focus:font-bold focus:outline focus:outline-[3px] focus:outline-offset-[3px] focus:outline-[#0A0A0A] min-h-[44px]"
        },
        /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": "skip-to-jobs-text" }, "Skip to jobs")
      ),
      /* @__PURE__ */ import_react.default.createElement(
        "div",
        {
          "data-canvas-id": "live-result-count",
          "aria-live": "polite",
          "aria-atomic": "true",
          className: "sr-only"
        },
        formatCount(filteredRows.length),
        " ",
        filteredRows.length === 1 ? "job" : "jobs",
        " found"
      ),
      /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "app-container", className: "w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-3 sm:py-6" }, /* @__PURE__ */ import_react.default.createElement(
        "div",
        {
          "data-canvas-id": "header-bar",
          className: "flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4 pb-2 sm:pb-4 border-b border-[#0A0A0A]"
        },
        /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "header-title-group", className: "min-w-0" }, /* @__PURE__ */ import_react.default.createElement(
          "h1",
          {
            "data-canvas-id": "header-title",
            className: "text-[16px] font-bold leading-snug",
            style: { color: "#0A0A0A" }
          },
          "Music and entertainment jobs"
        ), /* @__PURE__ */ import_react.default.createElement(
          "p",
          {
            "data-canvas-id": "header-subtitle",
            className: "text-[16px] leading-snug",
            style: { color: "#555555" }
          },
          checkedDatesSummary.latest && /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": "header-checked-summary" }, `last updated ${formatDateDisplay(checkedDatesSummary.latest)}. Ads over 45 days old are left out.`)
        ))
      ), /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "main-content", className: "w-full" }, /* @__PURE__ */ import_react.default.createElement(
        FilterPanel,
        {
          total: filteredRows.length,
          field: selectedGroup,
          level: selectedLevel,
          city: selectedCity,
          office: selectedWorkMode,
          fieldCounts: groupOptionCounts,
          levelCounts: levelOptionCounts,
          cityCounts: cityOptionCounts,
          officeCounts: workModeOptionCounts,
          levels,
          cities,
          offices: workModes,
          onField: (v) => {
            setSelectedGroup(v);
            setVisibleCount(BATCH_SIZE);
          },
          onLevel: (v) => {
            setSelectedLevel(v);
            setVisibleCount(BATCH_SIZE);
          },
          onCity: (v) => {
            setSelectedCity(v);
            shareCity(v);
            setVisibleCount(BATCH_SIZE);
          },
          onOffice: (v) => {
            setSelectedWorkMode(v);
            setVisibleCount(BATCH_SIZE);
          },
          onClear: clearAllFilters
        }
      ), /* @__PURE__ */ import_react.default.createElement(
        "div",
        {
          ref: barRef,
          "data-canvas-id": "filter-bar",
          className: "lg:sticky lg:top-0 lg:z-20 bg-white border-b-[3px] border-[#0A0A0A] py-1 sm:py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 sm:gap-4"
        },
        /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "search-input-wrap", className: "relative w-full sm:w-auto sm:min-w-[240px] sm:flex-1 sm:max-w-[420px]" }, /* @__PURE__ */ import_react.default.createElement(
          "svg",
          {
            "aria-hidden": "true",
            viewBox: "0 0 24 24",
            fill: "none",
            stroke: "currentColor",
            strokeWidth: "2.5",
            strokeLinecap: "round",
            strokeLinejoin: "round",
            className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#0A0A0A]"
          },
          /* @__PURE__ */ import_react.default.createElement("circle", { cx: "11", cy: "11", r: "8" }),
          /* @__PURE__ */ import_react.default.createElement("line", { x1: "21", y1: "21", x2: "16.65", y2: "16.65" })
        ), /* @__PURE__ */ import_react.default.createElement(
          "input",
          {
            type: "search",
            "data-canvas-id": "search-input",
            "aria-label": "Search title, company or city",
            value: searchQuery,
            onChange: (e) => {
              setSearchQuery(e.target.value);
              setVisibleCount(BATCH_SIZE);
              scrollToBarIfNeeded();
            },
            placeholder: "Search title, company or city",
            className: "bg-white border-2 border-[#0A0A0A] h-[48px] text-[16px] w-full pl-11 pr-3 placeholder:text-[#555555] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]",
            style: { color: "#0A0A0A" }
          }
        )),
        /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "filter-bar-actions", className: "flex flex-wrap items-center justify-between sm:justify-start gap-x-4 gap-y-2 sm:flex-1" }, /* @__PURE__ */ import_react.default.createElement(
          "select",
          {
            "data-canvas-id": "sort-select",
            "aria-label": "Sort jobs",
            value: sortBy,
            onChange: (e) => {
              setSortBy(e.target.value);
              setVisibleCount(BATCH_SIZE);
              scrollToBarIfNeeded();
            },
            className: "bg-transparent border-0 min-h-[44px] grow basis-[130px] min-w-0 sm:grow-0 sm:basis-auto py-1 text-[16px] font-bold cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A] sm:ml-auto",
            style: { color: "#0A0A0A" }
          },
          /* @__PURE__ */ import_react.default.createElement("option", { "data-canvas-id": "sort-opt-newest", value: "newest" }, "Newest first"),
          /* @__PURE__ */ import_react.default.createElement("option", { "data-canvas-id": "sort-opt-closing", value: "closing" }, "Closing first"),
          /* @__PURE__ */ import_react.default.createElement("option", { "data-canvas-id": "sort-opt-company", value: "company" }, "Company A to Z")
        )),
        hasActiveFilters && selectedGroup === "All" && selectedLevel === "All" && selectedCity === "All" && selectedWorkMode === "All" && filteredRows.length > 0 && /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "clear-all-wrap", className: "w-full sm:w-auto shrink-0" }, /* @__PURE__ */ import_react.default.createElement(
          "button",
          {
            type: "button",
            "data-canvas-id": "clear-all-btn",
            onClick: clearAllFilters,
            className: "min-h-[44px] sm:min-h-0 py-1 text-[16px] font-bold underline cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]",
            style: { color: "#0A0A0A", backgroundColor: "transparent" }
          },
          /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": "clear-all-text" }, "Show all jobs")
        ))
      ), /* @__PURE__ */ import_react.default.createElement(
        "div",
        {
          ref: listRef,
          tabIndex: -1,
          role: "region",
          "aria-label": "Jobs",
          "data-canvas-id": "directory-well",
          className: "w-full focus:outline-none lg:scroll-mt-16"
        },
        filteredRows.length === 0 ? /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "empty-state", className: "py-12 border-b border-[#0A0A0A] space-y-4" }, (() => {
          const trimmed = searchQuery.trim();
          const otherFilterOn = selectedGroup !== "All" || selectedLevel !== "All" || selectedCity !== "All" || selectedWorkMode !== "All" || closingSoonOnly;
          const words = searchWords(searchQuery);
          const wordSuggestions = trimmed && words.length >= 2 && !otherFilterOn ? words.filter((w) => {
            if (w.length < 3)
              return false;
            const re = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i");
            return allJobs.some(
              (item) => re.test(foldText(`${item.row[cIdx.title] || ""} ${item.row[cIdx.employer] || ""} ${item.row[cIdx.place] || ""}`))
            );
          }) : [];
          return /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("p", { "data-canvas-id": "empty-state-text", className: "text-[22px] font-bold", style: { color: "#0A0A0A" } }, trimmed ? otherFilterOn ? `No jobs for "${trimmed}" with these choices.` : `No jobs for "${trimmed}".` : "No jobs match all of that."), wordSuggestions.length > 0 && /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "empty-state-suggestions", className: "flex flex-wrap items-center gap-2 text-[16px]" }, /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": "empty-state-try-label", style: { color: "#555555" } }, "Try one word:"), wordSuggestions.map((w) => /* @__PURE__ */ import_react.default.createElement(
            "button",
            {
              key: w,
              type: "button",
              "data-canvas-id": `empty-state-try-${slug(w)}`,
              onClick: () => {
                var _a2;
                setSearchQuery(w);
                setVisibleCount(BATCH_SIZE);
                (_a2 = listRef.current) == null ? void 0 : _a2.focus({ preventScroll: true });
              },
              className: "min-h-[44px] sm:min-h-0 px-3 py-1 font-bold underline cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]",
              style: { color: "#0A0A0A", backgroundColor: "transparent" }
            },
            /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `empty-state-try-text-${slug(w)}` }, w)
          ))));
        })(), /* @__PURE__ */ import_react.default.createElement(
          "button",
          {
            type: "button",
            "data-canvas-id": "empty-state-clear-btn",
            onClick: clearAllFilters,
            className: "min-h-[44px] py-2 px-4 text-[16px] font-bold cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]",
            style: { backgroundColor: "#0A0A0A", color: "#FFFFFF" }
          },
          /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": "empty-state-clear-text" }, "Show all jobs")
        )) : /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "directory-groups" }, groupedVisibleRows.map((grp) => /* @__PURE__ */ import_react.default.createElement("section", { key: grp.heading, "data-canvas-id": `group-${slug(grp.heading)}`, className: "pt-2 sm:pt-8" }, grp.isWeakOnly && /* @__PURE__ */ import_react.default.createElement(
          "p",
          {
            "data-canvas-id": "weak-match-notice",
            className: "text-[16px] pb-3",
            style: { color: "#555555" }
          },
          'No job title, company or place matches "',
          searchQuery.trim(),
          '". These jobs have those words in the details.'
        ), /* @__PURE__ */ import_react.default.createElement(
          "h2",
          {
            "data-canvas-id": `group-heading-${slug(grp.heading)}`,
            className: "text-[16px] font-bold pb-2 border-b border-[#0A0A0A]",
            style: { color: "#0A0A0A" }
          },
          grp.heading
        ), /* @__PURE__ */ import_react.default.createElement("ul", { "data-canvas-id": `group-list-${slug(grp.heading)}`, className: "list-none m-0 p-0" }, grp.items.map((item) => {
          const rowKey = String(item.index_);
          const isExpanded = expandedKey === rowKey;
          const isBoard = Boolean(item.isBoard);
          const group = getEffectiveGroup(item.row[cIdx.group], item.row[cIdx.title]);
          const sheetLevel = item.row[cIdx.level] || "";
          const contractLevel = !isBoard && isContract(item.row, cIdx);
          const levelDisplay = sheetLevel ? `${LEVEL_NAMES[sheetLevel] || sheetLevel}${contractLevel ? ", contract" : ""}` : "";
          const title = item.row[cIdx.title] || "Untitled Role";
          const employer = brandFirst(item.row[cIdx.employer] || "");
          const place = item.row[cIdx.place] || "";
          const officeDays = item.row[cIdx.officeDays] || "";
          const pay = item.row[cIdx.pay] || "";
          const posted = item.row[cIdx.firstPosted] || "";
          const closingDate = item.row[cIdx.closingDate] || "";
          const yearsAsked = item.row[cIdx.yearsAsked] || "";
          const whyFit = item.row[cIdx.whyFit] || "";
          const link = item.row[cIdx.link] || "";
          const checkedOn = item.row[cIdx.checkedOn] || "";
          const postedDt = parseDateSafe(posted);
          const seenDt = item.seenDate || null;
          const closingDt = parseDateSafe(closingDate);
          const checkedDt = parseDateSafe(checkedOn);
          const closingSoon = isWithinNext10Days(closingDt);
          const closingIn3Days = closingDt && (() => {
            const now = /* @__PURE__ */ new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const target = new Date(closingDt.getFullYear(), closingDt.getMonth(), closingDt.getDate());
            const diff = (target.getTime() - today.getTime()) / (1e3 * 60 * 60 * 24);
            return diff >= 0 && diff <= 3;
          })();
          const closingWord = item.adEnds ? "Ad ends" : "Closes";
          const dateLabel = closingDt ? `${closingWord} ${formatShortDate(closingDt)}` : seenDt ? formatRelativeAge(seenDt, "Seen") : postedDt ? formatRelativeAge(postedDt, "Posted") : "Date not shown";
          const formattedPay = formatPayDisplay(pay, place);
          const parsedNote = isBoard ? { note: "", contract: "", workRights: "" } : splitNote(whyFit);
          const showCheckedOpen = !isBoard && checkedDt && (!checkedDatesSummary.latest || checkedDt.getTime() !== checkedDatesSummary.latest.getTime());
          const facts = isBoard ? [
            { label: "Seen", value: seenDt ? formatDateDisplay(seenDt) : "" },
            { label: "Posted", value: postedDt ? formatDateDisplay(postedDt) : !isEmptyVal(posted) ? posted : "" },
            { label: closingWord, value: closingDt ? formatDateDisplay(closingDt) : !isEmptyVal(closingDate) ? closingDate : "" }
          ].filter((f) => f.value && String(f.value).trim() !== "") : [
            { label: "Type of work", value: group },
            { label: "Level", value: levelDisplay },
            { label: "Contract", value: parsedNote.contract },
            { label: "Work rights", value: parsedNote.workRights },
            { label: "Office days", value: !isEmptyVal(officeDays) ? officeDays : "" },
            { label: "Experience asked", value: !isEmptyVal(yearsAsked) ? /^[0-9+-]+$/.test(String(yearsAsked).trim()) ? `${String(yearsAsked).trim()} ${String(yearsAsked).trim() === "1" ? "year" : "years"}` : yearsAsked : "" },
            { label: "Posted", value: closingDt ? postedDt ? formatDateDisplay(postedDt) : !isEmptyVal(posted) ? posted : "" : "" },
            { label: "Closes", value: closingDt ? formatDateDisplay(closingDt) : !isEmptyVal(closingDate) ? closingDate : "" },
            { label: "Checked open", value: showCheckedOpen ? formatDateDisplay(checkedDt) : "" }
          ].filter((f) => f.value && String(f.value).trim() !== "");
          return /* @__PURE__ */ import_react.default.createElement("li", { key: item.index_, "data-canvas-id": `row-${item.index_}-wrap`, className: "border-b border-[#0A0A0A]" }, /* @__PURE__ */ import_react.default.createElement(
            "div",
            {
              "data-canvas-id": `row-${item.index_}-card`,
              onClick: (e) => {
                var _a2;
                if (e.target.closest("button, a, select, input"))
                  return;
                setExpandedKey(isExpanded ? null : rowKey);
                (_a2 = titleBtnRefs.current[rowKey]) == null ? void 0 : _a2.focus();
              },
              className: "min-h-[66px] py-3 px-1 grid grid-cols-1 min-[1000px]:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1fr)_170px_84px] items-start gap-x-6 gap-y-1 transition-colors motion-reduce:transition-none hover:bg-[#F0F0F0] cursor-pointer"
            },
            /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `row-${item.index_}-col-title`, className: "min-w-0 flex items-start gap-2" }, /* @__PURE__ */ import_react.default.createElement(
              "span",
              {
                "data-canvas-id": `row-${item.index_}-toggle-sign`,
                "aria-hidden": "true",
                className: "w-5 shrink-0 min-h-[44px] sm:min-h-0 inline-flex items-center text-[22px] font-bold leading-snug select-none"
              },
              isExpanded ? "\u2013" : "+"
            ), /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `row-${item.index_}-title-stack`, className: "min-w-0 flex-1" }, /* @__PURE__ */ import_react.default.createElement("h3", { "data-canvas-id": `row-${item.index_}-title-heading`, className: "m-0" }, /* @__PURE__ */ import_react.default.createElement(
              "button",
              {
                type: "button",
                ref: (el) => {
                  titleBtnRefs.current[rowKey] = el;
                },
                "data-canvas-id": `row-${item.index_}-title-btn`,
                "aria-expanded": isExpanded,
                onClick: () => setExpandedKey(isExpanded ? null : rowKey),
                className: "min-h-[44px] sm:min-h-0 text-left text-[22px] font-bold leading-snug cursor-pointer lg:scroll-mt-24 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]"
              },
              title
            )), /* @__PURE__ */ import_react.default.createElement(
              "div",
              {
                "data-canvas-id": `row-${item.index_}-employer`,
                className: "text-[16px] text-[#555555]"
              },
              /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `row-${item.index_}-employer-name`, className: "font-bold text-[#0A0A0A]" }, employer),
              !isBoard && sheetLevel ? /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `row-${item.index_}-level`, className: "text-[#555555]" }, ` \xB7 ${LEVEL_NAMES[sheetLevel] || sheetLevel}${contractLevel ? ", contract" : ""}`) : null
            ), isBoard && /* @__PURE__ */ import_react.default.createElement(
              "div",
              {
                "data-canvas-id": `row-${item.index_}-board-source`,
                className: "text-[16px] text-[#555555]"
              },
              "Found on a job board"
            ))),
            /* @__PURE__ */ import_react.default.createElement(
              "div",
              {
                "data-canvas-id": `row-${item.index_}-place-pay-mobile`,
                className: "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 min-[1000px]:contents"
              },
              /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `row-${item.index_}-place`, className: "text-[16px] min-w-0" }, !isEmptyVal(place) ? place : ""),
              /* @__PURE__ */ import_react.default.createElement(
                "div",
                {
                  "data-canvas-id": `row-${item.index_}-pay`,
                  className: `text-[16px] min-w-0 ${formattedPay ? "font-bold" : "text-[#555555]"}`
                },
                formattedPay || "Pay not listed"
              )
            ),
            /* @__PURE__ */ import_react.default.createElement(
              "div",
              {
                "data-canvas-id": `row-${item.index_}-date-advert-mobile`,
                className: "flex items-baseline justify-between gap-4 min-[1000px]:contents"
              },
              /* @__PURE__ */ import_react.default.createElement(
                "div",
                {
                  "data-canvas-id": `row-${item.index_}-date`,
                  className: "text-[16px] whitespace-nowrap"
                },
                closingSoon ? /* @__PURE__ */ import_react.default.createElement(
                  "span",
                  {
                    "data-canvas-id": `row-${item.index_}-date-accent`,
                    className: closingIn3Days ? "px-1.5 py-0.5 font-bold bg-[#0A0A0A] text-white" : "font-bold text-[#0A0A0A]"
                  },
                  dateLabel
                ) : /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `row-${item.index_}-date-text` }, dateLabel)
              ),
              /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `row-${item.index_}-advert-wrap`, className: "text-[16px] whitespace-nowrap" }, link && /* @__PURE__ */ import_react.default.createElement(
                "button",
                {
                  type: "button",
                  "data-canvas-id": `row-${item.index_}-link-btn`,
                  "aria-label": `Apply: ${title}${employer ? `, ${employer}` : ""}`,
                  onClick: (e) => {
                    e.stopPropagation();
                    followLink(link);
                  },
                  className: "inline-flex items-center gap-2 min-h-[44px] px-3 text-[16px] font-bold whitespace-nowrap border-2 border-[#0A0A0A] bg-white hover:bg-[#0A0A0A] hover:text-white cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]"
                },
                /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `row-${item.index_}-link-text` }, "Apply")
              ))
            )
          ), isExpanded && /* @__PURE__ */ import_react.default.createElement(
            "div",
            {
              "data-canvas-id": `row-${item.index_}-expanded`,
              className: "py-6 px-1 grid grid-cols-1 lg:grid-cols-2 gap-8 border-t border-[#0A0A0A]"
            },
            /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `row-${item.index_}-expanded-left`, className: "space-y-4" }, isBoard ? /* @__PURE__ */ import_react.default.createElement(
              "p",
              {
                "data-canvas-id": `row-${item.index_}-expanded-board-note`,
                className: "text-[22px] leading-snug",
                style: { color: "#0A0A0A" }
              },
              /not named|unnamed|hidden by|\(ad by/i.test(String(employer)) ? "The ad does not name the employer, so it could not be checked on their own site. Ask who the employer is before you send personal details. Apply opens the site where it was seen." : "Seen on a job board, but not found on the employer's own site. Check the job is real and still open before you apply. Apply opens the site where it was seen."
            ) : parsedNote.note ? /* @__PURE__ */ import_react.default.createElement(
              "p",
              {
                "data-canvas-id": `row-${item.index_}-expanded-note`,
                className: "text-[22px] leading-snug",
                style: { color: "#0A0A0A" }
              },
              parsedNote.note
            ) : null, /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": `row-${item.index_}-expanded-actions`, className: "flex flex-wrap items-center gap-3" }, link && /* @__PURE__ */ import_react.default.createElement(
              "button",
              {
                type: "button",
                "data-canvas-id": `row-${item.index_}-expanded-btn`,
                "aria-label": `Apply: ${title}${employer ? `, ${employer}` : ""}`,
                onClick: () => followLink(link),
                className: "min-h-[44px] px-5 py-3 text-[16px] font-bold cursor-pointer lg:scroll-mt-24 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]",
                style: { backgroundColor: "#0A0A0A", color: "#FFFFFF" }
              },
              /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": `row-${item.index_}-expanded-btn-text` }, "Apply")
            ))),
            /* @__PURE__ */ import_react.default.createElement(
              "dl",
              {
                "data-canvas-id": `row-${item.index_}-expanded-facts`,
                className: "grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-[16px]"
              },
              facts.map((f) => /* @__PURE__ */ import_react.default.createElement("div", { key: f.label, "data-canvas-id": `row-${item.index_}-fact-${slug(f.label)}` }, /* @__PURE__ */ import_react.default.createElement(
                "dt",
                {
                  "data-canvas-id": `row-${item.index_}-fact-dt-${slug(f.label)}`,
                  className: "font-bold",
                  style: { color: "#555555" }
                },
                f.label
              ), /* @__PURE__ */ import_react.default.createElement(
                "dd",
                {
                  "data-canvas-id": `row-${item.index_}-fact-dd-${slug(f.label)}`,
                  style: { color: "#0A0A0A" }
                },
                f.value
              )))
            )
          ));
        })))), visibleCount < filteredRows.length ? /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "show-more-wrap", className: "py-8 space-y-3" }, /* @__PURE__ */ import_react.default.createElement(
          "button",
          {
            type: "button",
            "data-canvas-id": "show-more-btn",
            onClick: () => {
              pendingFocusIdxRef.current = visibleCount;
              setVisibleCount((c) => c + BATCH_SIZE);
            },
            className: "inline-flex items-center gap-2 min-h-[44px] px-3 text-[16px] font-bold whitespace-nowrap border-2 border-[#0A0A0A] bg-white hover:bg-[#0A0A0A] hover:text-white cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0A0A0A]"
          },
          /* @__PURE__ */ import_react.default.createElement("span", { "data-canvas-id": "show-more-text" }, "Show ", Math.min(BATCH_SIZE, filteredRows.length - visibleCount), " more")
        ), /* @__PURE__ */ import_react.default.createElement("p", { "data-canvas-id": "list-shown-count", className: "text-[16px]", style: { color: "#555555" } }, formatCount(visibleRows.length), " of ", formatCount(filteredRows.length), " shown")) : /* @__PURE__ */ import_react.default.createElement("div", { "data-canvas-id": "list-end-wrap", className: "py-8 space-y-1 text-[16px]", style: { color: "#555555" } }, /* @__PURE__ */ import_react.default.createElement("p", { "data-canvas-id": "list-shown-count" }, formatCount(visibleRows.length), " of ", formatCount(filteredRows.length), " shown"), /* @__PURE__ */ import_react.default.createElement("p", { "data-canvas-id": "list-older-omitted" }, "Jobs posted more than 45 days ago are left out. Jobs with no posting date are kept.")))
      )))
    );
  }
  

return JobBoard;
})();
