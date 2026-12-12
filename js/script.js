import { blobCss, cssText, paint, toHash } from "./gradient.js";
import gradients from "./gradients.js";
import { copy, siteUrl } from "./site.js";

const stage = document.getElementById("stage");
const name = document.getElementById("name");
const credit = document.getElementById("credit");
const css = document.getElementById("css");
const cards = document.getElementById("cards");
const remix = document.getElementById("remix");
const dance = document.getElementById("dance");
const fullScreen = document.getElementById("full-screen");

let current = gradients[0];

// ── The cards ──────────────────────────────────────────────────────────────

for (const gradient of gradients) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card";
  button.dataset.name = gradient.name;
  button.innerHTML = '<span class="card__swatch"></span><span class="card__name"></span>';
  paint(button.firstChild, gradient);
  button.lastChild.textContent = gradient.name;
  button.addEventListener("click", () => choose(gradient));
  item.append(button);
  cards.append(item);
}

// ── Choosing one ───────────────────────────────────────────────────────────

function choose(gradient) {
  current = gradient;
  paint(stage, gradient);
  document.documentElement.style.setProperty("--current-background", gradient.background || "transparent");
  document.documentElement.style.setProperty("--current-gradient", stage.style.backgroundImage);
  name.textContent = gradient.name;
  credit.hidden = !gradient.credit;
  credit.textContent = gradient.credit ? `by ${gradient.credit}` : "";
  css.textContent = cssText(gradient);

  // Only blobs can be painted for now
  remix.hidden = gradient.type !== "blobs";
  remix.href = siteUrl(`/gradient-painter/#${toHash(gradient)}`);
  dance.disabled = gradient.type !== "blobs";

  for (const card of cards.querySelectorAll(".card")) {
    const isCurrent = card.dataset.name === gradient.name;
    card.setAttribute("aria-pressed", isCurrent);
    if (isCurrent) showCard(card);
  }
  history.replaceState(null, "", `#${gradient.name}`);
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
  const others = gradients.filter((gradient) => gradient !== current);
  choose(others[Math.floor(Math.random() * others.length)]);
});

document.addEventListener("keydown", (event) => {
  if (event.target.closest("input, textarea, select") || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowRight") step(1);
  if (event.key === "ArrowLeft") step(-1);
});

// ── Copying and remixing ───────────────────────────────────────────────────

document.getElementById("copy").addEventListener("click", () => copy(cssText(current), `copied ${current.name}!`));

// ── Full screen ────────────────────────────────────────────────────────────

if (stage.requestFullscreen) {
  fullScreen.addEventListener("click", () => stage.requestFullscreen());
  document.getElementById("exit-full-screen").addEventListener("click", () => document.exitFullscreen());
} else {
  fullScreen.hidden = true;
}

// ── Dancing ────────────────────────────────────────────────────────────────
//
// Each blob drifts round its own little loop, at its own speed.

let frame = null;

function danceFrame(time) {
  if (current.type === "blobs") {
    const seconds = time / 1000;
    stage.style.backgroundImage = current.blobs
      .map((blob, i) => {
        const speed = 0.25 + (i % 5) * 0.07;
        const reach = 6 + (i % 3) * 3;
        return blobCss({
          ...blob,
          x: blob.x + Math.sin(seconds * speed + i * 1.7) * reach,
          y: blob.y + Math.cos(seconds * speed * 1.3 + i) * reach,
        });
      })
      .join(", ");
  }
  frame = requestAnimationFrame(danceFrame);
}

dance.addEventListener("change", () => {
  if (dance.checked) {
    frame = requestAnimationFrame(danceFrame);
  } else {
    cancelAnimationFrame(frame);
    paint(stage, current);
  }
});

// ── Start ──────────────────────────────────────────────────────────────────

const fromLink = gradients.find((gradient) => `#${gradient.name}` === decodeURIComponent(location.hash));
choose(fromLink || gradients[0]);
