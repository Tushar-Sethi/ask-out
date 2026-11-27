// Edit these two before deploying.
const CONFIG = {
  fromName: "a gentleman",
  // WhatsApp number with country code, digits only.
  whatsappNumber: "918607892010",
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

$("#fromName").textContent = CONFIG.fromName;
$$(".paper > p").forEach((p, i) => p.style.setProperty("--i", i));

function go(id) {
  $$(".screen").forEach((s) => s.classList.remove("is-active"));
  $("#" + id).classList.add("is-active");
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}
$$("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));

// ---------- Music: starts muted on load (browsers block sound until a tap), then plays from the top on her first tap ----------
const SONG_ID = "aXzVF3XeS8M";
const SPOTIFY_URL = "https://open.spotify.com/track/3CeCwYWvdfXbZLXFhBrbnf";
const ICON_PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 16 16"><path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z"/></svg>';
const music = $("#music");
const musicBtn = $("#musicBtn");
let yt = null;
let ytReady = false;
let ytFailed = false;
let soundWanted = false;
let skipToggle = false;

musicBtn.innerHTML = ICON_PLAY;

// "Light the candles" waits until the player is ready, so the song is never late.
let musicReady = false;
const lightBtn = $("#lightBtn");
lightBtn.disabled = true;
lightBtn.textContent = "Loading the music…";
function markMusicReady() {
  if (musicReady) return;
  musicReady = true;
  lightBtn.disabled = false;
  lightBtn.textContent = "Light the candles";
}

function setMusicUI(playing) {
  music.classList.toggle("is-playing", playing);
  musicBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
  musicBtn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  $("#musicSub").textContent = ytFailed ? "Tap to play on Spotify"
    : playing ? "Taylor Swift" : soundWanted ? "Paused" : "Tap anywhere for sound";
}

function startSound(fromTop) {
  if (!ytReady) return;
  yt.unMute();
  yt.setVolume(80);
  if (fromTop) yt.seekTo(0, true);
  yt.playVideo();
}

window.onYouTubeIframeAPIReady = () => {
  yt = new YT.Player("ytPlayer", {
    videoId: SONG_ID,
    width: 160,
    height: 90,
    playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, loop: 1, playlist: SONG_ID, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3, origin: location.origin },
    events: {
      onReady: (e) => {
        ytReady = true;
        markMusicReady();
        if (soundWanted) startSound(true);
        else { e.target.mute(); e.target.playVideo(); }
      },
      onStateChange: (e) => setMusicUI(e.data === YT.PlayerState.PLAYING && !yt.isMuted()),
      onError: () => {
        ytFailed = true;
        markMusicReady();
        music.classList.remove("needs-tap");
        setMusicUI(false);
      },
    },
  });
};

addEventListener("load", () => {
  const s = document.createElement("script");
  s.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(s);
  // Safety net: if YouTube never loads, let her continue without music.
  setTimeout(markMusicReady, 15000);
});

function firstTap(e) {
  if (soundWanted) return;
  soundWanted = true;
  music.classList.remove("needs-tap");
  if (musicBtn.contains(e.target)) skipToggle = true;
  startSound(true);
  setMusicUI(false);
}
["touchend", "click", "keydown"].forEach((t) => document.addEventListener(t, firstTap, { capture: true }));

musicBtn.addEventListener("click", () => {
  if (ytFailed) return window.open(SPOTIFY_URL, "_blank", "noopener");
  if (skipToggle) { skipToggle = false; return; }
  if (!ytReady) return;
  const playing = yt.getPlayerState() === YT.PlayerState.PLAYING && !yt.isMuted();
  if (playing) yt.pauseVideo();
  else startSound(false);
});

// ---------- Candles ----------
const candleSpecs = [
  { w: 22, h: 70 }, { w: 30, h: 112, wine: true }, { w: 36, h: 138 },
  { w: 30, h: 98, wine: true }, { w: 22, h: 62 },
];
const candlesEl = $("#candles");
candleSpecs.forEach((c) => {
  const el = document.createElement("button");
  el.className = "candle" + (c.wine ? " wine" : "");
  el.tabIndex = -1;
  el.style.setProperty("--w", c.w + "px");
  el.style.setProperty("--h", c.h + "px");
  el.style.setProperty("--f", rand(0.9, 1.6).toFixed(2) + "s");
  el.innerHTML = '<span class="halo"></span><span class="wax"></span><span class="wick"></span><span class="smoke"></span><span class="flame"></span>';
  el.addEventListener("click", lightCandles);
  candlesEl.appendChild(el);
});

let lit = false;
function lightCandles() {
  if (lit || !musicReady) return;
  lit = true;
  const candles = candlesEl.children;
  [2, 1, 3, 0, 4].forEach((idx, k) =>
    setTimeout(() => {
      candles[idx].classList.add("is-lit");
      const r = candles[idx].getBoundingClientRect();
      sparks(r.left + r.width / 2, r.top - 20, 14);
    }, reduceMotion ? 0 : k * 280)
  );
  setTimeout(() => document.body.classList.add("lit"), reduceMotion ? 0 : 500);
  setTimeout(() => go("s-envelope"), reduceMotion ? 300 : 2500);
}
$("#lightBtn").addEventListener("click", lightCandles);

// ---------- Envelope ----------
$("#openEnvelope").addEventListener("click", (e) => {
  const env = e.currentTarget;
  if (env.classList.contains("is-open")) return;
  env.classList.add("is-open");
  const r = env.getBoundingClientRect();
  petalBurst(r.left + r.width / 2, r.top + r.height / 2, 28);
  sparks(r.left + r.width / 2, r.top + r.height / 2, 20);
  setTimeout(() => go("s-letter"), reduceMotion ? 0 : 1400);
});

// ---------- The question ----------
(function splitQuestion() {
  const q = $("#question");
  q.innerHTML = q.textContent
    .split(" ")
    .map((w, i) => `<span class="w${i === 0 ? " name" : ""}" style="--i:${i}">${w}</span>`)
    .join(" ");
})();

const noLines = [
  "Are you sure?",
  "That's not your Taylor's Version.",
  "Think about it… begin again?",
  "I'd hold the door and bring flowers.",
  "This is me trying.",
  "The No button has left the building.",
];
let noCount = 0;
const noBtn = $("#noBtn");
const yesBtn = $("#yesBtn");

function dodge(e) {
  e.preventDefault();
  if (noCount >= noLines.length - 1) {
    $("#noMsg").textContent = noLines[noLines.length - 1];
    noBtn.remove();
    yesBtn.style.setProperty("--s", 1.5);
    return;
  }
  $("#noMsg").textContent = noLines[noCount];
  noCount++;
  yesBtn.style.setProperty("--s", 1 + noCount * 0.12);

  const pad = 16;
  const r = noBtn.getBoundingClientRect();
  noBtn.classList.add("is-runaway");
  noBtn.style.left = Math.max(pad, Math.random() * (innerWidth - r.width - pad)) + "px";
  noBtn.style.top = Math.max(80, Math.random() * (innerHeight - r.height - 170)) + "px";
  noBtn.style.transform = `scale(${Math.max(0.6, 1 - noCount * 0.08)}) rotate(${rand(-10, 10)}deg)`;
}
noBtn.addEventListener("click", dodge);
noBtn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(e); });

