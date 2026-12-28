(() => {
"use strict";
const S = window.SONGS, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SHAPES = [2, 7, 8, 11, 16];

/* The app icon's note, drawn from its pixel grid */
const NOTE = ["......#####", "......######"].length && ["......#####..", "......######.", "......##.####", "......##..###", "......##..##.", "......##.....", "......##.....", "......##.....", ".....###.....", ".#######.....", "########.....", "#######......", ".#####......."];
$$(".note").forEach(n => { n.setAttribute("viewBox", "0 0 13 13"); n.innerHTML = NOTE.flatMap((r, y) => [...r].map((c, x) => c === "#" ? `<rect x="${x + .06}" y="${y + .06}" width=".88" height=".88" rx=".16" fill="${x === 1 && y === 11 ? "var(--accent)" : "currentColor"}"/>` : "")).join(""); });

/* ---------- Player: one state shared by every widget on the page ---------- */
const P = { i: 0, pos: 0, playing: !calm, sound: false, vol: 60, shuffle: false, repeat: 0, fav: new Set(["night-swim"]), open: true, level: 0 };
const audio = new Audio(); audio.preload = "none"; audio.volume = .6;
let pending = false, ctx, an, bins, last = performance.now();
const song = () => S[P.i];
const subs = []; const changed = why => subs.forEach(f => f(why));
P.pos = S[0].times[3] + .2;

function wire() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    an = ctx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .72; bins = new Uint8Array(an.frequencyBinCount);
    ctx.createMediaElementSource(audio).connect(an); an.connect(ctx.destination);
  } catch { an = null; }
}
function sync() {
  if (!P.sound) { audio.pause(); return; }
  const src = `audio/${song().id}.m4a`;
  if (audio.dataset.src !== src) { audio.dataset.src = src; audio.src = src; pending = true; }
  const seek = () => { if (Math.abs(audio.currentTime - P.pos) > .6) audio.currentTime = P.pos; pending = false; };
  audio.readyState ? seek() : audio.addEventListener("loadedmetadata", seek, { once: true });
  P.playing && P.open ? audio.play().catch(() => { P.sound = false; changed("sound"); }) : audio.pause();
}
const act = {
  sound(on = !P.sound) { wire(); ctx && ctx.resume(); P.sound = on; if (on) { P.open = true; P.playing = true; } sync(); changed("sound"); },
  play() { if (!P.open) return act.music(true); P.playing = !P.playing; sync(); changed("play"); },
  go(i, from) { P.i = (i + S.length) % S.length; P.pos = 0; P.origin = from; sync(); changed("song"); },
  next(from) { act.go(P.shuffle ? P.i + 1 + Math.floor(Math.random() * (S.length - 1)) : P.i + 1, from); },
  prev(from) { if (P.pos > 4) act.seek(0); else act.go(P.i - 1, from); },
  seek(t) { P.pos = clamp(t, 0, song().duration - .5); if (P.sound && audio.readyState && !pending) audio.currentTime = P.pos; changed("seek"); },
  vol(v) { P.vol = clamp(v, 0, 100); audio.volume = (P.vol / 100) ** 1.5; changed("vol"); },
  fav() { const k = song().id; P.fav.has(k) ? P.fav.delete(k) : P.fav.add(k); changed("fav"); },
  shuffle() { P.shuffle = !P.shuffle; changed("mode"); },
  repeat() { P.repeat = (P.repeat + 1) % 3; changed("mode"); },
  music(open) { P.open = open; P.playing = open; sync(); changed("music"); }
};
audio.addEventListener("ended", () => P.repeat === 2 ? (act.seek(0), sync()) : act.next());

