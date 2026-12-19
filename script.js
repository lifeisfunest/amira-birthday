const musicButton = document.getElementById("musicButton");
const musicLabel = document.getElementById("musicLabel");
const player = document.getElementById("youtubePlayer");

let isPlaying = false;
let playerReady = false;

// YouTube IFrame API messages let the button control the embedded player.
// The actual song is never downloaded or modified by this website.
window.addEventListener("message", (event) => {
  if (event.origin !== "https://www.youtube-nocookie.com") return;
  try {
    const data = JSON.parse(event.data);
    if (data.event === "onReady") playerReady = true;
  } catch (_) {}
});

function sendYouTubeCommand(command) {
  player.contentWindow.postMessage(JSON.stringify({
    event: "command",
    func: command,
    args: []
  }), "https://www.youtube-nocookie.com");
}

musicButton.addEventListener("click", () => {
  if (!isPlaying) {
    sendYouTubeCommand("playVideo");
    isPlaying = true;
    musicButton.classList.add("playing");
    musicButton.setAttribute("aria-pressed", "true");
    musicButton.setAttribute("aria-label", "Pause birthday music");
    musicLabel.textContent = "Pause Music";
  } else {
    sendYouTubeCommand("pauseVideo");
    isPlaying = false;
    musicButton.classList.remove("playing");
    musicButton.setAttribute("aria-pressed", "false");
    musicButton.setAttribute("aria-label", "Play birthday music");
    musicLabel.textContent = "Play Music";
  }
});

// Reveal elements as they enter the viewport.
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Build the three-tier SVG cake and its 29 candles.
(function buildCake() {
  const NS = "http://www.w3.org/2000/svg";
  const tiersRoot = document.getElementById("tiers");
  const candlesRoot = document.getElementById("candles");
  if (!tiersRoot || !candlesRoot) return;

  const add = (tag, attrs, parent) => {
    const node = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    parent.appendChild(node);
    return node;
  };

  // Bottom to top: [left x, width, top y, height]
  const tiers = [[60, 280, 285, 90], [95, 210, 215, 70], [130, 140, 150, 65]];

  tiers.forEach(([x, w, y, h]) => {
    const rx = w / 2, ry = rx * 0.16, cx = x + rx;
    add("ellipse", { cx, cy: y + h, rx, ry, fill: "#d9cdf0" }, tiersRoot);
    add("rect", { x, y, width: w, height: h, fill: "url(#body)" }, tiersRoot);
    add("ellipse", { cx, cy: y, rx, ry, fill: "#f4effc", stroke: "#d6c9ee", "stroke-width": 1 }, tiersRoot);

    // Lavender frosting scallops along the front edge.
    for (let px = x + 9; px <= x + w - 9; px += 18) {
      const t = (px - cx) / rx;
      const py = y + ry * Math.sqrt(Math.max(0, 1 - t * t)) + 2;
      add("circle", { cx: px, cy: py, r: 9.5, fill: "#cdbdf0" }, tiersRoot);
      add("circle", { cx: px - 2, cy: py - 2, r: 3, fill: "#fff", opacity: 0.45 }, tiersRoot);
    }

    // Pearl border near the base.
    for (let px = x + 12; px <= x + w - 12; px += 15) {
      const t = (px - cx) / rx;
      const py = y + h - 7 + ry * Math.sqrt(Math.max(0, 1 - t * t));
      add("circle", { cx: px, cy: py, r: 3.2, fill: "#fff", stroke: "#cfc2ea", "stroke-width": 0.8 }, tiersRoot);
    }
  });

  // 29 candles around the top tier, back ones first so front ones overlap.
  const total = 29, colors = ["#e3d9f7", "#ffffff", "#cdbdf0"];
  const candles = [];
  for (let i = 0; i < total; i++) {
    const a = (i / total) * Math.PI * 2 - Math.PI / 2;
    candles.push({ x: 200 + 58 * Math.cos(a), y: 150 + 9 * Math.sin(a), i });
  }
  candles.sort((a, b) => a.y - b.y).forEach(({ x, y, i }) => {
    const g = add("g", {}, candlesRoot);
    add("circle", { class: "glow", cx: x, cy: y - 36, r: 9, fill: "url(#glow)", style: `animation-delay:${(-Math.random() * 2).toFixed(2)}s` }, g);
    add("rect", { x: x - 2, y: y - 28, width: 4, height: 28, rx: 1.6, fill: colors[i % 3], stroke: "#c3b3e6", "stroke-width": 0.4 }, g);
    add("ellipse", { class: "flame", cx: x, cy: y - 33, rx: 2.7, ry: 5.2, fill: "url(#flameG)", style: `animation-delay:${(-Math.random() * 1.4).toFixed(2)}s;animation-duration:${(1.1 + Math.random() * 0.8).toFixed(2)}s` }, g);
  });
})();

// Gentle floating hearts/sparkles.
const particleRoot = document.getElementById("particles");
const symbols = ["♡", "✦", "·", "✧", "◌"];

function createParticle() {
  const particle = document.createElement("span");
  particle.className = "particle";
  particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  particle.style.left = `${Math.random() * 100}%`;
  particle.style.fontSize = `${8 + Math.random() * 12}px`;
  particle.style.animationDuration = `${9 + Math.random() * 9}s`;
  particle.style.animationDelay = `${Math.random() * 2}s`;
  particleRoot.appendChild(particle);

  setTimeout(() => particle.remove(), 20000);
}

setInterval(createParticle, 1300);

// Prevent the decorative particles from becoming excessive on reduced-motion devices.
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  for (let i = 0; i < 8; i++) createParticle();
}