yesBtn.addEventListener("click", () => {
  noBtn.remove();
  celebrate();
  go("s-plan");
});

// ---------- Plan ----------
// `order` puts each activity at a sensible point in the day.
const ACTIVITIES = {
  coffee:  { name: "Coffee",      emoji: "☕", order: 1 },
  golf:    { name: "Golf",        emoji: "⛳", order: 2 },
  skating: { name: "Ice skating", emoji: "⛸️", order: 3 },
  karting: { name: "Go-karting",  emoji: "🏎️", order: 3.5 },
  lunch:   { name: "Lunch",       emoji: "🍝", order: 4 },
  bowling: { name: "Bowling",     emoji: "🎳", order: 5 },
  drive:   { name: "Long drive",  emoji: "🚗", order: 6 },
  drinks:  { name: "Drinks",      emoji: "🍸", order: 7 },
};

const PRESETS = [
  { id: "lover", name: "Lover", desc: "Slow & sweet", color: "#e7a1b0", song: "Paper Rings (Lover)", acts: ["coffee", "skating", "lunch", "drive"] },
  { id: "red", name: "Red", desc: "Fast & a little reckless", color: "#c8102e", song: "22 (Red)", acts: ["karting", "lunch", "bowling", "drinks"] },
  { id: "1989", name: "1989", desc: "Classy, then a sunset drive", color: "#b8c7d9", song: "Style (1989)", acts: ["coffee", "golf", "lunch", "drive", "drinks"] },
  { id: "midnights", name: "Midnights", desc: "Games, then late nights", color: "#7a6bc0", song: "Lavender Haze (Midnights)", acts: ["skating", "lunch", "bowling", "drinks"] },
];