/* ---------- Widget ---------- */
const I = {
  play: '<svg viewBox="0 0 30 30"><path d="M7 4.6c0-1.5 1.5-2.3 2.8-1.6l16 9.6c1.4.8 1.4 2.4 0 3.2l-16 9.7C8.500 26.200 7 25.400 7 23.900z"/></svg>',
  pause: '<svg viewBox="0 0 30 30"><rect x="6" y="3" width="6.500" height="24" rx="2"/><rect x="17.500" y="3" width="6.500" height="24" rx="2"/></svg>',
  back: '<svg viewBox="0 0 28 20"><path d="M13.500 3.200v13.600c0 1-1 1.500-1.800 1L1.300 11c-.8-.5-.8-1.500 0-2L11.700 2.200c.8-.5 1.800 0 1.800 1zM27 3.200v13.600c0 1-1 1.500-1.800 1L14.800 11c-.8-.5-.8-1.500 0-2L25.200 2.200c.8-.5 1.800 0 1.800 1z"/></svg>',
  shuffle: '<svg viewBox="0 0 20 16" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="M1 3.500h3.500l7 9H18M1 12.500h3.500l2-2.600M9.500 6l2-2.500H18M15.500 1L18 3.500 15.500 6M15.500 10l2.500 2.500-2.500 2.500"/></svg>',
  repeat: '<svg viewBox="0 0 20 16" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8V6.500a3 3 0 013-3h12M14.500 1L17 3.500 14.500 6M18 8v1.500a3 3 0 01-3 3H3M5.500 15L3 12.500 5.500 10"/><text x="7.600" y="10.600" font-size="7" font-weight="800" fill="#fff" stroke="none" class="one"></text></svg>',
  star: '<svg viewBox="0 0 20 20"><path d="M10 1.800l2.500 5.300 5.800.7-4.300 4 1.100 5.700L10 14.700l-5.100 2.800L6 11.800l-4.300-4 5.800-.7z" fill="#fff" stroke="#fff" stroke-width="1.500" stroke-linejoin="round"/></svg>',
  words: '<svg viewBox="0 0 18 18"><path class="f" d="M3 2.500h12a1.500 1.500 0 011.500 1.500v7.500A1.500 1.500 0 0115 13H8l-3.500 3v-3H3a1.500 1.500 0 01-1.500-1.500V4A1.500 1.500 0 013 2.500z"/></svg>',
  vol: '<svg viewBox="0 0 18 18"><path class="f" d="M2 6.800h2.800L8.500 3.500v11L4.800 11.200H2z"/><path d="M11.300 6.300a4 4 0 010 5.400M13.700 4a7.200 7.200 0 010 10"/></svg>',
  pin: '<svg viewBox="0 0 18 18"><path class="f" d="M6 2h6l-.7 5 2.700 3H4l2.700-3z"/><path d="M9 10v6"/></svg>'
};
const time = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const all = [];

