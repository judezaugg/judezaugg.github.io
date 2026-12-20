/* Expeditions: an antique globe that turns slowly, with a pin for every photograph. */
import * as THREE from "./vendor/three.module.js";

const $ = (id) => document.getElementById(id);
const RAD = Math.PI / 180, TILT = 23.4 * RAD;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

let built = false, running = false, pins = [], sel = -1;
let renderer, scene, camera, tiltG, spin, ray, raf = 0;
let yaw = 0.6, pitch = 0.18, vyaw = 0, toYaw = null, toPitch = null, idle = 0;
let drag = null, moved = false, hover = -1;

/* ---------- the map, drawn like an old engraved globe ---------- */

function decode(topo) { // TopoJSON -> rings of [lon, lat]
  const { scale: s, translate: t } = topo.transform;
  const arcs = topo.arcs.map((a) => { let x = 0, y = 0; return a.map((p) => [(x += p[0]) * s[0] + t[0], (y += p[1]) * s[1] + t[1]]); });
  const ring = (ids) => ids.flatMap((i) => (i < 0 ? arcs[~i].slice().reverse() : arcs[i]));
  const out = [];
  topo.objects.land.geometries.forEach((g) => (g.type === "Polygon" ? [g.arcs] : g.arcs).forEach((poly) => poly.forEach((r) => out.push(ring(r)))));
  return out;
}

function drawMap(rings) {
  const W = 4096, H = 2048, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d"), X = (lon) => ((lon + 180) / 360) * W, Y = (lat) => ((90 - lat) / 180) * H;
  // sea: aged paper
  const sea = g.createLinearGradient(0, 0, 0, H);
  sea.addColorStop(0, "#cdbd92"); sea.addColorStop(0.5, "#d8c9a0"); sea.addColorStop(1, "#c9b88c");
  g.fillStyle = sea; g.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) { // foxing and water stains
    const x = rnd() * W, y = rnd() * H, r = 60 + rnd() * 320, a = 0.03 + rnd() * 0.06;
    const st = g.createRadialGradient(x, y, 0, x, y, r);
    st.addColorStop(0, `rgba(${rnd() < 0.5 ? "120,84,40" : "245,232,196"},${a})`); st.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = st; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // graticule
  g.lineWidth = 1.4; g.strokeStyle = "rgba(96,72,38,0.32)";
  for (let lon = -180; lon < 180; lon += 15) { g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), H); g.stroke(); }
  for (let lat = -75; lat <= 75; lat += 15) { g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(W, Y(lat)); g.stroke(); }
  g.setLineDash([14, 10]); g.lineWidth = 2; g.strokeStyle = "rgba(110,52,34,0.5)";
  [0, 23.44, -23.44, 66.56, -66.56].forEach((lat) => { g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(W, Y(lat)); g.stroke(); });
  g.setLineDash([]);
  // land
  const path = new Path2D();
  rings.forEach((r) => { r.forEach((p, i) => (i ? path.lineTo(X(p[0]), Y(p[1])) : path.moveTo(X(p[0]), Y(p[1])))); path.closePath(); });
  g.save(); g.lineJoin = "round"; // the engraver's shading along every coast
  [[26, 0.05], [16, 0.07], [8, 0.1]].forEach(([w, a]) => { g.lineWidth = w; g.strokeStyle = `rgba(72,96,104,${a})`; g.stroke(path); });
  g.restore();
  g.fillStyle = "#b8935a"; g.fill(path, "evenodd");
  g.save(); g.clip(path, "evenodd"); // mottled land: ochre, olive and rose washes
  for (let i = 0; i < 520; i++) {
    const x = rnd() * W, y = rnd() * H, r = 50 + rnd() * 190;
    const col = ["150,120,62", "196,160,98", "170,128,84", "132,128,78", "186,132,100"][(rnd() * 5) | 0];
    const st = g.createRadialGradient(x, y, 0, x, y, r);
    st.addColorStop(0, `rgba(${col},0.34)`); st.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = st; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.restore();
  g.lineWidth = 2.2; g.strokeStyle = "#5a3d20"; g.lineJoin = "round"; g.stroke(path);
  // lettering
  g.fillStyle = "rgba(74,50,26,0.62)"; g.textAlign = "center"; g.textBaseline = "middle";
  const word = (txt, lon, lat, px, sp) => {
    g.font = `italic ${px}px "Libre Caslon Text", Georgia, serif`;
    const ch = [...txt], w = ch.reduce((a, q) => a + g.measureText(q).width + sp, -sp);
    let x = X(lon) - w / 2;
    ch.forEach((q) => { const m = g.measureText(q).width; g.fillText(q, x + m / 2, Y(lat)); x += m + sp; });
  };
  word("ATLANTIC OCEAN", -38, 30, 44, 22); word("PACIFIC OCEAN", -140, 8, 48, 26); word("PACIFIC OCEAN", 165, 22, 40, 22);
  word("INDIAN OCEAN", 78, -22, 44, 22); word("SOUTHERN OCEAN", 20, -60, 34, 20); word("ARCTIC OCEAN", -160, 76, 30, 18);
  g.fillStyle = "rgba(60,38,18,0.55)";
  [["EUROPE", 22, 53, 30], ["ASIA", 92, 50, 44], ["AFRICA", 20, 8, 42], ["NORTH AMERICA", -102, 47, 34], ["SOUTH AMERICA", -58, -12, 30], ["AUSTRALIA", 134, -25, 28]]
    .forEach(([t, lon, lat, px]) => word(t, lon, lat, px, px * 0.45));
  return c;
}

