{
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const press = (buttons, on) => buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === on));
  const { jobs, skills, projects, mods } = CONTENT;

  /* Garage light switch */
  $("switch").onclick = () => {
    const off = $("scene").classList.toggle("off");
    $("switch").setAttribute("aria-pressed", !off);
  };

  /* Work: a bar scaled by months in each role, tied to the list below it */
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const monthNo = (s) => {
    if (!s) return now.getFullYear() * 12 + now.getMonth();
    const [y, m] = s.split("-").map(Number);
    return y * 12 + m - 1;
  };
  const show = (s) => (s ? `${MONTHS[s.split("-")[1] - 1]} ${s.split("-")[0]}` : "present");

  $("jobs").innerHTML = jobs.map((j, i) => `
    <details${i ? "" : " open"}>
      <summary><div><h3>${esc(j.title)}</h3><small>${esc(j.company)}, ${show(j.start)} to ${show(j.end)}. ${esc(j.stack)}</small></div></summary>
      <ul>${j.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    </details>`).join("");
  $("years").innerHTML = jobs.map((j, i) => `
    <button type="button" data-i="${i}" style="flex:${Math.max(1, monthNo(j.end) - monthNo(j.start))} 1 0"><b>${esc(j.short)}</b><span>${j.start.slice(0, 4)}</span></button>`).reverse().join("");

  const rows = [...$("jobs").children];
  const bars = [...$("years").children].reverse();
  const openJob = (n) => {
    rows.forEach((r, i) => { r.open = i === n; });
    press(bars, n);
  };
  bars.forEach((b, i) => { b.onclick = () => openJob(i); });
  rows.forEach((r, i) => {
    r.firstElementChild.onclick = (e) => { e.preventDefault(); openJob(r.open ? -1 : i); };
  });
  openJob(0);

  $("skills").innerHTML = skills.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");

  /* Projects */
  const samples = projects.filter((p) => p.sample).length;
  $("samplenote").hidden = !samples;
  if (samples !== 3 || projects.length !== 3) $("samplenote").textContent = "Cards marked “Sample” are holding a spot for real projects.";
  $("cards").innerHTML = projects.map((p) => `
    <li>${p.sample ? "<mark>Sample</mark>" : ""}<h3>${esc(p.name)}</h3><p>${esc(p.about)}</p><small>${esc(p.stack)}</small>
    ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">View ${esc(p.name)}</a>` : ""}</li>`).join("");

  /* Car */
  $("points").innerHTML = mods.map((m) => `<button type="button" aria-label="${esc(m.name)}" title="${esc(m.name)}" style="left:${m.x}%;top:${m.y}%"></button>`).join("");
  const points = [...$("points").children];
  const showMod = (n) => {
    press(points, n);
    $("modtext").innerHTML = `<b>${esc(mods[n].name)}</b>${esc(mods[n].text)}`;
  };
  points.forEach((b, i) => { b.onclick = () => showMod(i); });
  showMod(0);


  $("drive").onclick = () => {
    const on = $("stage").classList.toggle("driving");
    $("drive").setAttribute("aria-pressed", on);
  };

  /* Keep-it-up */
  const SIZE = 88, KEY = "keepup-best";
  const pitch = $("pitch"), ball = $("kick");
  let best = 0;
  try { best = Number(localStorage.getItem(KEY)) || 0; } catch {}
  let x = 0, y = 0, vx = 0, vy = 0, angle = 0, count = 0, playing = false, last = 0;
  const floor = () => pitch.clientHeight * 0.868 - SIZE + 8;
  const draw = () => {
    ball.style.transform = `translate(${x}px,${y}px)`;
    ball.firstElementChild.style.transform = `rotate(${angle}deg)`;
  };
  const rest = () => { x = (pitch.clientWidth - SIZE) / 2; y = floor(); draw(); };
  $("best").textContent = best;

  const end = () => {
    playing = false;
    y = floor();
    const record = count > best;
    if (record) {
      best = count;
      $("best").textContent = best;
      try { localStorage.setItem(KEY, best); } catch {}
    }
    $("hint").textContent = `${count} ${count === 1 ? "touch" : "touches"}${record ? ", a new best" : ""}. Tap the ball to go again.`;
  };
  const gravity = () => 950 + Math.min(count, 40) * 18;   // gets a little heavier as you go
  const step = (t) => {
    if (!playing) return;
    const dt = Math.min(0.032, Math.max(0, (t - last) / 1000));
    last = t;
    vy += gravity() * dt;
    x += vx * dt; y += vy * dt; angle += vx * dt * 1.4;
    const right = pitch.clientWidth - SIZE;
    if (x < 0) { x = 0; vx = Math.abs(vx); }
    if (x > right) { x = right; vx = -Math.abs(vx); }
    if (y < 0) { y = 0; vy = Math.abs(vy) * 0.4; }
    if (vy > 0 && y >= floor()) end();
    draw();
    if (playing) requestAnimationFrame(step);
  };
  const kick = (push) => {
    if (!playing) {
      playing = true; count = 0; last = performance.now();
      $("hint").textContent = "Hit the left side to send it right, and the right side to send it left.";
      requestAnimationFrame(step);
    }
    count++;
    $("count").textContent = count;
    vy = -Math.min(600, Math.sqrt(2 * gravity() * Math.max(y, 20)));   // peak at the top, never slam into it
    vx = vx * 0.3 + push * 260;
  };
  ball.onpointerdown = (e) => {
    if (e.button) return;
    const r = ball.getBoundingClientRect();
    kick((r.left + r.width / 2 - e.clientX) / (r.width / 2));
  };
  /* Enter and Space arrive as clicks with detail 0; real taps were handled above */
  ball.onclick = (e) => { if (!e.detail) kick(Math.random() - 0.5); };
  new ResizeObserver(() => { if (!playing) rest(); }).observe(pitch);
}