class Widget {
  constructor(host, o = {}) {
    this.o = o; this.size = "large"; this.words = false; this.pin = false; this.hover = false; this.volOpen = false; this.line = -2;
    const e = this.el = document.createElement("div");
    e.className = "widget"; e.setAttribute("role", "group"); e.setAttribute("aria-label", "Desktune widget, demo");
    e.innerHTML = `<img class="cover" alt=""><img class="blur" alt=""><div class="scrim"></div>
      <div class="w-words"><div></div></div>
      <div class="w-panel"><div class="w-title"><div><b></b><span></span></div><button type="button" class="w-star" aria-label="Favourite">${I.star}</button></div>
      <div class="w-seek"><i></i></div><div class="w-time"><span></span><span></span></div>
      <div class="w-ctl"><button type="button" class="tog sh" aria-label="Shuffle">${I.shuffle}</button><button type="button" class="skip-b pv" aria-label="Previous song">${I.back}</button><button type="button" class="play" aria-label="Play or pause"></button><button type="button" class="skip-b nx" aria-label="Next song">${I.back.replace("<svg", '<svg style="transform:scaleX(-1)"')}</button><button type="button" class="tog rp" aria-label="Repeat">${I.repeat}</button></div></div>
      <div class="w-top"><div><button type="button" class="lb" aria-label="Lyrics">${I.words}</button><button type="button" class="vb" aria-label="Volume">${I.vol}</button><span class="w-vol" hidden><i></i></span></div><div><button type="button" class="pb" aria-label="Float above windows">${I.pin}</button></div></div>
      <div class="w-ghost"><button type="button" aria-label="Resume">${I.play}</button><span>Resume</span></div>`;
    host.append(e); all.push(this);
    const on = (q, f) => $(q, e).addEventListener("click", ev => { ev.stopPropagation(); f(); });
    on(".w-star", act.fav); on(".sh", act.shuffle); on(".rp", act.repeat); on(".play", act.play);
    on(".pv", () => act.prev(this.center())); on(".nx", () => act.next(this.center()));
    on(".lb", () => this.setWords(!this.words)); on(".vb", () => { this.volOpen = !this.volOpen; this.paint(); });
    on(".pb", () => this.setPin(!this.pin)); on(".w-ghost button", () => act.music(true));
    const slide = (q, f) => $(q, e).addEventListener("pointerdown", ev => {
      ev.stopPropagation(); const t = ev.currentTarget, r = t.getBoundingClientRect(), m = x => f(clamp((x.clientX - r.left) / r.width, 0, 1));
      t.setPointerCapture(ev.pointerId); m(ev); t.onpointermove = m; t.onpointerup = t.onpointercancel = () => t.onpointermove = null;
    });
    slide(".w-seek", k => act.seek(k * song().duration)); slide(".w-vol", k => act.vol(k * 100));
    if (!o.scripted) {
      e.addEventListener("pointerenter", ev => ev.pointerType === "mouse" && this.setHover(true));
      e.addEventListener("pointerleave", ev => ev.pointerType === "mouse" && this.setHover(false));
      e.addEventListener("pointerup", ev => ev.pointerType !== "mouse" && !this.moved && !ev.target.closest("button") && this.setHover(!this.hover));
      e.addEventListener("focusin", ev => ev.target.matches(":focus-visible") && this.setHover(true));
      e.addEventListener("focusout", ev => !e.contains(ev.relatedTarget) && !e.matches(":hover") && this.setHover(false));
      e.addEventListener("contextmenu", ev => { ev.preventDefault(); menu(this, ev.clientX, ev.clientY); });
      e.addEventListener("pointerdown", () => active = this);
      e.addEventListener("mousedown", ev => ev.preventDefault()); // a click leaves the keys to the widget
    } else { e.inert = true; }
    if (o.drag) this.dragging();
    this.load(); this.paint();
  }
  center() { const r = this.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  setHover(v) { this.hover = v; this.paint(); }
  setWords(v) { this.words = v; this.line = -2; this.paint(); this.tick(); }
  setPin(v) { this.pin = v; this.paint(); this.o.onpin && this.o.onpin(v); }
  setSize(s) { this.size = s; this.line = -2; this.paint(); this.o.onsize && this.o.onsize(s); setTimeout(() => { this.line = -2; this.tick(); }, 460); }
  load() {
    const s = song(), e = this.el, c = $(".cover", e), n = c.cloneNode();
    n.src = `art/${s.id}.webp`; n.style.opacity = 0; c.after(n);
    requestAnimationFrame(() => requestAnimationFrame(() => n.style.opacity = 1)); setTimeout(() => c.remove(), 500);
    $(".blur", e).src = `art/${s.id}-blur.webp`;
    $(".w-title b", e).textContent = s.title; $(".w-title span", e).textContent = `${s.artist} — ${s.album}`;
    const box = $(".w-words div", e); box.replaceChildren(...s.lyrics.map((l, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = l; b.onclick = () => act.seek(s.times[k]); return b; }));
    this.line = -2;
  }
  paint() {
    const e = this.el, c = e.classList; const press = (q, v) => $(q, e).setAttribute("aria-pressed", v);
    c.toggle("on", this.hover); c.toggle("words", this.words && P.open); c.toggle("ghost", !P.open); c.toggle("pin", this.pin);
    c.toggle("small", this.size === "small"); c.toggle("medium", this.size === "medium");
    $(".play", e).innerHTML = P.playing ? I.pause : I.play;
    press(".w-star", P.fav.has(song().id)); press(".sh", P.shuffle); press(".rp", P.repeat > 0); $(".one", e).textContent = P.repeat === 2 ? "1" : "";
    press(".lb", this.words); press(".vb", this.volOpen); press(".pb", this.pin);
    $(".w-vol", e).hidden = !this.volOpen; $(".w-vol i", e).style.setProperty("--v", P.vol + "%");
  }
  tick() {
    const s = song(), e = this.el;
    if (this.hover) {
      $(".w-seek i", e).style.setProperty("--p", P.pos / s.duration * 100 + "%");
      const t = $(".w-time", e).children, a = time(P.pos); if (t[0].textContent !== a) { t[0].textContent = a; t[1].textContent = "−" + time(s.duration - P.pos); }
    }
    if (this.words) {
      const k = lineAt(); if (k === this.line) return; this.line = k;
      const box = $(".w-words div", e), b = [...box.children]; b.forEach((x, j) => x.classList.toggle("now", j === k));
      const y = b[Math.max(0, k)].offsetTop; box.style.transform = `translateY(${e.clientHeight * .3 - y}px)`;
    }
  }
  dragging() {
    const e = this.el, box = this.o.drag, G = 180; e.classList.add("movable");
    e.addEventListener("pointerdown", ev => {
      if (ev.button || ev.target.closest(".w-panel button,.w-top,.w-ghost button,.w-seek,.w-vol")) return;
      this.moved = false; const x0 = ev.clientX, y0 = ev.clientY, l = e.offsetLeft, t = e.offsetTop;
      const move = m => {
        const dx = m.clientX - x0, dy = m.clientY - y0; if (!this.moved && Math.hypot(dx, dy) < 5) return;
        if (!this.moved) { this.moved = true; e.style.marginLeft = 0; e.classList.remove("snap"); e.classList.add("drag"); box.classList.add("dragging"); e.setPointerCapture(ev.pointerId); }
        e.style.left = l + dx + "px"; e.style.top = t + dy + "px";
      };
      const up = () => {
        removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
        box.classList.remove("dragging"); e.classList.remove("drag"); if (!this.moved) return;
        e.classList.add("snap"); this.settle(); this.o.ondrop && this.o.ondrop();
      };
      addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    });
    this.settle = () => {
      const [ox, oy] = this.o.origin, r = box.getBoundingClientRect(), h = e.offsetParent.getBoundingClientRect();
      const W = this.size === "small" ? 180 : 360, H = this.size === "large" ? 360 : 180;
      const bx = r.left - h.left + ox, by = r.top - h.top + oy;
      const cx = clamp(Math.round((e.offsetLeft - bx) / G), 0, Math.max(0, Math.floor((r.width - ox - W) / G))), cy = clamp(Math.round((e.offsetTop - by) / G), 0, Math.max(0, Math.floor((r.height - oy - H) / G)));
      e.style.left = bx + cx * G + "px"; e.style.top = by + cy * G + "px";
    };
  }
}
const lineAt = () => { const t = song().times; let k = -1; while (k + 1 < t.length && t[k + 1] <= P.pos + .35) k++; return k; };

/* ---------- Right-click menu, same items as the app ---------- */
let ctxEl, active;
function closeMenu() { ctxEl && ctxEl.remove(); ctxEl = null; }
function menu(w, x, y) {
  closeMenu(); const m = ctxEl = document.createElement("div"); m.className = "ctx"; m.setAttribute("role", "menu");
  const add = (label, f, check) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.setAttribute("role", check === undefined ? "menuitem" : "menuitemcheckbox"); if (check !== undefined) b.setAttribute("aria-checked", check); b.onclick = () => { closeMenu(); f(); }; m.append(b); };
  const hr = () => m.append(document.createElement("hr"));
  add(P.playing ? "Pause" : "Play", act.play); add("Next Track", () => act.next(w.center())); add("Previous Track", () => act.prev(w.center())); hr();
  add(w.words ? "Hide Lyrics" : "Show Lyrics", () => w.setWords(!w.words)); hr();
  for (const s of ["small", "medium", "large"]) add(s[0].toUpperCase() + s.slice(1), () => w.setSize(s), w.size === s); hr();
  add(w.pin ? "Stick to Desktop" : "Float Above Windows", () => w.setPin(!w.pin));
  document.body.append(m);
  m.style.left = Math.min(x, innerWidth - m.offsetWidth - 8) + "px"; m.style.top = Math.min(y, innerHeight - m.offsetHeight - 8) + "px";
  m.firstChild.focus({ preventScroll: true });
  m.onkeydown = e => { const b = $$("button", m), i = b.indexOf(document.activeElement); if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); b[(i + (e.key === "ArrowDown" ? 1 : b.length - 1)) % b.length].focus(); } };
}
addEventListener("pointerdown", e => ctxEl && !ctxEl.contains(e.target) && closeMenu(), true);
addEventListener("scroll", closeMenu, { passive: true });

