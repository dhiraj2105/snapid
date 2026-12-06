// Snapid website. The playground imports the real package (copied from dist/ by `npm run docs:vendor`).
import { snapid, ALPHABETS, DEFAULT_SIZES, TIMESTAMP_WIDTHS } from "./vendor/snapid/index.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const root = document.documentElement;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const srStatus = $("#sr-status");

function announce(message) {
  srStatus.textContent = "";
  // A fresh text node makes screen readers repeat identical messages.
  requestAnimationFrame(() => { srStatus.textContent = message; });
}

/* ---------- Theme ---------- */
const themeButton = $(".theme-toggle");
function applyTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  $('meta[name="theme-color"]').content = theme === "dark" ? "#111715" : "#f6f7f8";
}
applyTheme(root.dataset.theme === "dark" ? "dark" : "light");
themeButton.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("snapid-theme", next); } catch { /* storage unavailable: theme still applies to this visit */ }
});

/* ---------- Header: border on scroll, active section, mobile menu ---------- */
const topbar = $(".topbar");
const onScroll = () => topbar.classList.toggle("is-scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const navLinks = $$(".sitenav a");
const navIndicator = $(".sitenav-indicator");
function markActive(id) {
  let active = null;
  for (const link of navLinks) {
    const match = link.hash === `#${id}`;
    if (match) { link.setAttribute("aria-current", "location"); active = link; }
    else link.removeAttribute("aria-current");
  }
  if (active) {
    navIndicator.style.width = `${active.offsetWidth - 24}px`;
    navIndicator.style.transform = `translateX(${active.offsetLeft + 12}px)`;
    navIndicator.style.opacity = "1";
  } else {
    navIndicator.style.opacity = "0";
  }
}
const sectionIds = navLinks.map((link) => link.hash.slice(1));
const visible = new Map();
const sectionObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
  markActive(sectionIds.find((id) => visible.get(id)) ?? null);
}, { rootMargin: "-35% 0px -60% 0px" });
for (const id of sectionIds) {
  const section = document.getElementById(id);
  if (section) sectionObserver.observe(section);
}

const menuButton = $(".menu-toggle");
const mobileNav = $("#mobile-nav");
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mobileNav.hidden = !open;
}
menuButton.addEventListener("click", () => setMenu(mobileNav.hidden));
mobileNav.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileNav.hidden) { setMenu(false); menuButton.focus(); }
});
matchMedia("(min-width: 1081px)").addEventListener("change", (event) => { if (event.matches) setMenu(false); });

/* ---------- Copy to clipboard ---------- */
async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers without the async clipboard API.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.className = "visually-hidden";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

const copyTimers = new WeakMap();
async function copyFrom(button, text) {
  const label = button.dataset.copyLabel || "Text";
  if (!(await writeClipboard(text))) {
    announce("Copy is blocked in this browser. Select the text and copy it manually.");
    return;
  }
  button.setAttribute("data-copied", "");
  const textLabel = $(".copy-text", button);
  if (textLabel) textLabel.textContent = "Copied";
  announce(`${label} copied`);
  clearTimeout(copyTimers.get(button));
  copyTimers.set(button, setTimeout(() => {
    button.removeAttribute("data-copied");
    if (textLabel) textLabel.textContent = "Copy ID";
  }, 1600));
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-copy], [data-copy-from]");
  if (!button) return;
  const text = button.dataset.copy ?? document.getElementById(button.dataset.copyFrom)?.textContent ?? "";
  copyFrom(button, text);
});

/* ---------- Tabs (package manager and recipes) ---------- */
function setupTabs(container) {
  const list = $('[role="tablist"]', container);
  const tabs = $$('[role="tab"]', list);
  const indicator = $(".tab-indicator", list);
  const vertical = () => getComputedStyle(list).flexDirection === "column";

  function placeIndicator(tab) {
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.height = `${tab.offsetHeight}px`;
    indicator.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
  }

  function select(tab, focus = false) {
    for (const other of tabs) {
      const selected = other === tab;
      other.setAttribute("aria-selected", String(selected));
      other.tabIndex = selected ? 0 : -1;
    }
    if (tab.dataset.command) {
      // Package manager tabs share one panel and change its command.
      $("#pm-command").textContent = tab.dataset.command;
      $("#pm-panel").setAttribute("aria-labelledby", tab.id);
    } else {
      for (const other of tabs) document.getElementById(other.getAttribute("aria-controls")).hidden = other !== tab;
    }
    placeIndicator(tab);
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  list.addEventListener("click", (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) select(tab);
  });
  list.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    const back = vertical() ? "ArrowUp" : "ArrowLeft";
    const forward = vertical() ? "ArrowDown" : "ArrowRight";
    let next = null;
    if (event.key === forward) next = tabs[(index + 1) % tabs.length];
    else if (event.key === back) next = tabs[(index - 1 + tabs.length) % tabs.length];
    else if (event.key === "Home") next = tabs[0];
    else if (event.key === "End") next = tabs[tabs.length - 1];
    if (next) { event.preventDefault(); select(next, true); }
  });

  const current = () => tabs.find((tab) => tab.getAttribute("aria-selected") === "true") ?? tabs[0];
  new ResizeObserver(() => placeIndicator(current())).observe(list);
  document.fonts?.ready.then(() => placeIndicator(current()));
  placeIndicator(current());
}
$$("[data-tabs]").forEach(setupTabs);