/* ---------- the globe and its stand ---------- */

const at = (lat, lon, r = 1) => new THREE.Vector3(Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.sin(lat * RAD), -Math.cos(lat * RAD) * Math.sin(lon * RAD)).multiplyScalar(r);

function build(list, rings) {
  const box = $("globeView");
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  box.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  scene.add(new THREE.HemisphereLight(0xfff0d8, 0x2a1608, 1.15));
  const key = new THREE.DirectionalLight(0xffe2b0, 2.1); key.position.set(-2.5, 2.8, 3.5); scene.add(key);
  const fire = new THREE.PointLight(0xff8a3c, 5, 9); fire.position.set(2.6, -1.2, 2.2); scene.add(fire);

  const brass = new THREE.MeshStandardMaterial({ color: 0xb08d4a, metalness: 0.9, roughness: 0.36 });
  const wood = new THREE.MeshStandardMaterial({ color: 0x4a2412, metalness: 0.05, roughness: 0.55 });

  const whole = new THREE.Group(); scene.add(whole);
  tiltG = new THREE.Group(); tiltG.rotation.z = -TILT; whole.add(tiltG);
  spin = new THREE.Group(); tiltG.add(spin);

  const tex = new THREE.CanvasTexture(drawMap(rings));
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.02 }));
  ball.name = "ball"; spin.add(ball);

  // meridian ring and the axis it carries
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.085, 0.022, 12, 120), brass); tiltG.add(ring);
  [1, -1].forEach((s) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 16), brass); cap.position.y = s * 1.045; tiltG.add(cap);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), brass); knob.position.y = s * 1.13; tiltG.add(knob);
  });
  // the stand: a turned column on a round foot, with a cradle under the ring
  const lathe = (pts, mat, y) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), 48), mat); m.position.y = y; whole.add(m); };
  lathe([[0, 0], [0.1, 0], [0.13, 0.03], [0.07, 0.06], [0.05, 0.12], [0.085, 0.17], [0.06, 0.22], [0.045, 0.36], [0.08, 0.4], [0.05, 0.44], [0, 0.44]], wood, -1.6);
  lathe([[0, 0], [0.62, 0], [0.66, 0.03], [0.6, 0.07], [0.42, 0.09], [0.2, 0.13], [0.12, 0.17], [0, 0.17]], wood, -1.76);
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.026, 12, 60, Math.PI * 0.62), brass);
  cradle.rotation.z = -Math.PI * 0.81; whole.add(cradle);
  whole.position.y = 0.42;

  // pins
  const head = new THREE.SphereGeometry(0.026, 20, 14), stem = new THREE.CylinderGeometry(0.004, 0.004, 0.07, 8), hit = new THREE.SphereGeometry(0.075, 10, 8);
  const placed = [];
  list.forEach((p, i) => {
    let lat = p.lat, lon = p.lon;
    const near = placed.filter((q) => Math.hypot(q[0] - p.lat, (q[1] - p.lon) * Math.cos(p.lat * RAD)) < 2.2).length;
    if (near) { lat += 2.1 * Math.sin(near * 2.2); lon += (2.1 * Math.cos(near * 2.2)) / Math.cos(p.lat * RAD); } // fan out pins that share a spot
    placed.push([p.lat, p.lon]);
    const g = new THREE.Group(), n = at(lat, lon);
    g.position.copy(n); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    const s = new THREE.Mesh(stem, brass); s.position.y = 0.035; g.add(s);
    const mat = new THREE.MeshStandardMaterial({ color: 0x9c2a1c, roughness: 0.3, metalness: 0.15, emissive: 0x000000 });
    const h = new THREE.Mesh(head, mat); h.position.y = 0.078; g.add(h);
    const t = new THREE.Mesh(hit, new THREE.MeshBasicMaterial({ visible: false })); t.position.y = 0.06; t.userData.pin = i; g.add(t);
    spin.add(g);
    pins.push({ g, h, mat, t, n, lat, lon, data: p });
  });
  ray = new THREE.Raycaster();

  const el = renderer.domElement;
  el.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, yaw, pitch }; moved = false; toYaw = toPitch = null; vyaw = 0; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) moved = true;
      const k = 0.0052; vyaw = drag.yaw + dx * k - yaw; yaw = drag.yaw + dx * k; pitch = Math.max(-0.9, Math.min(0.9, drag.pitch + dy * k)); idle = 0;
    } else point(e);
  });
  const up = (e) => { if (!drag) return; drag = null; if (!moved) { const i = pick(e); if (i >= 0) select(i); } };
  el.addEventListener("pointerup", up); el.addEventListener("pointercancel", () => (drag = null));
  el.addEventListener("pointerleave", () => { hover = -1; $("globeTip").hidden = true; el.style.cursor = ""; });
  addEventListener("resize", size);
  built = true;
}