/* ---------- Wallpaper: the cover as a grid of pixels, like the icon ---------- */
const tiles = {};
S.forEach(s => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, 64, 64); tiles[s.id] = g.getImageData(0, 0, 64, 64).data; walls.forEach(w => w.dirty = true); }; im.src = `art/${s.id}-blur.webp`; const full = new Image(); full.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(full, 0, 0, 64, 64); tiles[s.id] = g.getImageData(0, 0, 64, 64).data; walls.forEach(w => w.dirty = true); }; full.src = `art/${s.id}.webp`; });
class Wall {
  constructor(cv, dissolve) { this.cv = cv; this.g = cv.getContext("2d"); this.dissolve = dissolve; this.cur = this.old = song().id; this.t0 = -1e9; this.o = [0, 0]; this.dirty = true; this.seen = true;
    new ResizeObserver(() => this.fit()).observe(cv); new IntersectionObserver(e => this.seen = e[0].isIntersecting).observe(cv); this.fit(); }
  fit() { const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.g.setTransform(d, 0, 0, d, 0, 0); this.c = r.width < 700 ? 18 : 24; this.dirty = true; }
  change(from) { const r = this.cv.getBoundingClientRect(); this.old = this.cur; this.cur = song().id; this.o = from ? [from[0] - r.left, from[1] - r.top] : [this.w * .72, this.h * .5]; this.t0 = performance.now(); }
  draw(now) {
    if (!this.seen || !this.w) return; const el = now - this.t0, moving = el < 1900;
    if (!moving && !this.dirty && (calm || !P.playing)) return; this.dirty = false;
    const { g, c, w, h } = this, A = tiles[this.old], B = tiles[this.cur]; g.clearRect(0, 0, w, h); if (!A || !B) { this.dirty = true; return; }
    const nx = Math.ceil(w / c), ny = Math.ceil(h / c), M = Math.max(w, h * 1.0), offY = (M - h) / 2, narrow = w < 900;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const px = (x + .5) * c, py = (y + .5) * c, rnd = ((x * 73856093 ^ y * 19349663) >>> 0) % 1000 / 1000;
      let s = 1;
      if (this.dissolve) { const k = narrow ? (py / h - .56) / .16 : (px / w - .40) / .26; s = clamp(k * 1.25 - rnd * .45, 0, 1); if (s < .06) continue; }
      let D = B, f = 1;
      if (moving && !calm) { const q = (el - Math.hypot(px - this.o[0], py - this.o[1]) * .75) / 380; if (q < 0) D = A; else if (q < 1) { D = q < .5 ? A : B; f = Math.abs(1 - 2 * q); } }
      const beat = calm ? 0 : P.bands[(x + y * 3) % 16] * (.35 + .65 * rnd), z = c * .9 * s * f * (1 - .34 * beat); if (z < 1) continue;
      const ix = (Math.min(63, (py + offY) / M * 64 | 0) * 64 + Math.min(63, px / M * 64 | 0)) * 4;
      g.fillStyle = `rgb(${D[ix]},${D[ix + 1]},${D[ix + 2]})`; g.beginPath(); g.roundRect(px - z / 2, py - z / 2, z, z, z * .17); g.fill();
    }
  }
}
P.bands = new Float32Array(16);
const walls = [];
walls.push(new Wall($(".hero .mosaic"), true), new Wall($(".screen .mosaic"), false));