/* ---------- Playground ---------- */
const form = $("#pg-form");
const sizeInput = $("#pg-size");
const sizeValue = $("#pg-size-value");
const timeInput = $("#pg-time");
const idOutput = $("#pg-id");
const timePart = $(".pg-time", idOutput);
const randomPart = $(".pg-rand", idOutput);
const legend = $("#pg-legend");
const newButton = $("#pg-new");
const meter = $("#pg-meter");
const meterMark = $(".meter-mark");
const bitsText = $("#pg-bits");
const verdict = $("#pg-verdict");
const oddsText = $("#pg-odds");
const codeEl = $("#pg-code");
const alphabetHint = $("#alphabet-hint");

idOutput.setAttribute("aria-live", "off"); // the reveal animation must not be read out frame by frame

const ALPHABET_HINTS = {
  base58: "No look-alike characters such as 0 and O or I and l.",
  base62: "Every letter and digit, so each character carries a little more randomness.",
  hex: "Only 0–9 and a–f, so it needs more characters for the same strength.",
};
const METER_MAX_BITS = 192;
const NUMBER_WORDS = [
  [33, "decillion"], [30, "nonillion"], [27, "octillion"], [24, "septillion"], [21, "sextillion"],
  [18, "quintillion"], [15, "quadrillion"], [12, "trillion"], [9, "billion"], [6, "million"],
];

let state = { alphabet: "base58", size: 22, time: false };
let currentId = "";
let animation = 0;

/** Turn a base-10 logarithm into words people can read, such as "1.1 quadrillion". */
function numberInWords(log10) {
  if (log10 >= 36) return `a number with ${Math.floor(log10) + 1} digits`;
  for (const [exponent, name] of NUMBER_WORDS) {
    if (log10 >= exponent) {
      const value = 10 ** (log10 - exponent);
      return `${value < 10 ? value.toFixed(1).replace(/\.0$/, "") : Math.round(value)} ${name}`;
    }
  }
  return Math.max(2, Math.round(10 ** log10)).toLocaleString("en");
}

function describe({ alphabet, size, time }) {
  const bits = size * Math.log2(ALPHABETS[alphabet].length);
  const tier = bits >= 128 ? "high" : bits >= 80 ? "mid" : "low";
  const halfBits = (bits / 2) * Math.log10(2);
  let odds;
  if (tier === "low") {
    // Birthday bound: a 50% chance of any repeat after about 1.18 × 2^(bits/2) IDs.
    odds = `There is a 50% chance of a repeat after about ${numberInWords(Math.log10(1.1774) + halfBits)} IDs, so check for duplicates when you save them.`;
  } else {
    // A one-in-a-billion chance of any repeat after about sqrt(2 × 1e-9) × 2^(bits/2) IDs.
    odds = `You could make ${numberInWords(0.5 * Math.log10(2e-9) + halfBits)} of these before there is a one-in-a-billion chance of a single repeat.`;
  }
  if (time) odds += " The timestamp makes repeats even less likely, because only IDs made in the same millisecond can match.";
  const verdicts = { high: "Safe for secrets", mid: "Fine for public IDs", low: "Short public links only" };
  return { bits, tier, odds, verdict: verdicts[tier] };
}

function renderCode({ alphabet, size, time }) {
  const parts = [];
  if (size !== DEFAULT_SIZES[alphabet]) parts.push(["size", String(size), "tok-n"]);
  if (alphabet !== "base58") parts.push(["alphabet", `"${alphabet}"`, "tok-s"]);
  if (time) parts.push(["time", "true", "tok-n"]);

  const span = (text, cls) => Object.assign(document.createElement("span"), { className: cls, textContent: text });
  const nodes = [span("import", "tok-k"), " snapid ", span("from", "tok-k"), " ", span('"snapid"', "tok-s"), ";\n\n",
    span("const", "tok-k"), " id = ", span("snapid", "tok-f"), "("];
  if (parts.length) {
    nodes.push("{ ");
    parts.forEach(([key, value, cls], i) => nodes.push(`${i ? ", " : ""}${key}: `, span(value, cls)));
    nodes.push(" }");
  }
  nodes.push(");");
  codeEl.replaceChildren(...nodes);
}

