/* The Study: outlines, lamps, fire, notebooks. */
(function () {
  const $ = (id) => document.getElementById(id);
  const stage = $("stage"), scene = $("scene"), spots = $("spots"), panel = $("panel");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let current = null, lastFocus = null;

  /* ---------- Hotspots: a gold outline around each thing that opens ---------- */

  const NS = "http://www.w3.org/2000/svg", lines = $("lines");
  const STRAIGHT = new Set(["record", "collection", "fire"]);
  // the closed-cover photograph of each room has its title stamped into it
  const shotFor = (id) => (ROOM_BOOK[id] ? `img/nb/cover-${id}.jpg?v=3` : "img/nb/telegram.jpg");

  function place(el, at) {
    el.style.left = at[0] + "%"; el.style.top = at[1] + "%";
    el.style.width = at[2] + "%"; el.style.height = at[3] + "%";
  }

  function curve(pts) { // a closed, gently rounded line through the points
    const n = pts.length, k = 0.14, f = (v) => v.toFixed(1);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += `C${f(p1[0] + (p2[0] - p0[0]) * k)},${f(p1[1] + (p2[1] - p0[1]) * k)} ${f(p2[0] - (p3[0] - p1[0]) * k)},${f(p2[1] - (p3[1] - p1[1]) * k)} ${p2[0]},${p2[1]}`;
    }
    return d + "Z";
  }

  function outline(id, btn, toy, warm) {
    const g = document.createElementNS(NS, "g");
    if (toy) g.setAttribute("class", "toy");
    (SHAPES[id] || []).forEach((poly) => {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", STRAIGHT.has(id) ? "M" + poly.map((q) => q.join(",")).join("L") + "Z" : curve(poly));
      g.appendChild(path);
    });
    if (typeof BEHIND !== "undefined" && BEHIND[id]) {
      // the line runs behind whatever stands in front of this object instead of bending round it
      const m = document.createElementNS(NS, "mask");
      m.id = "behind-" + id; m.setAttribute("maskUnits", "userSpaceOnUse");
      ["x", "y", "width", "height"].forEach((a, i) => m.setAttribute(a, [0, 0, 1600, 900][i]));
      let h = `<rect width="1600" height="900" fill="#fff"/>`;
      BEHIND[id].forEach((o) => (typeof o === "string" ? SHAPES[o] || [] : [o]).forEach((poly) => {
        h += `<path d="${typeof o === "string" && !STRAIGHT.has(o) ? curve(poly) : "M" + poly.map((q) => q.join(",")).join("L") + "Z"}" fill="#000" stroke="#000" stroke-width="5" stroke-linejoin="round" style="fill:#000;stroke:#000;stroke-width:5px;vector-effect:none;animation:none;filter:none;pointer-events:none"/>`;
      }));
      m.innerHTML = h;
      lines.appendChild(m);
      g.setAttribute("mask", `url(#behind-${id})`);
    }
    const hot = (on) => { g.classList.toggle("hot", on); btn.classList.toggle("hot", on); if (on && warm) warm(); };
    g.addEventListener("pointerenter", () => hot(true));
    g.addEventListener("pointerleave", () => hot(false));
    g.addEventListener("click", () => btn.click());
    btn.addEventListener("focus", () => hot(true));
    btn.addEventListener("blur", () => hot(false));
    return g;
  }

  const drawn = {};
  ROOMS.forEach((r) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "spot"; b.dataset.room = r.id;
    b.setAttribute("aria-label", `${r.object}: ${r.name}. ${r.tag}`);
    b.innerHTML = `<span class="tag"><b>${esc(r.name)}</b><i>${esc(r.tag)}</i></span>`;
    place(b, r.at);
    b.addEventListener("click", () => { if (!dragged) go(r.id); });
    spots.appendChild(b);
    drawn[r.id] = outline(r.id, b, false, () => { new Image().src = shotFor(r.id); });
  });
  // big shapes go underneath so the small ones on top of them stay clickable
  ["record", "collection", "fire", "leopard", "proprietor"].concat(Object.keys(drawn)).forEach((id) => {
    if (drawn[id]) { lines.appendChild(drawn[id]); delete drawn[id]; }
  });

  /* ---------- The fire ---------- */

  const vid = $("fireVid");
  if (reduce) { vid.removeAttribute("autoplay"); vid.pause(); }
  function run() { if (!reduce && !current && !document.hidden && vid.paused) vid.play().catch(() => {}); }
  addEventListener("resize", () => { if (nb) frame(); });
  document.addEventListener("visibilitychange", run);

  /* ---------- Looking around: drag to pan, gentle parallax ---------- */

  let dragged = false, down = null;
  stage.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") down = { x: e.clientX, left: stage.scrollLeft }; dragged = false; });
  addEventListener("pointermove", (e) => {
    if (down) {
      const dx = e.clientX - down.x;
      if (Math.abs(dx) > 5) dragged = true;
      stage.scrollLeft = down.left - dx;
    } else if (!current && !reduce && e.pointerType === "mouse") {
      const px = (e.clientX / innerWidth - 0.5) * -1.2, py = (e.clientY / innerHeight - 0.5) * -1.2;
      scene.style.transition = "transform 0.25s ease-out";
      scene.style.transform = `scale(1.035) translate(${px}%, ${py}%)`;
    }
  });
  addEventListener("pointerup", () => { down = null; setTimeout(() => (dragged = false), 0); });
  function center() { stage.scrollLeft = (scene.clientWidth - stage.clientWidth) / 2; }

  /* ---------- Notebooks ---------- */

  const desk = $("desk"), pgL = $("pgL"), pgR = $("pgR"), cover = $("cover"), leaf = $("leaf");
  const wideEl = $("wide");
  let nb = null, busy = false, single = false, narrow = false, globe = null;

  const link = (l) => `<a href="${l[1]}"${/^http/.test(l[1]) ? ' target="_blank" rel="noopener"' : ""}>${esc(l[0])}</a>`;
  const photo = (src, cap, tall, nat, extra) => `<figure class="photo${tall ? " tall" : ""}${nat ? " nat" : ""}${extra ? " " + extra : ""}"><img src="${src}" alt="${esc(cap)}">${(!nat && (tall || cap.length < 46)) || /\bcap\b/.test(extra || "") ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>`;
  const filler = (r) => `<div class="rubber"><span>Ex libris<br>Jude Zaugg<br>${esc(r.object)}</span></div>`;
  const row = (x) => `<div class="row">${x[0] ? `<b>${esc(x[0])}</b><i>${esc(x[2])} &middot; ${esc(x[1])}</i><span class="when">${esc(x[3])}</span>` : ""}<ul>${x[4].map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`;

  // the film from Sommet.'s cinema page: a curtain that lifts when you enter, as on the shop
  const cinema = (c) => `<div class="cine">
      <div class="cine-stage">
        <video playsinline loop preload="none" src="${c.src}"></video>
        <div class="cine-curtain"><img src="${c.curtain}" alt=""></div>
        <button class="cine-enter strip" type="button">Enter cin&eacute;ma &rarr;</button>
        <button class="cine-sound" type="button" hidden>Click for sound</button>
      </div>
    </div>`;

  function pagesFor(r, i) {
    const pages = [], at = {}, wide = {};
    const head = `<p class="no">Notebook N&deg; ${i + 1} &middot; ${esc(r.object)}</p><h2 class="stamp">${esc(r.name)}</h2>`;
    if (r.about) {
      pages.push(`<p class="no">Notebook N&deg; ${i + 1} &middot; ${esc(r.object)}</p><h2 class="stamp">Jude Zaugg</h2><p class="under">${esc(r.name)}</p><p>I build things from scratch, whether it's a clothing brand, a launch campaign, or the AI tools that help a startup run.</p>`);
      pages.push(photo("img/jude.jpg", "Delhi, India", true, true, "full"));
      const t = (label, pg) => `<button class="toc" type="button" data-p="${pg}"><span>${label}</span><i></i><b>${pg + 1}</b></button>`;
      pages.push(`<p class="hd">Contents</p><p class="grp">About me</p>${t("Work", 3)}${t("Deals", 4)}${t("Interests", 5)}${t("Languages", 5)}
${t("Hobbies", 6)}`);
      pages.push(`<p class="hd">Work</p>
        <p>At Story Inc. Media, a free-to-play film and TV prediction platform, I build AI agents and automation tools that streamline work across the company, saving our founders hours every week and turning raw data into sharper strategy. I also run our social media, using that data to shape what we post and how we keep users coming back.</p>
        <p>I co-founded Sommet., a clothing brand, and helped take it from an idea to sold out on our website. I designed and sourced the product, going door-to-door to manufacturers in Delhi, helped creative-direct our campaign, built our website, and strategized the launch.</p>`);
      pages.push(`<p class="hd">Deals</p>
        <p>I also bring a deal-side lens. At a search fund, I led expert outreach for our analyst cohort, running calls with data center infrastructure executives whose insights drove which niche the fund pursued, and built the prioritized acquisition target list reviewed by the CEO each week. As a private equity intern, I screened 195 acquisition targets and ran outreach to 100+ CEOs.</p>`);
      pages.push(`<p class="hd">Off the clock</p>
        <h3 class="ttl">Interests</h3>
        <p>Mountaineering, entrepreneurship, DJing, travel, outdoors (skiing, hiking, fishing), tennis, fashion and design</p>
        <h3 class="ttl">Languages</h3>
        <p>English (Native), Tagalog (Fluent)</p>
        <div class="links"><a href="#workshop">See what I've built</a><a href="#lookout">Get in touch</a></div>`);
      pages.push(photo("img/about/mountaineering.jpg", "Mountaineering", true, true, "cap"));
      pages.push(photo("img/about/glacier.jpg", "Mountaineering", false, true, "cap") + photo("img/about/fishing.jpg", "Fishing", false, true, "cap"));
      pages.push(photo("img/about/skiing.jpg", "Skiing", true, true, "cap"));
      pages.push(photo("img/about/tennis.jpg", "Tennis", true, true, "cap"));
      pages.push(photo("img/about/djing.jpg", "DJing", true, true, "cap"));
    } else if (r.resume) {
      const sec = Object.fromEntries(RESUME), ex = sec["Experience"], ls = sec["Leadership & Service"];
      pages.push(head + `<p class="hd">Education</p>` + sec["Education"].map(row).join(""));
      ex.forEach((x, k) => pages.push(`<p class="hd">Experience${k ? ", continued" : ""}</p>` + row(x)));
      pages.push(`<p class="hd">Leadership &amp; Service</p>` + ls.slice(0, 2).map(row).join(""));
      pages.push(`<p class="hd">Leadership &amp; Service, continued</p>` + ls.slice(2).map(row).join(""));
      pages.push(`<p class="hd">Awards, Skills &amp; Interests</p>` + sec["Awards, Skills & Interests"].map(row).join(""));
    } else {
      pages.push(head + (r.logo ? `<img class="mark" src="${r.logo[0]}" alt="${esc(r.logo[1])}">` : `<p>${esc(r.sub || r.tag)}</p>`) +
        (r.facts ? `<ul class="tally">${r.facts.map((f) => `<li><b>${esc(f[0])}</b><span>${esc(f[1])}</span></li>`).join("")}</ul>` : ""));
      pages.push("");
      const pl = r.plates || [];
      // tall photographs get a page each; wide ones share a page two at a time
      const plates = () => {
        let pair = [];
        const flush = () => { if (pair.length) pages.push(pair.map((x) => photo(x[0], x[1], false, r.platesAt, x[3])).join("")); pair = []; };
        pl.forEach((x) => { if (x[2]) { flush(); pages.push(photo(x[0], x[1], true, true)); } else { pair.push(x); if (pair.length === 2) flush(); } });
        flush();
      };
      if (!r.platesAt) plates();
      let n = 0, toc = `<p class="hd">Contents</p>`;
      (r.groups || []).forEach((g) => {
        toc += `<p class="grp">${esc(g.title)}</p>`;
        g.items.forEach((it) => {
          if (it.cinema) {
            if (pages.length % 2) pages.push(filler(r));
            at[it.id] = pages.length;
            toc += `<button class="toc" type="button" data-p="${pages.length}"><span>${esc(it.title)}</span><i></i><b>${pages.length + 1}</b></button>`;
            wide[pages.length] = cinema(it.cinema);
            pages.push(`<p class="no">N&deg; ${String(++n).padStart(2, "0")} &middot; ${esc(g.title)}</p><h3 class="ttl">${esc(it.title)}</h3>
              <p class="hd bill">Now showing</p>
              <p class="film">${esc(it.cinema.film)}</p>
              <p class="stack">Press Enter cin&eacute;ma and the notebook turns on its side for the screen.</p>`, "");
            if (r.platesAt === it.id && pl.length) {
                if (pages.length % 2) pages.push(filler(r));
              toc += `<button class="toc" type="button" data-p="${pages.length}"><span>Photographs</span><i></i><b>${pages.length + 1}</b></button>`;
              plates();
            }
            return;
          }
          const two = it.points && it.what;
          if (two && pages.length % 2) pages.push(filler(r));
          at[it.id] = pages.length;
          toc += `<button class="toc" type="button" data-p="${pages.length}"><span>${esc(it.title)}</span><i></i><b>${pages.length + 1}</b></button>`;
          const top = `<p class="no">N&deg; ${String(++n).padStart(2, "0")} &middot; ${esc(g.title)}</p><h3 class="ttl">${esc(it.title)}</h3><p class="meta">${esc(it.meta || "")}</p>`;
          const what = it.what ? `<p>${esc(it.what)}</p>` : "";
          const pts = it.points ? `<ul>${it.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "";
          const img = it.img ? photo(it.img[0], it.img[1]) : "";
          const stack = it.stack ? `<p class="stack">${esc(it.stack)}</p>` : "";
          const links = it.links ? `<div class="links">${it.links.map(link).join("")}</div>` : "";
          if (two) { pages.push(top + what + img + stack); pages.push(`<p class="hd">Field notes</p>` + pts + links); }
          else pages.push(top + what + pts + img + stack + links);
          if (it.facing) pages.push(photo(it.facing[0], it.facing[1], true, true));
        });
      });
      pages[1] = toc;
    }
    if (pages.length % 2) pages.push(filler(r));
    const itemAt = {};
    Object.keys(at).forEach((k) => (itemAt[at[k]] = k));
    return { pages, at, itemAt, wide };
  }

  function fill(el, idx, hold) {
    el.innerHTML = `<div class="in">${nb.pages[idx]}<p class="folio">${idx + 1}</p></div>`;
    el.scrollTop = 0;
    el.classList.toggle("show", !hold);
  }

  // set the type as large as both facing pages can hold
  function fit() {
    let f = 17;
    const over = () => [pgL, pgR].some((el) => el.scrollHeight > el.clientHeight + 1);
    do { pgL.style.fontSize = pgR.style.fontSize = f + "px"; f -= 0.5; } while (over() && f >= 11);
  }

  // put the camera on the cover, the open spread, or (on a narrow window) one page
  function frame() {
    const vw = innerWidth, vh = innerHeight, b = nb.book, open = nb.p >= 0;
    narrow = !nb.tele && vw / vh < 1.15;
    single = narrow;
    let r;
    if (nb.tele) r = [13, 4, 74, 95];
    else if (!open) r = [b.cover[0] - 2, b.cover[1] - 3, b.cover[2] + 4, b.cover[3] + 6];
    else if (single) { const g = nb.p % 2 ? b.R : b.L; r = [g[0] - 2.5, g[1] - 5.5, g[2] + 5, g[3] + 11]; }
    else r = [b.L[0] - 4, b.L[1] - 6.5, b.R[0] + b.R[2] - b.L[0] + 8, b.L[3] + 13];
    if (nb.cine && !single) { // the notebook on its side, the right-hand page filling the window as a screen
      const g = b.R, s = Math.min((vw * 0.98) / (g[3] * 9), (vh - 70) / (g[2] * 16));
      const dx = (g[0] + g[2] / 2) * 16 - 800, dy = (g[1] + g[3] / 2) * 9 - 450;
      desk.style.transform = `translate(${-dy * s}px, ${dx * s - 18}px) rotate(-90deg) scale(${s})`;
      desk.classList.add("loose");
      return;
    }
    const rw = r[2] * 16, rh = r[3] * 9, room = open ? 84 : 30;
    const fit = Math.min((vw * 0.98) / rw, (vh - room) / rh), cov = Math.max(vw / 1600, vh / 900);
    const s = cov > fit && cov <= fit * 1.1 ? cov : fit;
    const tx = -((r[0] + r[2] / 2) * 16 - 800) * s, ty = -((r[1] + r[3] / 2) * 9 - 450) * s - (open ? 14 : 0);
    desk.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    desk.classList.toggle("loose", vw / 2 + tx - 800 * s > 0 || vw / 2 + tx + 800 * s < vw || vh / 2 + ty - 450 * s > 0 || vh / 2 + ty + 450 * s < vh);
  }

  function show(p, hold) {
    nb.p = p; nb.cine = false;
    desk.classList.toggle("open", p >= 0);
    if (p >= 0) { const l = p - (p % 2); fill(pgL, l, hold === pgL); fill(pgR, l + 1, hold === pgR); fit(); }
    else { pgL.classList.remove("show"); pgR.classList.remove("show"); }
    frame();
    const w = p >= 0 && (!single || p % 2 === 1) && nb.wide[p - (p % 2)];
    wideEl.innerHTML = w || "";
    wideEl.style.setProperty("--ph", nb.book.R[3] * 9 + "px");
    wideEl.classList.toggle("show", !!w && hold !== pgR);
    if (w) pgR.classList.remove("show");
    nav();
    const item = p >= 0 && (nb.itemAt[p] || (!single && nb.itemAt[p + 1]));
    history.replaceState(null, "", `#${nb.r.id}${item ? "/" + item : ""}`);
  }

  function turn(to) {
    if (busy || to === nb.p) return;
    const from = nb.p, same = from >= 0 && to >= 0 && from - (from % 2) === to - (to % 2);
    if (from < 0 || to < 0 || same || reduce) { show(to); return; }
    busy = true;
    const fwd = to > from, b = nb.book, x0 = b.L[0] - 2.4, x1 = b.R[0] + b.R[2] + 2.4, y0 = b.L[1] - 4.2, h = b.L[3] + 8.4;
    const left = fwd ? 50 : x0, width = fwd ? x1 - 50 : 50 - x0, img = `url(img/nb/${nb.bookId}-open.jpg)`;
    Object.assign(leaf.style, { left: left + "%", top: y0 + "%", width: width + "%", height: h + "%", transformOrigin: fwd ? "left center" : "right center", display: "block" });
    const [front, back] = leaf.children;
    front.style.backgroundImage = back.style.backgroundImage = img;
    front.style.backgroundPosition = `${-left * 16}px ${-y0 * 9}px`;
    back.style.backgroundPosition = `${-(fwd ? 50 - width : 50) * 16}px ${-y0 * 9}px`;
    pgL.classList.remove("show"); pgR.classList.remove("show"); wideEl.classList.remove("show");
    const under = fwd ? pgL : pgR;
    setTimeout(() => show(to, under), 240);
    leaf.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${fwd ? -180 : 180}deg)` }], { duration: 640, easing: "cubic-bezier(0.45, 0.05, 0.3, 1)" })
      .onfinish = () => { leaf.style.display = "none"; if (wideEl.innerHTML) wideEl.classList.add("show"); if (!(wideEl.innerHTML && under === pgR)) under.classList.add("show"); busy = false; };
  }

  function nav() {
    const i = ROOMS.indexOf(nb.r), prev = ROOMS[(i + ROOMS.length - 1) % ROOMS.length], next = ROOMS[(i + 1) % ROOMS.length];
    const N = nb.pages.length, p = nb.p, l = p - (p % 2), step = single ? 1 : 2, at = single ? p : l;
    const last = nb.tele || (p >= 0 && at + step >= N), P = $("prevBtn"), X = $("nextBtn");
    if (nb.cine) {
      P.innerHTML = "&larr; Leave the cinema"; X.innerHTML = ""; $("nbCount").textContent = "";
      P.onclick = () => show(nb.p);
      return;
    }
    P.innerHTML = nb.tele || p < 0 ? `&larr; ${esc(prev.name)}` : at === 0 ? "&larr; Close the cover" : "&larr; Back a page";
    X.innerHTML = last ? `${esc(next.name)} &rarr;` : p < 0 ? "Open the notebook &rarr;" : "Turn the page &rarr;";
    $("nbCount").textContent = nb.tele || p < 0 ? "" : single ? `${p + 1} / ${N}` : `${l + 1}-${l + 2} / ${N}`;
    P.onclick = () => (nb.tele || p < 0 ? go(prev.id) : at === 0 ? show(-1) : turn(at - (narrow ? 1 : step)));
    X.onclick = () => (last ? go(next.id) : p < 0 ? turn(0) : turn(at + step));
  }

  cover.onclick = () => { turn(0); $("nextBtn").focus({ preventScroll: true }); };
  desk.addEventListener("click", (e) => {
    const t = e.target.closest(".toc"); if (t) turn(+t.dataset.p);
    const c = e.target.closest(".cine"); if (!c) return;
    const v = c.querySelector("video"), snd = c.querySelector(".cine-sound");
    if (e.target.closest(".cine-enter")) {
      nb.cine = true; frame(); nav();
      c.classList.add("is-open");
      v.muted = false; v.volume = 1;
      const pl = v.play();
      if (pl && pl.catch) pl.catch(() => { v.muted = true; v.play().catch(() => {}); snd.hidden = false; });
      setTimeout(() => { v.controls = true; v.focus({ preventScroll: true }); }, 1500);
    }
    if (e.target.closest(".cine-sound")) { v.muted = false; v.volume = 1; snd.hidden = true; }
  });

  function open(id, item) {
    const i = ROOMS.findIndex((r) => r.id === id);
    if (i < 0) return close(true);
    const r = ROOMS[i], tele = !!r.contact, bookId = ROOM_BOOK[id], b = BOOKS[bookId] || BOOKS.green;
    if (!current) lastFocus = document.activeElement;
    current = id; busy = false;
    $("intro").classList.add("gone");
    if (r.globe) { // not a notebook: the globe itself
      nb = null; panel.hidden = true;
      document.title = `${r.name} | Jude Zaugg`;
      vid.pause();
      scene.style.transition = "";
      scene.style.transformOrigin = `${r.at[0] + r.at[2] / 2}% ${r.at[1] + r.at[3] / 2}%`;
      scene.style.transform = "scale(1.6)"; scene.classList.add("zoomed");
      import("./globe.js").then((m) => { globe = m; if (current === id) { m.openGlobe(r.pins); $("globeBack").focus({ preventScroll: true }); } });
      return;
    }
    if (globe) globe.closeGlobe();
    nb = Object.assign(tele ? { pages: [], at: {}, itemAt: {}, wide: {} } : pagesFor(r, i), { r, tele, bookId, book: b, p: -1 });
    $("shotClosed").src = shotFor(id);
    $("nbBack").style.backgroundImage = `url(${shotFor(id)})`;
    if (!tele) $("shotOpen").src = `img/nb/${bookId}-open.jpg`; else $("shotOpen").removeAttribute("src");
    desk.classList.toggle("telegram", tele);
    desk.classList.remove("open");
    $("nbKick").textContent = `Notebook N\u00b0 ${i + 1}`;
    $("nbTitle").textContent = r.name;
    $("nbSub").textContent = r.tag;
    place(cover, b.text || b.cover);
    place(pgL, b.L); place(pgR, b.R); place(wideEl, b.R);
    $("wire").innerHTML = tele ? `<a class="line" href="https://www.linkedin.com/in/judezaugg004/" target="_blank" rel="noopener"><b>LinkedIn</b> linkedin.com/in/judezaugg004</a>
      <a class="line" href="https://github.com/judezaugg" target="_blank" rel="noopener"><b>GitHub</b> github.com/judezaugg</a>
      <a class="line" href="mailto:judezaugg004@gmail.com"><b>Email</b> judezaugg004@gmail.com</a>
      <a class="line" href="mailto:jzaugg21@byu.edu"><b>Student email</b> jzaugg21@byu.edu</a>` : "";
    panel.hidden = false;
    document.title = `${r.name} | Jude Zaugg`;
    vid.pause();
    // lean the camera toward the object
    scene.style.transition = "";
    scene.style.transformOrigin = `${r.at[0] + r.at[2] / 2}% ${r.at[1] + r.at[3] / 2}%`;
    scene.style.transform = "scale(1.6)"; scene.classList.add("zoomed");
    desk.style.transition = "none";
    show(item && nb.at[item] != null ? nb.at[item] : -1);
    desk.offsetWidth; desk.style.transition = "";
    (tele || nb.p >= 0 ? $("nextBtn") : cover).focus({ preventScroll: true });
  }

  function close(silent) {
    if (!current && silent) return;
    current = null; nb = null; panel.hidden = true; wideEl.innerHTML = "";
    if (globe) globe.closeGlobe(); else $("globe").hidden = true;
    scene.style.transition = ""; scene.style.transform = ""; scene.classList.remove("zoomed");
    document.title = "The Study of Jude Zaugg";
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    run();
  }

  function go(id) { location.hash = id || ""; if (!id) history.replaceState(null, "", location.pathname); }
  function route() {
    const [id, item] = location.hash.slice(1).split("/");
    $("index").hidden = true; $("indexBtn").setAttribute("aria-expanded", "false");
    id ? open(id, item) : close(true);
  }
  addEventListener("hashchange", route);
  $("closeBtn").onclick = () => go("");
  $("globeBack").onclick = () => go("");
  addEventListener("keydown", (e) => {
    if (current && !nb) { // the globe is open
      if (globe && globe.globeKey(e)) return;
      if (e.key === "Escape") go("");
      return;
    }
    if (e.key === "Escape") { if (!$("index").hidden) toggleIndex(false); else if (nb && nb.cine) show(nb.p); else if (current) go(""); }
    if (!current) return;
    if (e.target.tagName === "VIDEO" && e.key !== "Tab") return;
    if (e.key === "ArrowRight") $("nextBtn").click();
    if (e.key === "ArrowLeft") $("prevBtn").click();
    if (e.key === "Tab") { // keep focus inside the open notebook
      const f = [...panel.querySelectorAll("button, a[href]")].filter((el) => el.offsetParent && getComputedStyle(el).visibility !== "hidden");
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (nb && nb.p >= 0) show(nb.p); });

  /* ---------- Index ---------- */

  const index = $("index");
  index.innerHTML = ROOMS.map((r) => `<button type="button" data-room="${r.id}"><b>${esc(r.name)}</b><span>${esc(r.tag)}</span></button>`).join("");
  index.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) go(b.dataset.room); });
  function toggleIndex(show) {
    index.hidden = show === undefined ? !index.hidden : !show;
    $("indexBtn").setAttribute("aria-expanded", String(!index.hidden));
    if (!index.hidden) index.querySelector("button").focus();
  }
  $("indexBtn").onclick = () => toggleIndex();
  stage.addEventListener("pointerdown", () => toggleIndex(false));

  /* ---------- Begin ---------- */

  $("enter").onclick = () => {
    $("intro").classList.add("gone");
    setTimeout(() => $("hint").classList.add("gone"), 4000);
  };
  center(); run(); route();
  addEventListener("load", () => { if (!current) center(); });
})();