/* ---------- Page wiring ---------- */
const heroW = new Widget($("#hero-stage"), { drag: $("#hero-stage"), origin: [0, 10] });
heroW.settle = () => { const e = heroW.el, h = $(".hero").getBoundingClientRect(), st = $("#hero-stage").getBoundingClientRect(), W = e.offsetWidth, H = e.offsetHeight; const bx = st.left + (st.width - 360) / 2, by = st.top + 10;
  let x = st.left + e.offsetLeft, y = st.top + e.offsetTop; x = bx + Math.round((x - bx) / 180) * 180; y = by + Math.round((y - by) / 180) * 180;
  while (x < h.left + 8) x += 180; while (x + W > h.right - 8) x -= 180; while (y < h.top + 44) y += 180; while (y + H > h.bottom - 8) y -= 180;
  e.style.left = x - st.left + "px"; e.style.top = y - st.top + "px"; };
active = heroW;

const restBox = $("#rest-demo"), restW = new Widget(restBox, { scripted: true }), cur = $(".cursor", restBox);
let inside = false;
const wave = () => { if (document.hidden) return; inside = !inside; cur.classList.toggle("in", inside); setTimeout(() => restW.setHover(inside), inside ? 430 : 260); };
if (calm) { cur.classList.add("in"); restW.setHover(true); } else setInterval(wave, 3000);

