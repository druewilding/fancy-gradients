import { surprise, today } from "./generate.js";
import { cssText, fromHash, paint, toHash } from "./gradient.js";
import collection from "./gradients.js";
import { copy, fullScreen, siteUrl, toast } from "./site.js";

const stage = document.getElementById("stage");
const name = document.getElementById("name");
const credit = document.getElementById("credit");
const css = document.getElementById("css");
const cards = document.getElementById("cards");
const remix = document.getElementById("remix");
const dance = document.getElementById("dance");

// ── Kept surprises ─────────────────────────────────────────────────────────
//
// Surprises you keep join the collection, saved in this browser only.

const keptKey = "fancy-gradients:kept";

function loadKept() {
  try {
    const list = JSON.parse(localStorage.getItem(keptKey)) || [];
    return list.filter((gradient) => gradient?.name && gradient.type).map((gradient) => ({ ...gradient, kept: true }));
  } catch {
    return [];
  }
}

function saveKept() {
  const list = gradients.filter((gradient) => gradient.kept).map(({ kept: _, ...gradient }) => gradient);
  try {
    localStorage.setItem(keptKey, JSON.stringify(list));
  } catch {
    toast("couldn't save it in this browser, sorry");
  }
}

// Today's from daily-color comes first, then the collection and yours, A to Z
const byName = (a, b) => a.name.localeCompare(b.name);
const gradients = [today(), ...[...collection, ...loadKept()].sort(byName)];
let current = gradients[0];

// ── The cards ──────────────────────────────────────────────────────────────

function renderCards() {
  cards.replaceChildren(
    ...gradients.map((gradient) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = gradient.kept ? "card card--kept" : "card";
      button.dataset.name = gradient.name;
      button.innerHTML = '<span class="card__swatch"></span><span class="card__name"></span>';
      paint(button.firstChild, gradient);
      button.lastChild.textContent = gradient.name;
      button.addEventListener("click", () => choose(gradient));
      item.append(button);
      return item;
    })
  );
}

renderCards();

// ── Choosing one ───────────────────────────────────────────────────────────

function choose(gradient) {
  current = gradient;
  danceClock = null;
  show(gradient);
  name.textContent = gradient.name;
  describe(gradient);
  keep.hidden = gradients.includes(gradient);
  forget.hidden = !gradient.kept;

  for (const card of cards.querySelectorAll(".card")) {
    const isCurrent = card.dataset.name === gradient.name;
    card.setAttribute("aria-pressed", isCurrent);
    if (isCurrent) showCard(card);
  }
  // A link to one of the collection is its name; a surprise needs all of it
  const inCollection = gradients.includes(gradient);
  history.replaceState(null, "", `#${inCollection ? encodeURIComponent(gradient.name) : toHash(gradient)}`);
}

// What's on screen: the picture, its CSS, and the link to remix it. While it
// dances only the picture moves, and the CSS catches up when it pauses.
let shown = null;

function show(gradient) {
  showPicture(gradient);
  css.textContent = cssText(gradient);
  remix.href = siteUrl(`/gradient-painter/#${toHash(gradient)}`);
}

function showPicture(gradient) {
  shown = gradient;
  paint(stage, gradient);
  document.documentElement.style.setProperty("--current-background", gradient.background || "transparent");
  document.documentElement.style.setProperty("--current-gradient", stage.style.backgroundImage);
}

// The line under the name: who made it, or where it came from
function describe(gradient) {
  credit.hidden = false;
  if (gradient.credit) {
    credit.textContent = `by ${gradient.credit}`;
  } else if (gradient.about) {
    credit.innerHTML = `the colours of ${gradient.about}, from <a class="klods-link" href="https://www.druewilding.com/daily-color/">daily-color</a>`;
  } else if (gradient.kept) {
    credit.textContent = "one you kept: only you can see it here";
  } else if (gradient.isNew) {
    credit.textContent = "brand new, just for you";
  } else {
    credit.hidden = true;
  }
}