function size() {
  if (!built) return;
  const box = $("globeView"), w = box.clientWidth, h = box.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const tall = w / h < 0.9; // keep the whole globe and stand in view, to the left of the card on a wide window
  camera.position.set(0, 0, tall ? 5.4 / Math.max(0.55, w / h) * 0.82 : 7.1);
  camera.updateProjectionMatrix();
  const open = sel >= 0 && !tall;
  camera.setViewOffset(w, h, open ? w * 0.17 : 0, tall ? -h * 0.06 : 0, w, h);
}

function pick(e) {
  const r = renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hits = ray.intersectObjects([spin.getObjectByName("ball"), ...pins.map((p) => p.t)], false);
  return hits.length && hits[0].object.userData.pin != null ? hits[0].object.userData.pin : -1;
}

function point(e) {
  const i = pick(e), tip = $("globeTip");
  hover = i; renderer.domElement.style.cursor = i >= 0 ? "var(--hand)" : "";
  if (i < 0) { tip.hidden = true; return; }
  tip.textContent = pins[i].data.place; tip.hidden = false;
  const r = $("globe").getBoundingClientRect();
  tip.style.left = e.clientX - r.left + "px"; tip.style.top = e.clientY - r.top - 18 + "px";
}

/* ---------- choosing a photograph ---------- */