const says = $(".says"), screen = $("#screen");
const tell = t => says.textContent = t;
const deskW = new Widget(screen, {
  drag: screen, origin: [20, 40],
  ondrop: () => tell("Drag it and it settles into the same grid as Apple's own widgets."),
  onsize: s => { press("size", s); deskW.el.classList.add("snap"); setTimeout(deskW.settle, 460); tell({ small: "Small: the cover and three buttons.", medium: "Medium: room for the title and every control.", large: "Large: the album the way it was printed." }[s]); },
  onpin: v => { press("pin", v ? "1" : "0"); tell(v ? "Pinned. It stays above every window, on every Space." : "It sits above the wallpaper and under your windows, like any widget."); }
});
deskW.el.style.left = "200px"; deskW.el.style.top = "40px";
const press = (k, v) => $$(`[data-${k}]`).forEach(b => b.setAttribute("aria-pressed", b.dataset[k] === String(v)));
$$("[data-size]").forEach(b => b.onclick = () => deskW.setSize(b.dataset.size));
$$("[data-pin]").forEach(b => b.onclick = () => deskW.setPin(b.dataset.pin === "1"));
$$("[data-music]").forEach(b => b.onclick = () => { act.music(b.dataset.music === "1"); if (!P.open) { deskW.setHover(true); setTimeout(() => deskW.setHover(deskW.el.matches(":hover")), 2600); } });
$(".slots").style.backgroundPosition = "-70px -50px";
const place = () => { if (screen.clientWidth < 600) { deskW.el.style.left = "20px"; if (deskW.size === "large") { deskW.size = "small"; deskW.paint(); press("size", "small"); } } deskW.settle(); }; place(); addEventListener("resize", () => { place(); if (heroW.moved) { heroW.el.style.cssText = ""; heroW.moved = false; } });

const ol = $(".bigwords ol"); let bigLine = -2;
function bigLoad() { ol.replaceChildren(...song().lyrics.map((l, k) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = l; b.onclick = () => act.seek(song().times[k]); li.append(b); return li; })); bigLine = -2; }
function bigTick() { const k = lineAt(); if (k === bigLine) return; bigLine = k; const li = [...ol.children]; li.forEach((x, j) => x.firstChild.classList.toggle("now", j === k)); ol.style.transform = `translateY(${ol.parentNode.clientHeight * .36 - li[Math.max(0, k)].offsetTop}px)`; }
addEventListener("resize", () => bigLine = -2);

