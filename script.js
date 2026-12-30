{
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  /* Escaped text, with [words](https://...) turned into links */
  const linked = (s) => esc(s).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const { interests, skills, projects, photos, music } = CONTENT;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Text, from content.js ---------- */
  const side = (i) => (i % 2 ? "left" : "right");

  $("interests").innerHTML = interests.map((t, i) => `
    <article class="bough ${side(i)}">
      <h3>${esc(t.name)}</h3>
      <p>${esc(t.text)}</p>
    </article>`).join("");
  $("cards").innerHTML = projects.map((p, i) => `
    <article class="bough ${side(i)}">
      <h3>${esc(p.name)}${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ""}</h3>
      <p>${linked(p.about)}</p>
      ${p.stack ? `<p class="meta">${esc(p.stack)}</p>` : ""}
      ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">View ${esc(p.name)}</a>` : ""}
    </article>`).join("");
  $("skill-list").innerHTML = skills.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");

  /* ---------- Repeatable randomness, so the tree is the same on every visit ---------- */
  const random = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const noise = (x) => {
    const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f);
    return hash(i) * (1 - k) + hash(i + 1) * k;
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Slideshow ---------- */
  const landscape = (n) => {
    const r = random(n * 97 + 5), sun = 90 + r() * 420;
    const ridge = (base, tall, tone) => {
      let d = `M0 400V${base}`;
      for (let x = 0; x <= 600; x += 12) d += `L${x} ${(base - tall * noise(x / 95 + n * 31 + tone * 9) - 14 * noise(x / 17 + n)).toFixed(1)}`;
      return `<path d="${d}V400Z" fill="url(#w${n}${tone})"/>`;
    };
    const fade = (t, o) => `<linearGradient id="w${n}${t}" x2="0" y2="1"><stop stop-color="#1c1915" stop-opacity="${o}"/><stop offset=".8" stop-color="#1c1915" stop-opacity="0"/></linearGradient>`;
    return `<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ink landscape standing in for a photo"><defs>${fade(1, .22)}${fade(2, .42)}${fade(3, .85)}</defs><rect width="600" height="400" fill="#e4d8bc"/><circle cx="${sun}" cy="${80 + r() * 50}" r="34" fill="#a5301d" opacity=".8"/>${ridge(230, 130, 1)}${ridge(300, 110, 2)}${ridge(380, 80, 3)}</svg>`;
  };
  const track = $("track");
  let slide = -1;
  /* A disabled button swallows key presses, so hand its focus on before switching it off */
  const allow = (button, ok, next) => { if (!ok && document.activeElement === button) next.focus({ preventScroll: true }); button.disabled = !ok; };
  track.innerHTML = photos.map((p, i) => `<li>${p.src ? `<img src="${esc(p.web || p.src)}" alt="${esc(p.alt || p.caption || "")}" loading="lazy">` : landscape(i + 1)}</li>`).join("");
  const label = () => {
    const n = clamp(Math.round(track.scrollLeft / (track.clientWidth || 1)), 0, photos.length - 1);
    if (n === slide) return;
    slide = n;
    $("caption").textContent = photos[n].caption || "";
    $("count").textContent = `${n + 1} of ${photos.length}`;
    allow($("prev"), n > 0, track);
    allow($("next"), n < photos.length - 1, track);
    $("full").hidden = !photos[n].src;
  };
  const move = (by) => track.scrollTo({ left: clamp(slide + by, 0, photos.length - 1) * track.clientWidth, behavior: still.matches ? "auto" : "smooth" });
  if (photos.length) {
    track.addEventListener("scroll", label, { passive: true });
    $("prev").onclick = () => move(-1);
    $("next").onclick = () => move(1);
    $("show").onkeydown = (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (by) { e.preventDefault(); move(by); }
    };
    label();
  } else $("photography").hidden = true;

  /* ---------- Full-size viewer: shows the slideshow copy at once, then swaps in the original ---------- */
  const viewer = $("viewer"), stage = $("stage"), big = $("big");
  let seen = 0, press = null;
  const zoom = (x = stage.clientWidth / 2, y = stage.clientHeight / 2) => {
    const on = !stage.classList.contains("in"), r = big.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const u = clamp((x - r.left) / r.width, 0, 1), v = clamp((y - r.top) / r.height, 0, 1);
    stage.classList.toggle("in", on);
    big.style.width = on ? `${Math.max(r.width * 2, big.naturalWidth / devicePixelRatio)}px` : "";    // one photo pixel per screen pixel, or at least double
    $("zoom").textContent = on ? "Zoom out" : "Zoom in";
    $("zoom").setAttribute("aria-pressed", on);
    if (on) stage.scrollTo({ left: u * big.offsetWidth - (x - s.left), top: v * big.offsetHeight - (y - s.top), behavior: "instant" });
  };
  const view = (n) => {
    const p = photos[n];
    if (!p?.src) return;
    if (stage.classList.contains("in")) zoom();
    seen = n;
    big.src = p.web || p.src;
    big.alt = p.alt || p.caption || "";
    $("v-caption").textContent = p.caption || "";
    const count = `${n + 1} of ${photos.length}`, done = () => { if (seen === n) $("v-count").textContent = count; };
    allow($("v-prev"), !!photos[n - 1]?.src, stage);
    allow($("v-next"), !!photos[n + 1]?.src, stage);
    if (p.web) {
      $("v-count").textContent = `${count}, loading full size`;
      const full = new Image();
      full.src = p.src;
      full.decode().then(() => { if (seen === n) big.src = full.src; }).catch(() => {}).then(done);
    } else done();
    track.scrollTo({ left: n * track.clientWidth, behavior: "instant" });      // the slideshow follows along
  };
  const open = () => { if (photos[slide]?.src) { viewer.showModal(); view(slide); } };
  $("full").onclick = open;
  track.onclick = (e) => { if (e.target.tagName === "IMG") open(); };
  $("v-prev").onclick = () => view(seen - 1);
  $("v-next").onclick = () => view(seen + 1);
  $("zoom").onclick = () => zoom();
  $("close").onclick = () => viewer.close();
  viewer.onclose = () => { if (stage.classList.contains("in")) zoom(); $("full").focus({ preventScroll: true }); };
  viewer.onkeydown = (e) => {
    const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] || [];
    if (x === undefined) return;
    e.preventDefault();
    if (stage.classList.contains("in")) stage.scrollBy(x * 120, y * 120);
    else if (x) view(seen + x);
  };
  /* Click or tap to zoom, drag to look around, swipe to change photo */
  stage.onpointerdown = (e) => { press = e.button ? null : { x: e.clientX, y: e.clientY, left: stage.scrollLeft, top: stage.scrollTop }; };
  stage.onpointermove = (e) => {
    if (!press || e.pointerType !== "mouse" || !e.buttons) return;
    stage.scrollTo({ left: press.left - e.clientX + press.x, top: press.top - e.clientY + press.y, behavior: "instant" });
  };
  stage.onpointercancel = () => { press = null; };                              // the browser took over to scroll
  stage.onpointerup = (e) => {
    if (!press) return;
    const dx = e.clientX - press.x, far = Math.hypot(dx, e.clientY - press.y) > 6;
    press = null;
    if (!far) { if (e.target === big) zoom(e.clientX, e.clientY); else viewer.close(); }
    else if (!stage.classList.contains("in") && Math.abs(dx) > 50) view(seen - Math.sign(dx));
  };
  viewer.addEventListener("wheel", (e) => { if (!stage.classList.contains("in")) e.preventDefault(); }, { passive: false });

  /* ---------- Sheets: canvases laid over the paper that scroll with the page ---------- */
  const paper = $("paper"), TILE = 1000, INK = "#1c1915", WASH = "#a0967f";
  let W = 0, H = 0, fine = 1;                  // fine: canvas pixels per CSS pixel
  const canvas = (x, y, w, h, z) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * fine); c.height = Math.ceil(h * fine);
    c.style.cssText = `left:${x}px;top:${y}px;width:${c.width / fine}px;height:${c.height / fine}px;z-index:${z}`;
    $("ink").append(c);
    const ctx = c.getContext("2d");
    ctx.setTransform(fine, 0, 0, fine, -x * fine, -y * fine);
    return ctx;
  };
  /* One sheet for a branch, made when it first grows */
  const sheet = (box, z = 1) => {
    let ctx;
    return {
      on: (y0, y1, paint) => paint(ctx ??= canvas(box.x, box.y, box.w, box.h, z)),
      clear: () => ctx?.clearRect(box.x, box.y, box.w + 1, box.h + 1),
    };
  };
  /* The trunk runs the whole page, so its sheet is cut into tiles */
  const tiled = () => {
    const tiles = [];
    return (y0, y1, paint) => {
      const last = Math.min(Math.ceil(H / TILE) - 1, Math.floor(y1 / TILE));
      for (let n = clamp(Math.floor(y0 / TILE), 0, last); n <= last; n++) paint(tiles[n] ??= canvas(0, n * TILE, W, Math.min(TILE, H - n * TILE), 0));
    };
  };

  /* ---------- Brushwork. Every stroke is { n, step(i), rewind(i) } and paints the same way each time ---------- */
  const STEP = 3, RUN = 3;
  const curve = (p) => {                       // smooth path through points, evenly spaced
    const out = [{ ...p[0] }];
    let carry = 0, px = p[0].x, py = p[0].y;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      const cuts = Math.max(8, Math.ceil(Math.hypot(c.x - b.x, c.y - b.y)));
      for (let k = 1; k <= cuts; k++) {
        const t = k / cuts, u = t * t, v = u * t;
        const at = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v);
        const x = at("x"), y = at("y");
        carry += Math.hypot(x - px, y - py);
        px = x; py = y;
        if (carry >= STEP) { out.push({ x, y }); carry = 0; }
      }
    }
    return out;
  };

  /* A limb: pale wash body, then bristles that run dark, dry out and catch again */
  const limb = (on, points, width, seed, { bark, dense } = {}) => {
    const p = curve(points), n = p.length, last = n - 1;
    p.forEach((q, i) => {
      const a = p[Math.max(0, i - 2)], b = p[Math.min(last, i + 2)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      q.nx = -(b.y - a.y) / l; q.ny = (b.x - a.x) / l;
      q.w = width(i / last, q) * (0.7 + 0.42 * noise(i / 15 + seed) + 0.18 * noise(i / 3.5 + seed));
    });
    const r = random(seed * 13 + 7), thick = p[n >> 1].w, tip = clamp(thick * 1.3, 4, 30);
    /* Lanes of wash go first and bristles follow, both furthest ahead in the middle,
       so an unfinished limb ends in a brush point rather than a cut */
    const lanes = [...Array(7)].map((_, j) => ({ u: (j - 3) / 3.5, i: 0, lead: Math.round(RUN + 4 + tip * (1 - Math.abs(j - 3) / 3.5) + r() * 3) }));
    const count = clamp(Math.round((dense || thick) * 2.2), 6, 54);
    const hairs = [...Array(count)].map((_, h) => {
      const u = (h / (count - 1)) * 2 - 1;
      return { h, u: u * (1.03 + 0.05 * hash(h + seed)), i: 0, lead: Math.round(tip * (1 - Math.abs(u)) * (0.6 + r() * 0.4)) };
    });
    const scales = p.map((_, i) => (bark && r() < 0.42 && i < n - 16 ? [r() * 1.3 - 0.65, 0.3 + r() * 0.35, r()] : 0));
    const ahead = Math.max(...lanes.map((l) => l.lead)), max = Math.max(...p.map((q) => q.w));
    const lay = (c, l) => {
      const a = p[l.i], b = p[++l.i], bx = (b.x - a.x) * 0.4, by = (b.y - a.y) * 0.4, e = 0.16, f = l.u - e, g = l.u + e;
      c.beginPath();
      c.moveTo(a.x + a.nx * a.w * f - bx, a.y + a.ny * a.w * f - by); c.lineTo(b.x + b.nx * b.w * f, b.y + b.ny * b.w * f);
      c.lineTo(b.x + b.nx * b.w * g, b.y + b.ny * b.w * g); c.lineTo(a.x + a.nx * a.w * g - bx, a.y + a.ny * a.w * g - by);
      c.fill();
    };
    const drag = (c, { h, u, i }, to) => {
      const b = p[to], k = noise(to / 16 + h * 53.7 + seed * 3), wet = noise(to / 45 + h * 0.16 + seed * 7);
      const ink = k * 0.75 + wet * 0.75 + (b.nx * u * 0.42 + b.ny * u * 0.5) + Math.abs(u) ** 8 * 0.45 - 0.56;
      if (ink < 0.05) return;
      c.globalAlpha = Math.min(0.95, ink * 1.15); c.lineWidth = (b.w * 2 / count) * (0.6 + k * 0.9) + 0.25;
      c.beginPath(); c.moveTo(p[i].x + p[i].nx * u * p[i].w, p[i].y + p[i].ny * u * p[i].w);
      while (i++ < to) c.lineTo(p[i].x + p[i].nx * u * p[i].w, p[i].y + p[i].ny * u * p[i].w);
      c.stroke();
    };
    const step = (i) => {
      const far = p[Math.min(last, i + ahead)], near = p[Math.max(0, i - RUN - 1)], b = p[i], m = max + 8;
      const wash = lanes.map((l) => l.i), hair = hairs.map((q) => q.i);
      on(Math.min(near.y, far.y) - m, Math.max(near.y, far.y) + m, (c) => {
        c.globalAlpha = 1; c.fillStyle = WASH; c.strokeStyle = INK;
        lanes.forEach((l, j) => { for (l.i = wash[j]; l.i < Math.min(last, i + l.lead);) lay(c, l); });
        hairs.forEach((q, j) => {
          for (q.i = hair[j]; ;) {
            const to = Math.min(last, q.i + RUN);
            if (q.i >= last || to > i + q.lead) break;
            drag(c, q, to); q.i = to;
          }
        });
        if (scales[i]) {                       // pine bark: little cupped scales, set along the limb
          const [u, s, k] = scales[i], z = b.w * s, x = b.x + b.nx * u * b.w, y = b.y + b.ny * u * b.w, tx = b.ny, ty = -b.nx;
          const spot = (across, along) => [x + b.nx * across * z + tx * along * z, y + b.ny * across * z + ty * along * z];
          c.globalAlpha = 0.5 + k * 0.45; c.lineWidth = 0.8 + k * b.w * 0.09; c.beginPath();
          c.moveTo(...spot(-0.8, -0.9)); c.quadraticCurveTo(...spot(-0.6, 0.8), ...spot(0.7, 0.3 + k * 0.4)); c.stroke();
        }
      });
    };
    const rewind = (i) => { for (const l of lanes) l.i = i; for (const q of hairs) q.i = i; };   // i: a multiple of RUN
    return { p, n, step, rewind, ahead, max };
  };

  /* A pad of pine needles: many small fans in a flat-bottomed cloud */
  const pad = (on, x, y, wide, tall, size, seed) => {
    const r = random(seed), n = Math.round((wide / size) * 3.6);
    const fans = [...Array(n)].map(() => { const u = r() * 2 - 1; return { x: x + u * wide / 2, y: y - r() * tall * (1 - u * u), u }; }).sort((a, b) => a.y - b.y);
    for (const f of fans) {
      f.s = size * (0.75 + r() * 0.5); f.tone = 0.5 + r() * 0.42;
      f.pins = [...Array(19)].map((_, k) => {
        const a = -Math.PI / 2 + f.u * 0.45 + (k / 18 - 0.5) * 2.9 + (r() - 0.5) * 0.2, l = f.s * (0.65 + r() * 0.45);
        return [Math.cos(a) * l, Math.sin(a) * l, r() < 0.55];
      });
    }
    const step = (i) => {
      const { x, y, s, tone, pins } = fans[i];
      on(y - s - 4, y + s, (c) => {
        c.fillStyle = c.strokeStyle = INK;
        c.globalAlpha = 0.07; c.beginPath(); c.ellipse(x, y - s * 0.3, s * 0.95, s * 0.6, 0, 0, 7); c.fill();
        for (const dark of [false, true]) {
          c.globalAlpha = dark ? tone : tone * 0.45; c.lineWidth = dark ? size / 15 : size / 11;
          c.beginPath();
          for (const [dx, dy, d] of pins) if (d === dark) { c.moveTo(x + dx * 0.08, y + dy * 0.08); c.quadraticCurveTo(x + dx * 0.6, y + dy * 0.5, x + dx, y + dy); }
          c.stroke();
        }
      });
    };
    return { n, step, rewind() {} };
  };

  /* A growth is a timeline of strokes on its own sheet. Forward adds the next strokes;
     backward wipes the sheet and lays down everything up to the earlier moment */
  const growth = (at, y, box) => {
    const { on, clear } = sheet(box), beats = [], strokes = [];
    let done = 0;
    const g = {
      at, y, box, on, t: 0, end: 0,
      add(stroke, start, rate) {               // returns when the stroke finishes
        strokes.push(stroke);
        for (let i = 0; i < stroke.n; i++) beats.push({ t: start + i / rate, stroke, i });
        return start + stroke.n / rate;
      },
      ready() { beats.sort((a, b) => a.t - b.t); g.end = beats[beats.length - 1].t + 1; return g; },
      go(t) {
        if (done && beats[done - 1].t >= t) { clear(); strokes.forEach((s) => s.rewind(0)); done = 0; }
        for (; done < beats.length && beats[done].t < t; done++) beats[done].stroke.step(beats[done].i);
        g.t = t;
      },
    };
    return g;
  };

  /* A bough: gnarled limb, twigs rising from it, a pad of needles on each twig */
  const bough = (at, x0, y0, x1, y1, thick, size, seed) => {
    const r = random(seed), way = Math.sign(x1 - x0), long = Math.abs(x1 - x0), pts = [{ x: x0, y: y0 }], edge = size * 2 + thick * 2;
    const up = Math.min(y0, y1) - size * 7 - thick, g = growth(at, y0, { x: Math.floor(Math.min(x0, x1) - edge), y: Math.floor(up), w: Math.ceil(long + edge * 2), h: Math.ceil(Math.max(y0, y1) + size * 3 + thick * 2 - up) });
    for (let i = 1; i < 6; i++) pts.push({ x: x0 + (x1 - x0) * (i / 6 + (r() - 0.5) * 0.06), y: y0 + (y1 - y0) * Math.min(1, i / 3.2) + (i % 2 ? 1 : -1) * size * (0.2 + r() * 0.45) });
    pts.push({ x: x1, y: y1 - size * 0.4 });
    const main = limb(g.on, pts, (t) => (thick * (1 - t) ** 0.8 + 1.3 + thick * 0.45 * Math.max(0, 1 - t * 9)) * Math.min(1, 0.25 + t * long / (thick * 2.4)), seed);
    const wide = clamp(long * 0.3, size * 4, size * 9), grown = g.add(main, 0, 3);
    [0.3, 0.55, 0.8].forEach((t, i) => {
      const k = Math.floor(main.n * (t + (r() - 0.5) * 0.08)), q = main.p[k];
      const tx = q.x + way * size * (0.6 + r()), ty = q.y - size * (i === 1 ? 2.5 : 1.3 + r() * 0.5);
      const twig = limb(g.on, [q, { x: q.x + way * size * 0.15, y: (q.y + ty) / 2 }, { x: tx, y: ty }, { x: tx + way * size * 0.5, y: ty - size * 0.6 }], (k) => (1 - k) * thick * 0.32 + 1, seed + i + 1);
      g.add(pad(g.on, tx, ty + size * 0.5, wide * (0.85 + r() * 0.35), size * 1.4, size, seed + 20 + i), g.add(twig, k / 3, 1.5), 0.6);
    });
    g.add(pad(g.on, x1 - way * wide * 0.3, y1 - size * 0.4, wide * 0.75, size * 1.1, size, seed + 30), grown, 0.6);
    return g.ready();
  };

  /* Roots: ridges that start inside the trunk, run down with its grain, then spread over the ground */
  const roots = (at, trunk, ground, small) => {
    const p = trunk.p, reach = Math.min(W * 0.45, 500), rise = small ? 90 : 170, deep = small ? 42 : 66, base = small ? 11 : 27;
    const g = growth(at, p[at].y, { x: Math.floor(W / 2 - reach * 1.2), y: Math.floor(ground - rise - 40), w: Math.ceil(reach * 2.4), h: rise + deep + 100 });
    const r = random(63), on = (up) => p[Math.min(trunk.n - 1, at + Math.round((rise - up) / STEP))];
    /* k: how far out each root ends. The outer ones sit furthest back, so they go down first.
       Each starts as a point at its own height, so no seam shows across the trunk */
    [-1, 0.96, -0.6, 0.64, -0.2, 0.25].forEach((k, i) => {
      const s = Math.abs(k), x = W / 2, end = ground + deep * (1 - s * 0.62), a = on(rise * (0.62 + r() * 0.36)), b = on(rise * 0.4);
      const bend = (v) => (r() - 0.5) * deep * v, edge = 0.62 + s * 0.2;
      const root = limb(g.on, [
        { x: a.x - a.nx * k * a.w * 0.7, y: a.y - a.ny * k * a.w * 0.7 },
        { x: b.x - b.nx * Math.sign(k) * b.w * edge * (0.3 + s * 0.7), y: b.y - b.ny * Math.sign(k) * b.w * edge * (0.3 + s * 0.7) },
        { x: x + k * base * 1.7, y: ground - rise * 0.13 * s },
        { x: x + k * (base * 1.7 + reach * 0.17), y: ground + (end - ground) * 0.5 + bend(0.12) },
        { x: x + k * reach * 0.52, y: ground + (end - ground) * 0.62 + bend(0.4) },
        { x: x + k * reach * 0.76, y: ground + (end - ground) * 0.95 + bend(0.4) },
        { x: x + k * reach, y: end },
      ], (t) => base * (0.78 - s * 0.12) * Math.min(1, t * 4.2) * (1 - t) ** 0.85 + 0.5, 900 + i * 3, { dense: base * 0.6 });
      g.add(root, i * 3, 3);
      const fork = (t, way, l, dip) => {    // leaves along the root's own direction, then bends away
        const m = Math.floor(root.n * t), q = root.p[m], z = root.p[Math.min(root.n - 1, m + Math.round(l * 0.09))];
        g.add(limb(g.on, [q, { x: z.x, y: z.y + dip * 0.12 }, { x: q.x + way * l * 0.6, y: z.y + dip * 0.7 }, { x: q.x + way * l, y: z.y + dip }], (t) => q.w * 0.62 * Math.min(1, t * 4) * (1 - t) ** 0.8 + 0.5, 950 + i * 2, { dense: q.w * 0.8 }), i * 3 + m / 3 + 4, 2.4);
      };
      if (s > 0.3) fork(0.52 + r() * 0.06, Math.sign(k), reach * 0.26, deep * 0.3);
    });
    const e = random(77), dry = [...Array(80)].map(() => ({ x: W / 2 + (e() + e() - 1) * reach * 1.05, y: ground + deep * 1.05 + e() * 20, l: 20 + e() * 90, a: 0.08 + e() * 0.22 }));
    g.add({ n: dry.length, rewind() {}, step(i) {
      const { x, y, l, a } = dry[i];
      g.on(0, 0, (c) => { c.strokeStyle = INK; c.globalAlpha = a; c.lineWidth = 0.6 + a * 6; c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y - 4, x + l / 2, y + 1); c.stroke(); });
    } }, 40, 2);
    return g.ready();
  };

  /* Moon and far hills, laid in thin wash before the tree starts */
  const scenery = (tall, small) => {
    sheet({ x: 0, y: 0, w: W, h: Math.ceil(tall * 1.1) }, 0).on(0, 0, (c) => {
      const mx = W * (small ? 0.3 : 0.36), my = tall * (small ? 0.2 : 0.27), mr = small ? 46 : 84;
      const halo = c.createRadialGradient(mx, my, mr, mx, my, mr * 3);
      halo.addColorStop(0, "rgb(60 50 35 / .26)"); halo.addColorStop(1, "rgb(60 50 35 / 0)");
      c.fillStyle = halo; c.beginPath(); c.arc(mx, my, mr * 3, 0, Math.PI * 2); c.moveTo(mx + mr, my); c.arc(mx, my, mr, 0, Math.PI * 2, true); c.fill();
      c.fillStyle = "rgb(247 238 214 / .75)"; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
      [[0.72, 0.3, 0.13, 3], [0.84, 0.24, 0.2, 8], [0.95, 0.16, 0.26, 14]].forEach(([base, high, dark, s]) => {
        const g = c.createLinearGradient(0, tall * (base - high), 0, tall * (base + 0.1));
        g.addColorStop(0, `rgb(28 25 21 / ${dark})`); g.addColorStop(1, "rgb(28 25 21 / 0)");
        c.fillStyle = g; c.beginPath(); c.moveTo(0, tall * (base + 0.1));
        for (let x = 0; x <= W; x += 5) {
          const lift = 0.2 + 0.8 * clamp((x / W - 0.25) * 1.6, 0, 1);      // low behind the name, high to the right
          c.lineTo(x, tall * (base - high * lift * (0.2 + noise(x / (small ? 70 : 170) + s) * 0.8)) - 9 * noise(x / 19 + s));
        }
        c.lineTo(W, tall * (base + 0.1)); c.fill();
      });
    });
  };

  /* ---------- Music player: a seal in the corner that opens a small panel ---------- */
  /* The volume slider's branch: the tree's own brushes at a smaller scale. Louder is longer and
     thicker, with more twigs and needles. A faint copy underneath shows where it can grow */
  const volumeBranch = (box) => {
    const wide = 162, high = 58, scale = 0.4, sharp = Math.max(2, devicePixelRatio), size = 15, thick = 17;
    const layer = () => {
      const c = document.createElement("canvas");
      c.width = wide * sharp; c.height = high * sharp;
      box.prepend(c);
      const ctx = c.getContext("2d");
      ctx.setTransform(sharp * scale, 0, 0, sharp * scale, 0, 0);
      return ctx;
    };
    const ease = (v, from, to) => clamp((v - from) / (to - from), 0, 1);
    const line = curve([[-14, 128], [28, 122], [66, 101], [112, 108], [150, 90], [205, 99], [248, 84], [300, 92], [345, 80], [402, 84]].map(([x, y]) => ({ x, y })));
    const twigs = [[0.15, 20, -42, 5], [0.33, 34, -25, 7.5], [0.5, 12, -40, 5.5], [0.66, 30, -16, 7], [0.86, 8, -14, 5]].map(([t, dx, dy, spread], i) => {
      const q = line.find((p) => p.x >= t * 405);
      return { t, path: curve([q, { x: q.x + dx * 0.25, y: q.y + dy * 0.5 }, { x: q.x + dx, y: q.y + dy }]), x: q.x + dx, y: q.y + dy + size * 0.5, wide: size * spread, seed: 40 + i };
    });
    const paint = (ctx, v) => {
      ctx.clearRect(0, 0, wide / scale, high / scale);
      const on = (y0, y1, stroke) => stroke(ctx);
      const draw = (stroke, from = 0) => { for (let i = from; i < stroke.n; i++) stroke.step(i); };
      const tip = (8 + v * (wide - 16)) / scale, grown = line.filter((p) => p.x <= tip);      // the tip stays under the handle
      if (v > 0) draw(limb(on, grown, (t) => (thick * (0.3 + 0.7 * v) * (1 - t) ** 0.85 + 1.5), 5, { dense: thick }));
      for (const { t, path, x, y, wide, seed } of twigs) {
        const long = ease(v, t + 0.02, t + 0.08), full = ease(v, t + 0.04, t + 0.14);
        if (long) draw(limb(on, path.slice(0, Math.max(3, Math.ceil(path.length * long))), (k) => (1 - k) * 4.5 * long + 1, seed, { dense: 5 }));
        if (full) { const needles = pad(on, x, y, wide, size * 1.4, size, seed); draw(needles, Math.floor(needles.n * (1 - full))); }
      }
    };
    const ink = layer(), bare = layer();
    bare.canvas.className = "bare";
    paint(bare, 1);
    return (v) => paint(ink, v);
  };

  if (music?.songs?.length) {
    const { songs } = music;
    const audio = new Audio(), panel = $("player-panel"), toggle = $("player-toggle"), slider = $("volume"), KEY = "player-volume";
    const note = (text) => { $("player-note").textContent = text; };
    const pick = $("pick"), list = $("songs").firstElementChild;
    const drop = (on) => pick.setAttribute("aria-expanded", on);       // styles.css opens and closes the list from this
    const dropped = () => pick.getAttribute("aria-expanded") === "true";
    const expand = (on) => { panel.hidden = !on; toggle.setAttribute("aria-expanded", on); if (!on) drop(false); };
    const branch = volumeBranch($("branch"));
    const loud = (v) => {
      audio.volume = (v / 100) ** 2;           // ears hear loudness on a curve, so this makes the slider feel even
      branch(v / 100);
    };
    audio.preload = "none";                    // nobody downloads the song unless they press play
    /* Put one song in the player and the remaining ones in the dropdown */
    const choose = (song) => {
      audio.src = encodeURI(song.src);
      $("song").textContent = song.title;
      $("artist").textContent = song.artist ?? "";
      pick.setAttribute("aria-label", `${song.title}${song.artist ? ` by ${song.artist}` : ""}${songs.length > 1 ? ", choose another song" : ""}`);
      list.innerHTML = songs.map((s, i) => s === song ? "" : `
        <li><button type="button" data-song="${i}"><span>${esc(s.title)}</span>${s.artist ? `<small>${esc(s.artist)}</small>` : ""}</button></li>`).join("");
      list.scrollTop = 0;
    };
    choose(songs[0]);
    pick.disabled = songs.length < 2;

    /* iPhones ignore volume set by a page, so point to the phone's own buttons there */
    audio.volume = .5;
    const hint = audio.volume === .5 ? "" : "Use your phone's buttons for volume.";
    $("loudness").hidden = !!hint;
    note(hint);

    let kept = null;
    try { kept = localStorage.getItem(KEY); } catch {}       // storage can be blocked
    slider.value = kept ?? music.volume ?? 40;
    loud(slider.value);
    slider.oninput = () => {
      loud(slider.value);
      try { localStorage.setItem(KEY, slider.value); } catch {}
    };

    const sync = () => {
      $("player").classList.toggle("playing", !audio.paused);
      $("play").setAttribute("aria-label", audio.paused ? "Play" : "Pause");
    };
    audio.onplay = audio.onpause = sync;
    const failed = (e) => {
      if (e.name === "AbortError") return;     // paused before it began
      audio.pause();
      audio.load();                            // so the next press tries again
      sync();                                  // load() swallows the pause event
      note("The song couldn't be loaded.");
    };
    audio.onplaying = () => note(hint);
    $("play").onclick = () => { if (audio.paused) audio.play().catch(failed); else audio.pause(); };
    pick.onclick = () => drop(!dropped());
    list.onclick = (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      choose(songs[button.dataset.song]);
      note(hint);
      pick.focus();                            // the pressed button is gone from the list now
      drop(false);
      audio.play().catch(failed);
    };
    toggle.onclick = () => expand(panel.hidden);
    $("player").onkeydown = (e) => { if (e.key !== "Escape" || panel.hidden) return; if (dropped()) { pick.focus(); drop(false); } else { toggle.focus(); expand(false); } };
    $("player").hidden = false;
  }

  /* ---------- Plant the tree against the text as it is laid out now ---------- */
  let trunk, wood, growths = [], marks = [], head = 0, offset = 0;
  const plant = () => {
    W = paper.clientWidth; H = paper.clientHeight; head = 0;
    const small = matchMedia("(max-width: 760px)").matches;
    fine = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
    $("ink").textContent = "";
    offset = paper.getBoundingClientRect().top + scrollY;
    const box = (el) => {                      // offsets ignore the fade-in transform
      let y = 0, x = 0;
      for (let e = el; e && e !== paper; e = e.offsetParent) { y += e.offsetTop; x += e.offsetLeft; }
      return { x, y, r: x + el.offsetWidth, b: y + el.offsetHeight };
    };
    const open = box($("open")).b, foot = box($("roots")).y, mid = small ? 27 : W / 2;
    const ground = foot + (small ? 200 : 260), size = small ? 15 : 22;
    scenery(open, small);

    const path = small
      ? [[W * 0.92, -30], [W * 0.8, open * 0.1], [W * 0.5, open * 0.24], [W * 0.17, open * 0.34], [16, open * 0.48], [12, open * 0.75]]
      : [[W * 0.86, -40], [W * 0.8, open * 0.16], [W * 0.68, open * 0.4], [W * 0.66, open * 0.62], [W * 0.55, open * 0.86]];
    const r = random(41);
    for (let y = open + 60, i = 0; y < foot - 60; y += small ? 210 : 250, i++) path.push([mid + (i % 2 ? 1 : -1) * (small ? 5 : 14 + r() * 20), y]);
    path.push(small ? [W * 0.36, foot + 50] : [mid - 12, foot + 60], [W / 2, ground - (small ? 60 : 90)], [W / 2, ground]);
    const full = small ? 8 : 21;
    wood = tiled();
    trunk = limb(wood, path.map(([x, y]) => ({ x, y })), (t, q) => full * (0.85 + t * 0.5 + (q.y < open ? (1 - q.y / open) * (small ? 0.9 : 0.5) : 0)) * (1 - 0.5 * clamp((q.y - ground + 40) / 40, 0, 1)), 5, { bark: true });
    trunk.i = 0;
    const at = (y) => { const i = trunk.p.findIndex((q) => q.y >= y); return i < 0 ? trunk.n - 1 : i; };
    const grow = (y, x1, y1, thick, sz, seed) => { const i = at(y), q = trunk.p[i]; growths.push(bough(i, q.x, q.y, x1, y1, thick, sz, seed)); };

    growths = []; marks = [];
    if (small) {
      grow(open * 0.07, W * 0.2, open * 0.13, 7, 17, 300);
      grow(open * 0.27, W * 0.95, open * 0.36, 7, 17, 340);
    } else {
      grow(open * 0.14, W * 0.2, open * 0.3, 17, 32, 300);
      grow(open * 0.47, W * 0.97, open * 0.56, 12, 26, 340);
    }
    document.querySelectorAll(".bough").forEach((el, i) => {
      const b = box(el), right = (b.x + b.r) / 2 > mid, drop = small ? 84 : 122;
      grow(b.y + drop - (small ? 16 : 34), right ? b.r - 14 : b.x + 14, b.y + drop, small ? 5 : 10, size, 500 + i * 40);
      marks.push({ y: b.y + drop - 30, el });
    });
    document.querySelectorAll(".rise").forEach((el) => marks.push({ y: Math.min(box(el).y + 40, ground - 5), el }));
    growths.push(roots(at(ground - (small ? 90 : 170)), trunk, ground, small));
  };

  /* ---------- Growth follows the scroll position, down and back up ---------- */
  const goal = () => {
    if (still.matches) return H;
    const max = document.documentElement.scrollHeight - innerHeight;
    return scrollY - offset + innerHeight * (0.76 + 0.24 * clamp(scrollY / (max || 1), 0, 1));
  };
  /* Take the trunk back to its first `keep` steps: wipe the tip, then repaint only the part that was cut */
  const retract = (keep) => {
    const { p, n, ahead, max } = trunk, m = max + 8;
    const cut = Math.floor((p[Math.max(0, keep - 6)].y - m) * fine) / fine, foot = p[Math.min(n - 1, trunk.i + ahead)].y + m;
    let from = Math.max(0, keep - 6);
    while (from > 0 && p[from].y + m * 2 > cut) from--;
    from -= from % RUN;
    const top = p[from].y - m * 2;
    wood(top, foot, (c) => { c.save(); c.beginPath(); c.rect(0, cut, W, H); c.clip(); c.clearRect(0, cut, W, foot - cut + 2); });
    trunk.rewind(from);
    for (let i = from; i < keep; i++) trunk.step(i);
    wood(top, foot, (c) => c.restore());
    trunk.i = keep;
  };
  const climb = (y) => {
    head = y;
    let i = trunk.i;
    while (i < trunk.n && trunk.p[i].y <= y) i++;
    while (i > 1 && trunk.p[i - 1].y > y) i--;
    if (i < trunk.i) retract(i);
    for (; trunk.i < i; trunk.i++) trunk.step(trunk.i);
  };

  let frame = 0, then = 0;
  const tick = (now) => {
    const pace = clamp((now - then) / 16.7, 0.5, 3), aim = goal(), top = scrollY - offset, bottom = top + innerHeight;
    then = now; frame = 0;
    let busy = false, stop = -Infinity;
    for (const g of growths) {
      if (aim < g.y && g.t) {                  // fold up twice as fast as it grew, or at once if out of sight
        const seen = g.box.y < bottom && g.box.y + g.box.h > top;
        g.go(seen ? Math.max(0, g.t - 2 * pace) : 0);
        if (g.t) { busy = true; stop = Math.max(stop, g.y); }              // the trunk waits for its branch
      } else if (aim >= g.y && trunk.i > g.at && g.t < g.end) { g.go(Math.min(g.end, g.t + pace)); busy = true; }
    }
    const left = aim - head, move = (Math.abs(left) * 0.05 + 3) * pace;
    if (left > 0) climb(head + Math.min(left, move));
    else if (left < 0) climb(Math.max(stop, aim, Math.min(head, bottom + 200) - move));
    for (const m of marks) m.el.classList.toggle("on", aim >= m.y && (head >= m.y || m.el.classList.contains("on")));
    if (busy || Math.abs(goal() - head) > 0.5 || growths.some((g) => aim >= g.y && trunk.i > g.at && g.t < g.end)) frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (trunk && !frame) { then = performance.now(); frame = requestAnimationFrame(tick); } };

  /* New layout: paint what should already be there, at once. If the tree was still growing, carry on from the same point */
  const replant = () => {
    const midway = frame && !still.matches, reached = head, grown = growths.map((g) => g.t / g.end);
    plant();
    climb(midway ? Math.min(goal(), reached) : goal());
    growths.forEach((g, i) => { if (trunk.i > g.at) g.go(g.end * (midway ? grown[i] ?? 1 : 1)); });
    if (!midway) for (const m of marks) m.el.classList.toggle("on", head >= m.y);
  };

  const start = () => {
    if (still.matches) replant(); else plant();
    let timer;
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => { if (paper.clientWidth !== W || paper.clientHeight !== H) replant(); }, 150);
    }).observe(paper);
    still.addEventListener("change", replant);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    wake();
  };
  removeEventListener("error", showAll, true); // from index.html: this far down, the page works
  /* Wait for the typefaces, since they move the text the tree is fitted to. The text itself stays
     blank for about as long (display=block in index.html), so both arrive together.
     Typefaces slower than that sit this visit out, and the browser has them ready for the next one */
  const faces = ['400 20px "Yuji Syuku"', '400 20px "Zen Kaku Gothic New"', '700 20px "Zen Kaku Gothic New"'].map((f) => document.fonts.load(f));
  Promise.race([Promise.allSettled(faces).then(() => document.fonts.ready), new Promise((late) => setTimeout(late, 3000, true))]).then((late) => {
    if (late === true) document.documentElement.classList.add("plain");
    start();
  }).catch((e) => {
    document.documentElement.classList.remove("grow");
    throw e;
  });
}