// On a phone the cards are a strip to swipe: bring the chosen one into view,
// without scrolling the page
function showCard(card) {
  if (cards.scrollWidth <= cards.clientWidth) return;
  const left = card.offsetLeft - (cards.clientWidth - card.offsetWidth) / 2;
  cards.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function step(by) {
  const index = gradients.indexOf(current);
  choose(gradients[(index + by + gradients.length) % gradients.length]);
}

document.getElementById("surprise").addEventListener("click", () => {
  choose({ ...surprise(), isNew: true });
});

const keep = document.getElementById("keep");
const forget = document.getElementById("forget");

keep.addEventListener("click", () => keepIt(current));

// Keeps a gradient: a surprise from here, or a painting from the painter
function keepIt({ isNew: _, kept: __, ...gradient }) {
  // Kept already, if the same link comes again
  const same = gradients.find((other) => other.kept && toHash(other) === toHash(gradient));
  if (same) return choose(same);
  // A name of its own, so its link finds it
  const taken = new Set(gradients.map((other) => other.name));
  let unique = gradient.name || "kept";
  for (let n = 2; taken.has(unique); n++) unique = `${gradient.name || "kept"} ${n}`;
  const kept = { ...gradient, name: unique, kept: true };
  const after = gradients.findIndex((other, i) => i > 0 && byName(other, kept) > 0);
  gradients.splice(after < 0 ? gradients.length : after, 0, kept);
  saveKept();
  renderCards();
  choose(kept);
  toast(`kept ${unique}!`);
}

forget.addEventListener("click", () => {
  const index = gradients.indexOf(current);
  gradients.splice(index, 1);
  saveKept();
  renderCards();
  toast(`forgot ${current.name}`);
  choose(gradients[Math.min(index, gradients.length - 1)]);
});

document.addEventListener("keydown", (event) => {
  if (event.target.closest("input, textarea, select") || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowRight") step(1);
  if (event.key === "ArrowLeft") step(-1);
});

// ── Copying and remixing ───────────────────────────────────────────────────

const copyButton = document.getElementById("copy");
copyButton.addEventListener("click", () => copy(cssText(shown), `copied ${shown.name}!`, copyButton));

// ── Full screen ────────────────────────────────────────────────────────────

fullScreen(stage, document.getElementById("full-screen"));

// ── Dancing ────────────────────────────────────────────────────────────────
//
// Each blob drifts round its own little loop, at its own speed.

let frame = null;
// When this dance started, so it starts from where the gradient is now
let danceClock = null;

function danceFrame(time) {
  danceClock ??= time;
  showPicture(dancing(current, (time - danceClock) / 1000));
  frame = requestAnimationFrame(danceFrame);
}

// The gradient, a moment into its dance: blobs drift, lines and wheels turn,
// and a radial one wanders round. Every move starts from nothing, so the
// dance starts from just where the gradient is.
function dancing(gradient, seconds) {
  const wave = (speed, phase) => Math.sin(seconds * speed + phase) - Math.sin(phase);
  const within = (n) => Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
  if (gradient.type === "blobs") {
    return {
      ...gradient,
      blobs: gradient.blobs.map((blob, i) => {
        const speed = 0.25 + (i % 5) * 0.07;
        const reach = 6 + (i % 3) * 3;
        return {
          ...blob,
          x: within(blob.x + wave(speed, i * 1.7) * reach),
          y: within(blob.y + wave(speed * 1.3, i + Math.PI / 2) * reach),
        };
      }),
    };
  }
  if (gradient.type === "radial") {
    const x = Number.isFinite(gradient.x) ? gradient.x : 50;
    const y = Number.isFinite(gradient.y) ? gradient.y : 50;
    return { ...gradient, x: within(x + wave(0.4, 0) * 12), y: within(y + wave(0.5, Math.PI / 2) * 12) };
  }
  return { ...gradient, angle: Math.round((gradient.angle + seconds * 20) % 360) };
}

dance.addEventListener("change", () => {
  if (dance.checked) {
    danceClock = null;
    frame = requestAnimationFrame(danceFrame);
  } else {
    // Pause just where it is: that's the gradient now, to copy, remix or keep
    cancelAnimationFrame(frame);
    if (shown !== current) {
      const { kept: _, ...paused } = shown;
      choose(paused);
    }
  }
});

// ── Start ──────────────────────────────────────────────────────────────────

function fromLink() {
  // From the painter's "keep it": #keep&name=…&…
  const linked = fromHash(location.hash);
  if (linked?.name && new URLSearchParams(location.hash.slice(1)).has("keep")) return keepIt(linked);
  const named = gradients.find((gradient) => `#${gradient.name}` === decodeURIComponent(location.hash));
  choose(named || linked || gradients[0]);
}

fromLink();
// A link pasted into the same tab only changes the part after the #, so the
// page doesn't load again
addEventListener("hashchange", fromLink);