const MAX_ACTS = 6;
let selected = [];
let preset = null;
const dateInput = $("#dateInput");
dateInput.min = new Date().toISOString().split("T")[0];

const presetsEl = $("#presets");
PRESETS.forEach((p) => {
  const b = document.createElement("button");
  b.className = "era";
  b.setAttribute("role", "radio");
  b.setAttribute("aria-checked", "false");
  b.dataset.id = p.id;
  b.style.setProperty("--c", p.color);
  b.innerHTML = `<span class="era-name">${p.name}</span><span class="era-desc">${p.desc}</span>
    <span class="era-emoji">${p.acts.map((a) => ACTIVITIES[a].emoji).join("")}</span>`;
  b.addEventListener("click", () => {
    preset = p;
    selected = [...p.acts];
    const r = b.getBoundingClientRect();
    sparks(r.left + r.width / 2, r.top + r.height / 2, 14);
    renderPlan();
  });
  presetsEl.appendChild(b);
});

const chipsEl = $("#chips");
Object.entries(ACTIVITIES).forEach(([key, a]) => {
  const c = document.createElement("button");
  c.className = "chip";
  c.dataset.key = key;
  c.setAttribute("aria-pressed", "false");
  c.innerHTML = `<span>${a.emoji}</span>${a.name}`;
  c.addEventListener("click", () => {
    if (selected.includes(key)) selected = selected.filter((k) => k !== key);
    else if (selected.length < MAX_ACTS) selected.push(key);
    else return shake(c);
    if (preset && !sameSet(selected, preset.acts)) preset = null;
    renderPlan();
  });
  chipsEl.appendChild(c);
});

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

function shake(el) {
  el.animate([{ transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "none" }], 200);
}

const ordered = (keys) =>
  [...keys].sort((a, b) => ACTIVITIES[a].order - ACTIVITIES[b].order).map((k) => ({ key: k, ...ACTIVITIES[k] }));

function renderPlan() {
  $$("#presets .era").forEach((b) => b.setAttribute("aria-checked", String(preset?.id === b.dataset.id)));
  $$("#chips .chip").forEach((c) => c.setAttribute("aria-pressed", String(selected.includes(c.dataset.key))));
  $("#timeline").innerHTML = selected.length < 2 ? "" : ordered(selected)
    .map((i) => `<li><span class="act">${i.emoji} ${i.name}</span></li>`)
    .join("");
  validate();
}

dateInput.addEventListener("input", validate);
function validate() {
  $("#confirmBtn").disabled = !(selected.length >= 2 && dateInput.value);
}

let final = null;

$("#confirmBtn").addEventListener("click", () => {
  const d = new Date(dateInput.value + "T12:00:00");
  final = {
    date: d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }),
    plan: ordered(selected),
    song: preset ? preset.song : "Love Story (Taylor's Version)",
    title: preset ? `The ${preset.name} day` : "Our custom day",
  };

  $("#tDate").textContent = final.date;
  $("#tPlan").innerHTML = final.plan.map((i) => `<li>${i.emoji} ${i.name}</li>`).join("");
  $("#tSong").textContent = final.song;

  buildBracelet();
  go("s-ticket");
  celebrate();
  ticketBlob = null;
  renderTicketImage().then((b) => (ticketBlob = b));
});

$("#restartBtn").addEventListener("click", () => go("s-letter"));