function select(i) {
  sel = i;
  const card = $("globeCard"), strip = $("globeStrip");
  [...strip.children].forEach((b, k) => { b.classList.toggle("on", k === i); if (k === i) b.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" }); });
  pins.forEach((p, k) => { p.mat.color.set(k === i ? 0xf2c14e : 0x9c2a1c); p.mat.emissive.set(k === i ? 0x5a3a00 : 0x000000); p.g.scale.setScalar(k === i ? 1.7 : 1); });
  $("globe").classList.toggle("picked", i >= 0);
  if (i < 0) { card.hidden = true; size(); return; }
  const p = pins[i], d = p.data;
  $("globeImg").src = d.img; $("globeImg").alt = d.alt || d.place;
  $("globePlace").textContent = d.place; $("globeWhen").textContent = d.when || "";
  $("globeN").textContent = `${i + 1} / ${pins.length}`;
  card.hidden = false; size();
  // turn the globe until the pin faces the reader
  let y = Math.atan2(-p.n.x, p.n.z);
  y += Math.round((yaw - y) / (2 * Math.PI)) * 2 * Math.PI;
  toYaw = y; toPitch = Math.max(-0.75, Math.min(0.75, p.lat * RAD * 0.62)); vyaw = 0;
}

function tick(t) {
  raf = requestAnimationFrame(tick);
  if (toYaw != null) {
    yaw += (toYaw - yaw) * 0.075; pitch += (toPitch - pitch) * 0.075;
    if (Math.abs(toYaw - yaw) < 0.0008) toYaw = null;
  } else if (!drag) {
    if (Math.abs(vyaw) > 0.0004) { yaw += vyaw; vyaw *= 0.94; } // coast after a flick
    else if (sel < 0 && hover < 0 && !reduce) yaw += 0.0016; // the slow turn
  }
  spin.rotation.y = yaw; tiltG.parent.rotation.x = pitch;
  if (sel >= 0 && !reduce) pins[sel].h.scale.setScalar(1 + 0.16 * Math.sin(t / 260));
  renderer.render(scene, camera);
}

/* ---------- open and close ---------- */

export async function openGlobe(list) {
  const root = $("globe");
  root.hidden = false;
  if (!built) {
    root.classList.add("loading");
    $("globeStrip").innerHTML = list.map((p, i) => `<button type="button" data-i="${i}" aria-label="${p.place}"><img src="${p.thumb}" alt="" loading="lazy"><span>${p.place.split(",")[0]}</span></button>`).join("");
    $("globeStrip").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) select(+b.dataset.i); });
    $("globeX").onclick = () => select(-1);
    $("globePrev").onclick = () => select((sel - 1 + pins.length) % pins.length);
    $("globeNext").onclick = () => select((sel + 1) % pins.length);
    $("globeImg").onclick = () => $("globeCard").classList.toggle("big");
    const [topo] = await Promise.all([fetch("data/land-50m.json").then((r) => r.json()), document.fonts ? document.fonts.load('italic 40px "Libre Caslon Text"').catch(() => {}) : 0]);
    build(list, decode(topo));
    root.classList.remove("loading");
  }
  size();
  if (!running) { running = true; raf = requestAnimationFrame(tick); }
}

export function closeGlobe() {
  $("globe").hidden = true; $("globeCard").classList.remove("big");
  running = false; cancelAnimationFrame(raf);
  if (built) select(-1);
}

export function globeKey(e) { // returns true when the key was used
  if (e.key === "Escape") { if ($("globeCard").classList.contains("big")) { $("globeCard").classList.remove("big"); return true; } if (sel >= 0) { select(-1); return true; } return false; }
  if (e.key === "ArrowRight") { select((sel + 1) % pins.length); return true; }
  if (e.key === "ArrowLeft") { select((sel - 1 + pins.length) % pins.length); return true; }
  return false;
}