function showId(id, timeWidth, animate) {
  cancelAnimationFrame(animation);
  const paint = (text) => {
    timePart.textContent = text.slice(0, timeWidth);
    randomPart.textContent = text.slice(timeWidth);
  };
  idOutput.style.setProperty("--chars", String(id.length));
  timePart.hidden = timeWidth === 0;
  legend.hidden = timeWidth === 0;

  if (!animate || reducedMotion.matches) { paint(id); return; }

  // Decorative scramble: characters lock in from left to right. The noise uses
  // Math.random because it is never shown as a real ID.
  const glyphs = ALPHABETS[state.alphabet];
  const duration = Math.min(650, 260 + id.length * 9);
  const start = performance.now();
  randomPart.classList.add("settling");
  const frame = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const locked = Math.floor(progress ** 0.8 * id.length);
    let text = id.slice(0, locked);
    for (let i = locked; i < id.length; i++) text += glyphs[(Math.random() * glyphs.length) | 0];
    paint(text);
    if (progress < 1) animation = requestAnimationFrame(frame);
    else { paint(id); randomPart.classList.remove("settling"); }
  };
  animation = requestAnimationFrame(frame);
}

function generate(animate = true) {
  currentId = snapid({ alphabet: state.alphabet, size: state.size, time: state.time });
  showId(currentId, state.time ? TIMESTAMP_WIDTHS[state.alphabet] : 0, animate);
}

function update({ regenerate = true, animate = true } = {}) {
  const info = describe(state);
  sizeValue.textContent = `${state.size} characters`;
  sizeInput.value = String(state.size);
  sizeInput.style.setProperty("--fill", `${((state.size - sizeInput.min) / (sizeInput.max - sizeInput.min)) * 100}%`);
  sizeInput.setAttribute("aria-valuetext", `${state.size} characters, ${info.bits.toFixed(1)} bits`);
  bitsText.textContent = `${info.bits.toFixed(1)} bits`;
  verdict.textContent = info.verdict;
  verdict.dataset.tier = info.tier;
  meter.dataset.tier = info.tier;
  meter.style.width = `${Math.min(info.bits / METER_MAX_BITS, 1) * 100}%`;
  oddsText.textContent = info.odds;
  alphabetHint.textContent = ALPHABET_HINTS[state.alphabet];
  renderCode(state);
  if (regenerate) generate(animate);
}

meterMark.style.left = `${(128 / METER_MAX_BITS) * 100}%`;

form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("change", (event) => {
  if (event.target.name === "alphabet") {
    const next = event.target.value;
    // Keep the 128-bit default when switching alphabets, unless the user picked a custom length.
    if (state.size === DEFAULT_SIZES[state.alphabet]) state.size = DEFAULT_SIZES[next];
    state.alphabet = next;
  }
  if (event.target === timeInput) state.time = timeInput.checked;
  update();
});
sizeInput.addEventListener("input", () => {
  state.size = Number(sizeInput.value);
  update({ animate: false });
});

let spinTimer = 0;
function newId() {
  generate(true);
  newButton.classList.add("spin");
  clearTimeout(spinTimer);
  spinTimer = setTimeout(() => newButton.classList.remove("spin"), 500);
  announce("New ID generated");
}
newButton.addEventListener("click", newId);
$("#pg-copy").addEventListener("click", (event) => copyFrom(event.currentTarget, currentId));
$("#pg-code-copy").addEventListener("click", (event) => copyFrom(event.currentTarget, codeEl.textContent));

// Press R for a new ID while the playground is on screen and nothing editable has focus.
let playgroundVisible = true;
new IntersectionObserver(([entry]) => { playgroundVisible = entry.isIntersecting; }).observe($(".playground"));
addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() !== "r" || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
  if (!playgroundVisible || event.target.closest("input, textarea, select, [contenteditable]")) return;
  event.preventDefault();
  newId();
});

update();

/* ---------- Live npm data ---------- */
const formatter = new Intl.NumberFormat("en");
async function getJson(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

getJson("https://registry.npmjs.org/snapid/latest")
  .then((data) => {
    if (typeof data.version === "string" && /^\d+\.\d+\.\d+/.test(data.version)) {
      $("[data-npm-version]").textContent = `v${data.version}`;
    }
  })
  .catch(() => { /* keep the version written in the page */ });

getJson("https://api.npmjs.org/downloads/point/last-month/snapid")
  .then((data) => {
    if (!Number.isFinite(data.downloads) || data.downloads < 0) throw new Error("Invalid download count");
    $("[data-npm-downloads]").textContent = formatter.format(data.downloads);
  })
  .catch(() => {
    $("[data-npm-downloads]").closest("li").hidden = true;
  });

$("#year").textContent = String(new Date().getFullYear());