// ---------- WhatsApp ----------
function confirmationText() {
  const lines = final.plan.map((i) => `${i.emoji} ${i.name}`).join("\n");
  return `Yes. 🌹\n\nOur first date: ${final.date}\n${final.title}\n\n${lines}\n\nSoundtrack: ${final.song}\nDon't be late, gentleman. — Mahi`;
}
const waLink = (text) => `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
const hint = (t) => ($("#sendHint").textContent = t);

$("#sendTextBtn")?.addEventListener("click", () => {
  location.href = waLink(confirmationText());
});

$("#sendTicketBtn").addEventListener("click", async () => {
  const text = confirmationText() + "\n\n(Ticket attached 🎟️)";
  const blobPromise = ticketBlob ? Promise.resolve(ticketBlob) : renderTicketImage();

  // Copy the ticket, then open the chat so she can paste it straight in.
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": blobPromise })]);
    hint("Ticket copied. In WhatsApp, long-press the message box and tap Paste.");
    setTimeout(() => (location.href = waLink(text)), 1600);
    return;
  } catch (_) {}

  const blob = await blobPromise;
  const file = new File([blob], "mahi-date-ticket.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }

  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  hint("Ticket saved to your photos/downloads. Attach it in the chat that opens.");
  setTimeout(() => (location.href = waLink(text)), 1600);
});

// ---------- Ticket tilt + foil sheen ----------
const tilt = $("#ticketTilt");
const ticket = $("#ticket");
function setTilt(nx, ny) {
  ticket.style.setProperty("--ry", nx * 14 + "deg");
  ticket.style.setProperty("--rx", -ny * 10 + "deg");
  ticket.style.setProperty("--hx", 50 + nx * 50 + "%");
}
tilt.addEventListener("pointermove", (e) => {
  const r = tilt.getBoundingClientRect();
  setTilt((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
});
tilt.addEventListener("pointerleave", () => setTilt(0, 0));
addEventListener("deviceorientation", (e) => {
  if (e.gamma == null || !$("#s-ticket").classList.contains("is-active")) return;
  setTilt(Math.max(-1, Math.min(1, e.gamma / 30)) / 2, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) / 2);
});

// ---------- Pearl & gold bracelet ----------
const BRACELET = ["pearl", "garnet", "pearl", "M", "A", "H", "I", "pearl", "garnet", "pearl"];
function buildBracelet() {
  const el = $("#bracelet");
  el.innerHTML = "";
  BRACELET.forEach((p, i) => {
    const b = document.createElement("span");
    b.style.setProperty("--i", i);
    if (p === "pearl" || p === "garnet") b.className = "bead " + p;
    else {
      b.className = "bead letter";
      b.textContent = p;
    }
    el.appendChild(b);
  });
}

// ---------- Ticket image (drawn on a canvas so it looks the same everywhere) ----------
let ticketBlob = null;
const SERIF = '"Cormorant Garamond", Georgia, serif';
const SCRIPT = '"Pinyon Script", cursive';

function drawPetal(g, x, y, s, rot, flip, alpha = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(1, flip);
  g.globalAlpha = alpha;
  const grad = g.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, "#d23a5f");
  grad.addColorStop(1, "#5e0a20");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, -s);
  g.bezierCurveTo(s * 0.95, -s * 0.85, s * 0.8, s * 0.6, 0, s);
  g.bezierCurveTo(-s * 0.8, s * 0.6, -s * 0.95, -s * 0.85, 0, -s);
  g.fill();
  g.restore();
}

async function renderTicketImage() {
  await Promise.all([
    document.fonts.load(`600 40px ${SERIF}`),
    document.fonts.load(`italic 500 40px ${SERIF}`),
    document.fonts.load(`400 40px ${SCRIPT}`),
  ]).catch(() => {});

  const W = 1080, H = 1500;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  let g = c.getContext("2d");

  g.fillStyle = "#1a0710";
  g.fillRect(0, 0, W, H);
  [[W / 2, 0, 900, "#4a102655"], [W / 2, H, 1000, "#ffb34733"], [W / 2, H, 600, "#a8153b44"]].forEach(([x, y, r, col]) => {
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, col);
    rg.addColorStop(1, "#00000000");
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
  });
  for (let i = 0; i < 90; i++) {
    g.globalAlpha = Math.random() * 0.6 + 0.2;
    g.fillStyle = "#ecd3a5";
    g.beginPath();
    g.arc(Math.random() * W, Math.random() * H, Math.random() * 2.2 + 0.4, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 14; i++) {
    drawPetal(g, Math.random() * W, Math.random() < 0.5 ? rand(20, 220) : rand(H - 220, H - 20), rand(16, 30), Math.random() * 6, rand(0.4, 1), 0.85);
  }

  g.textAlign = "center";
  g.fillStyle = "#ecd3a5";
  g.font = `400 72px ${SCRIPT}`;
  g.fillText("She said yes", W / 2, 190);

  // The ticket goes on its own layer so the notch cut-outs reveal the background, not transparency.
  const base = g;
  const layer = document.createElement("canvas");
  layer.width = W;
  layer.height = H;
  g = layer.getContext("2d");
  g.textAlign = "center";

  const x = 80, y = 260, w = W - 160, h = 960, stub = 190, r = 14, notch = 28;
  const cut = x + w - stub;
  g.save();
  g.shadowColor = "#a8153b88";
  g.shadowBlur = 70;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  const body = g.createRadialGradient(x, y, 0, x, y, w * 1.2);
  body.addColorStop(0, "#6b1531");
  body.addColorStop(0.7, "#2e0815");
  g.fillStyle = body;
  g.fill();
  g.restore();
  g.save();
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.clip();
  const stubGrad = g.createLinearGradient(cut, y, cut + stub, y + h);
  stubGrad.addColorStop(0, "#f6e2bb");
  stubGrad.addColorStop(0.5, "#e3c48d");
  stubGrad.addColorStop(1, "#c9a35b");
  g.fillStyle = stubGrad;
  g.fillRect(cut, y, stub, h);
  const sheen = g.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0.35, "#ecd3a500");
  sheen.addColorStop(0.5, "#ecd3a51f");
  sheen.addColorStop(0.65, "#ecd3a500");
  g.fillStyle = sheen;
  g.fillRect(x, y, w - stub, h);
  g.restore();
  g.strokeStyle = "#c9a35bb0";
  g.lineWidth = 2;
  g.strokeRect(x + 18, y + 18, w - stub - 36, h - 36);
  g.globalCompositeOperation = "destination-out";
  [y, y + h].forEach((cy) => { g.beginPath(); g.arc(cut, cy, notch, 0, Math.PI * 2); g.fill(); });
  g.globalCompositeOperation = "source-over";
  g.strokeStyle = "#c9a35bcc";
  g.lineWidth = 3;
  g.setLineDash([12, 12]);
  g.beginPath();
  g.moveTo(cut, y + notch + 10);
  g.lineTo(cut, y + h - notch - 10);
  g.stroke();
  g.setLineDash([]);

  g.fillStyle = "#2a0a16";
  g.font = `italic 500 36px ${SERIF}`;
  g.fillText("Admit", cut + stub / 2, y + h / 2 - 70);
  g.font = `500 130px ${SERIF}`;
  g.fillText("2", cut + stub / 2, y + h / 2 + 40);
  g.font = `italic 500 36px ${SERIF}`;
  g.fillText("Row 13", cut + stub / 2, y + h / 2 + 100);

  const lx = x + 70;
  let ly = y + 150;
  g.textAlign = "left";
  const goldText = g.createLinearGradient(lx, 0, lx + 600, 0);
  goldText.addColorStop(0, "#c9a35b");
  goldText.addColorStop(0.45, "#f6e2bb");
  goldText.addColorStop(1, "#c9a35b");
  g.fillStyle = goldText;
  const names = $(".ticket-tour").textContent;
  const maxW = cut - lx - 40;
  let size = 112;
  g.font = `400 ${size}px ${SCRIPT}`;
  while (g.measureText(names).width > maxW && size > 60) g.font = `400 ${(size -= 4)}px ${SCRIPT}`;
  g.fillText(names, lx, ly);
  ly += 64;
  g.fillStyle = "#ecd3a5";
  g.font = `italic 500 42px ${SERIF}`;
  g.fillText("The First Date Era", lx, ly);

  const label = (t) => {
    ly += 84;
    g.fillStyle = "#f2dfd3";
    g.globalAlpha = 0.6;
    g.font = `italic 500 32px ${SERIF}`;
    g.fillText(t, lx, ly);
    g.globalAlpha = 1;
    ly += 54;
  };
  label("Date");
  g.font = `600 48px ${SERIF}`;
  g.fillText(final.date, lx, ly);

  label(final.title);
  final.plan.forEach((i, idx) => {
    if (idx) ly += 60;
    g.font = `600 46px ${SERIF}`;
    g.fillText(`${i.emoji}  ${i.name}`, lx, ly);
  });

  label("Soundtrack");
  g.font = `600 42px ${SERIF}`;
  g.fillText(final.song, lx, ly);

  base.drawImage(layer, 0, 0);
  g = base;

  const bs = 54, gap = 12;
  const sizes = BRACELET.map((b) => (b === "garnet" ? 38 : bs));
  const total = sizes.reduce((s, v) => s + v, 0) + (BRACELET.length - 1) * gap;
  let bx = (W - total) / 2;
  const by = y + h + 85;
  const line = g.createLinearGradient(bx - 60, 0, bx + total + 60, 0);
  line.addColorStop(0, "#c9a35b00");
  line.addColorStop(0.5, "#c9a35b");
  line.addColorStop(1, "#c9a35b00");
  g.strokeStyle = line;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(bx - 60, by);
  g.lineTo(bx + total + 60, by);
  g.stroke();
  g.textAlign = "center";
  BRACELET.forEach((b, i) => {
    const s = sizes[i];
    const cx = bx + s / 2;
    if (b === "pearl" || b === "garnet") {
      const rg = g.createRadialGradient(cx - s * 0.15, by - s * 0.2, 1, cx, by, s / 2);
      if (b === "pearl") { rg.addColorStop(0, "#ffffff"); rg.addColorStop(0.5, "#efe4da"); rg.addColorStop(1, "#c8b8ab"); }
      else { rg.addColorStop(0, "#ff6f8f"); rg.addColorStop(0.6, "#8a0f2e"); rg.addColorStop(1, "#4a0617"); }
      g.fillStyle = rg;
      g.beginPath();
      g.arc(cx, by, s / 2, 0, Math.PI * 2);
      g.fill();
    } else {
      const lg = g.createLinearGradient(bx, by - s / 2, bx + s, by + s / 2);
      lg.addColorStop(0, "#f6e2bb");
      lg.addColorStop(1, "#c9a35b");
      g.fillStyle = lg;
      g.beginPath();
      g.roundRect(bx, by - s / 2, s, s, 8);
      g.fill();
      g.fillStyle = "#2a0a16";
      g.font = `600 34px ${SERIF}`;
      g.fillText(b, cx, by + 11);
    }
    bx += s + gap;
  });

  g.fillStyle = "#ecd3a5";
  g.font = `400 56px ${SCRIPT}`;
  g.fillText("See you there, gentleman", W / 2, H - 45);

  return new Promise((res) => c.toBlob(res, "image/png"));
}

// ---------- Background: gold dust, bokeh, falling petals, embers ----------
const sky = $("#sky");
const sctx = sky.getContext("2d");
let dust = [];
let bokeh = [];
let petals = [];
let embers = [];

function sizeCanvas(cv, cx) {
  cv.width = innerWidth * devicePixelRatio;
  cv.height = innerHeight * devicePixelRatio;
  cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
}
function seedBackground() {
  const area = innerWidth * innerHeight;
  dust = Array.from({ length: Math.round(area / 9000) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: rand(0.4, 1.4), vy: -rand(0.05, 0.25), vx: rand(-0.1, 0.1), p: Math.random() * 6, s: rand(0.01, 0.03),
  }));
  bokeh = Array.from({ length: 9 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: rand(25, 70), vx: rand(-0.08, 0.08), vy: rand(-0.06, 0.06), p: Math.random() * 6,
    c: pick(["236,211,165", "168,21,59", "255,179,71"]),
  }));
}
function newPetal(top = true) {
  return {
    x: Math.random() * innerWidth, y: top ? -30 : Math.random() * innerHeight,
    s: rand(7, 13), vy: rand(0.35, 0.8), sway: rand(0.4, 1.2), p: Math.random() * 6,
    rot: Math.random() * 6, vr: rand(-0.01, 0.01), flip: Math.random() * 6, a: rand(0.55, 0.9),
  };
}

function flameSpots() {
  return [...candlesEl.querySelectorAll(".candle.is-lit .flame")].map((f) => {
    const r = f.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + 4 };
  });
}

function drawSky() {
  sctx.clearRect(0, 0, innerWidth, innerHeight);

  for (const b of bokeh) {
    b.x += b.vx; b.y += b.vy; b.p += 0.008;
    const a = (0.05 + Math.sin(b.p) * 0.03) * (lit ? 1.4 : 1);
    const rg = sctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    rg.addColorStop(0, `rgba(${b.c},${a})`);
    rg.addColorStop(1, `rgba(${b.c},0)`);
    sctx.fillStyle = rg;
    sctx.beginPath();
    sctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    sctx.fill();
    if (b.x < -80) b.x = innerWidth + 80; else if (b.x > innerWidth + 80) b.x = -80;
    if (b.y < -80) b.y = innerHeight + 80; else if (b.y > innerHeight + 80) b.y = -80;
  }

  sctx.fillStyle = "#ecd3a5";
  for (const d of dust) {
    d.x += d.vx; d.y += d.vy; d.p += d.s;
    if (d.y < -5) { d.y = innerHeight + 5; d.x = Math.random() * innerWidth; }
    sctx.globalAlpha = 0.25 + Math.sin(d.p) * 0.25 + 0.2;
    sctx.beginPath();
    sctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    sctx.fill();
  }
  sctx.globalAlpha = 1;

  if (lit && petals.length < 12 && Math.random() < 0.02) petals.push(newPetal());
  petals = petals.filter((p) => p.y < innerHeight + 40);
  for (const p of petals) {
    p.p += 0.02; p.flip += 0.03; p.rot += p.vr;
    p.y += p.vy;
    p.x += Math.sin(p.p) * p.sway;
    drawPetal(sctx, p.x, p.y, p.s, p.rot, Math.cos(p.flip), p.a);
  }

  if (lit && Math.random() < 0.25) {
    const spots = flameSpots();
    if (spots.length) {
      const f = pick(spots);
      embers.push({ x: f.x, y: f.y, vx: rand(-0.3, 0.3), vy: -rand(0.4, 1.1), r: rand(0.8, 1.8), life: 1 });
    }
  }
  sctx.globalCompositeOperation = "lighter";
  sctx.fillStyle = "#ffb347";
  embers = embers.filter((e) => e.life > 0);
  for (const e of embers) {
    e.x += e.vx + Math.sin(e.life * 12) * 0.25;
    e.y += e.vy;
    e.life -= 0.008;
    sctx.globalAlpha = e.life;
    sctx.beginPath();
    sctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    sctx.fill();
  }
  sctx.globalCompositeOperation = "source-over";
  sctx.globalAlpha = 1;
  if (!reduceMotion) requestAnimationFrame(drawSky);
}

// ---------- Foreground: gold sparks, fireworks, petal bursts ----------
const fx = $("#confetti");
const ctx = fx.getContext("2d");
let parts = [];
let running = false;
const GOLDS = ["#ecd3a5", "#f6e2bb", "#c9a35b", "#ffcf7a", "#fff4dd"];

function addParts(list) {
  if (reduceMotion) return;
  parts.push(...list);
  if (!running) { running = true; requestAnimationFrame(tick); }
}

function sparks(x, y, n) {
  addParts(Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2;
    const v = rand(1, 4);
    return { kind: "dot", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: rand(1, 2.2), c: pick(GOLDS), g: 0.05, life: 1, decay: rand(0.015, 0.03) };
  }));
}

function petalBurst(x, y, n) {
  addParts(Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2;
    const v = rand(2, 7);
    return { kind: "petal", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, s: rand(8, 15), rot: Math.random() * 6, vr: rand(-0.08, 0.08), flip: Math.random() * 6, g: 0.09, drag: 0.985, life: 1, decay: 0.006 };
  }));
}

function shell(x, y) {
  const c = pick(GOLDS.concat(["#d94f70"]));
  const n = 80;
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const v = rand(2.5, 5.5);
    list.push({ kind: "dot", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(1, 2.2), c, g: 0.05, life: 1, decay: rand(0.009, 0.016), drag: 0.975 });
  }
  addParts(list);
}

function celebrate() {
  if (reduceMotion) return;
  const pts = [[0.25, 0.3], [0.75, 0.25], [0.5, 0.18], [0.2, 0.5], [0.8, 0.45]];
  pts.forEach(([px, py], i) => setTimeout(() => shell(innerWidth * px, innerHeight * py), i * 300));
  setTimeout(() => petalBurst(innerWidth / 2, innerHeight * 0.5, 50), 400);
  for (let i = 0; i < 18; i++) petals.push(newPetal(true));
  if (navigator.vibrate) navigator.vibrate([30, 50, 30, 50, 60]);
}

function tick() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
  for (const p of parts) {
    if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    const a = Math.max(0, Math.min(1, p.life * 1.6));
    if (p.kind === "dot") {
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = p.c;
      ctx.globalAlpha = a * 0.25;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    } else {
      p.rot += p.vr;
      p.flip += 0.08;
      drawPetal(ctx, p.x, p.y, p.s, p.rot, Math.cos(p.flip), a);
    }
  }
  ctx.globalAlpha = 1;
  if (parts.length) requestAnimationFrame(tick);
  else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}

function resizeAll() {
  sizeCanvas(sky, sctx);
  sizeCanvas(fx, ctx);
  seedBackground();
}
addEventListener("resize", resizeAll);
resizeAll();
drawSky();