function theme() { const s = song(), r = document.documentElement.style; for (const k of ["field", "ink", "accent", "deep"]) r.setProperty("--" + k, s[k]); r.setProperty("--shape", SHAPES[P.i]); $("meta[name=theme-color]").content = s.field; }
subs.push(why => {
  if (why === "song") { theme(); all.forEach(w => w.load()); walls.forEach(w => w.change(P.origin)); bigLoad(); }
  if (why === "music") { press("music", P.open ? "1" : "0"); tell(P.open ? "Music is back, and so is your song." : "Music is closed. The cover stays, and one click resumes it."); }
  all.forEach(w => w.paint()); walls.forEach(w => w.dirty = true);
  $(".sound").setAttribute("aria-pressed", P.sound && P.playing); $(".sound-label").textContent = P.sound ? "Sound on" : "Sound off"; $("[data-sound]").textContent = P.sound ? "Mute the demo" : "Hear the demo";
});
$(".sound").onclick = $("[data-sound]").onclick = () => act.sound();
$("[data-menu]").onclick = e => { const r = e.target.getBoundingClientRect(); setTimeout(() => menu(heroW, r.left, r.top - 260)); };

const KEYS = { " ": act.play, ArrowLeft: () => act.prev(), ArrowRight: () => act.next(), ArrowUp: () => act.vol(P.vol + 6), ArrowDown: () => act.vol(P.vol - 6), l: () => active.setWords(!active.words), f: act.fav };
$$("[data-key]").forEach(b => b.onclick = () => KEYS[b.dataset.key]());
const keysOn = () => { const r = $("#keys").getBoundingClientRect(); return (r.top < innerHeight * .6 && r.bottom > innerHeight * .4) || all.some(w => w.el.matches(":hover")); };
addEventListener("keydown", e => {
  if (e.key === "Escape") { if (ctxEl) closeMenu(); else active.setWords(false); return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (!KEYS[k] || e.metaKey || e.ctrlKey || e.altKey || ctxEl) return;
  if (k !== "l" && k !== "f" && !keysOn()) return; if (k === " " && e.target.closest("button,a,summary") && !all.some(w => w.el.matches(":hover"))) return; if (e.target.closest("[role=tablist]")) return;
  e.preventDefault(); KEYS[k](); const b = $$("[data-key]").find(x => x.dataset.key === k); b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 140);
});

const tabs = $$("[role=tab]"), pick = t => { tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; }); };
tabs.forEach((t, i) => { t.onclick = () => pick(t); t.onkeydown = e => { if (/Arrow(Left|Right)/.test(e.key)) { const n = tabs[1 - i]; pick(n); n.focus(); } }; });
$(".copy").onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText($(".cmd code").textContent); b.textContent = "Copied"; } catch { getSelection().selectAllChildren($(".cmd code")); b.textContent = "Press ⌘C"; } setTimeout(() => b.textContent = "Copy", 1800); };
const clock = () => $(".clock").textContent = new Date().toLocaleString("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit" }).replace(",", ""); clock(); setInterval(clock, 15000);

let odd = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.5, (now - last) / 1000); last = now;
  if (P.playing && P.open) {
    if (P.sound && !audio.paused && !pending && !audio.seeking) P.pos = audio.currentTime; else if (!P.sound) { P.pos += dt; if (P.pos >= song().duration - .3) P.repeat === 2 ? P.pos = 0 : act.next(); }
  }
  if (odd ^= 1) return;
  if (P.sound && an && P.playing) { an.getByteFrequencyData(bins); for (let i = 0; i < 16; i++) { const v = bins[1 + Math.floor(i ** 1.45)] / 255; P.bands[i] = Math.max(0, v - .25) * 1.5; } }
  else { const b = P.pos * song().bpm / 60 % 1, k = P.playing ? Math.exp(-b * 4) * .5 : 0; for (let i = 0; i < 16; i++) P.bands[i] = i % 4 === Math.floor(P.pos * song().bpm / 60) % 4 ? k : k * .25; }
  walls.forEach(w => w.draw(now)); all.forEach(w => w.tick()); bigTick();
}
theme(); bigLoad(); requestAnimationFrame(frame);
window.__demo = { P, act, heroW, deskW };
})();
