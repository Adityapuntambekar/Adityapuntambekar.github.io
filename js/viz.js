/* =========================================================================
   viz.js — canvas visualisations
   - Boot: leaky integrate-and-fire neuron
   - Hero: spiking particle network that morphs between 4 domains
   - Projects: LiDAR point cloud, V2X intersection, federated learning
   - Rasters: scrolling spike rasters
   ========================================================================= */
(() => {
  const ACC = {
    dark:  { rag: [167, 139, 250], perception: [56, 212, 240], v2x: [255, 176, 32], privacy: [75, 227, 160] },
    light: { rag: [106, 75, 216],  perception: [10, 127, 163], v2x: [179, 106, 0],  privacy: [11, 138, 88] },
  };
  const root = document.documentElement;
  const theme = () => (root.dataset.theme === "light" ? "light" : "dark");
  const accentOf = (mode) => ACC[theme()][mode || root.dataset.mode || "rag"];
  const fgRGB = () => (theme() === "light" ? [17, 18, 20] : [236, 238, 241]);
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(Math.round);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  function fit(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w, h, dpr };
  }

  /* ---------- shared scheduler: only animates what is on screen ---------- */
  const anims = new Set();
  let last = performance.now();
  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    for (const a of anims) if (a.visible && !document.hidden) a.frame(t / 1000, dt);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.target.__anim) e.target.__anim.visible = e.isIntersecting; }), { rootMargin: "120px" });
  function register(el, frame) { const a = { visible: false, frame }; el.__anim = a; anims.add(a); io.observe(el); return a; }

  /* =======================================================================
     BOOT — leaky integrate-and-fire neuron
     ======================================================================= */
  function boot(onDone) {
    const el = document.getElementById("boot");
    const cv = document.getElementById("bootCanvas");
    const pct = document.getElementById("bootPct");
    const log = document.getElementById("bootLog");
    if (!el || !cv) return onDone();
    const ctx = cv.getContext("2d");
    const lines = [
      [0.12, "loading embedding index", "faiss ✓"],
      [0.3, "calibrating lidar frame", "kitti ✓"],
      [0.48, "handshaking roadside unit", "j2735 ✓"],
      [0.66, "encrypting gradients", "ckks ✓"],
      [0.84, "membrane at threshold", "fire ✓"],
    ];
    let shown = 0, v = 0, prog = 0, done = false, start = performance.now();
    const trace = [], spikes = [];
    const W = cv.width, H = cv.height, thr = H * 0.3, rest = H * 0.86;
    const finish = () => {
      if (done) return; done = true;
      el.classList.add("done"); document.body.classList.remove("booting");
      sessionStorage.setItem("ap-booted", "1");
      setTimeout(() => el.remove(), 800);
      onDone();
    };
    el.addEventListener("click", finish);
    window.addEventListener("keydown", finish, { once: true });
    const dur = reduce ? 400 : 2600;
    function step(now) {
      if (done) return;
      const t = (now - start) / dur;
      prog = clamp(t, 0, 1);
      // input current grows with progress, membrane leaks
      const I = 0.018 + prog * 0.05 + (Math.random() < 0.15 ? 0.06 : 0);
      v += I - v * 0.03;
      let spiked = false;
      if (v >= 1) { v = 0; spiked = true; spikes.push(trace.length); }
      trace.push(spiked ? -1 : v);
      if (trace.length > W / 3) { trace.shift(); for (let i = 0; i < spikes.length; i++) spikes[i]--; }
      ctx.clearRect(0, 0, W, H);
      const ac = accentOf("rag"), fg = fgRGB();
      ctx.setLineDash([6, 6]); ctx.strokeStyle = rgba(ac, 0.5); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, thr); ctx.lineTo(W, thr); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.lineWidth = 2; ctx.strokeStyle = rgba(fg, 0.85);
      trace.forEach((val, i) => {
        const x = i * 3;
        if (val === -1) { ctx.lineTo(x, 6); ctx.lineTo(x, rest); }
        else ctx.lineTo(x, lerp(rest, thr, val));
      });
      ctx.stroke();
      // spike glow
      trace.forEach((val, i) => { if (val === -1) { ctx.fillStyle = rgba(ac, 0.9); ctx.beginPath(); ctx.arc(i * 3, 6, 3, 0, 7); ctx.fill(); } });
      pct.textContent = Math.round(prog * 100) + "%";
      while (shown < lines.length && prog >= lines[shown][0]) {
        const li = document.createElement("li");
        li.innerHTML = `<span>› ${lines[shown][1]}</span><b>${lines[shown][2]}</b>`;
        log.appendChild(li); shown++;
      }
      if (prog >= 1) return setTimeout(finish, 380);
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* =======================================================================
     HERO — spiking particle network
     ======================================================================= */
  const SHAPES = {
    rag(N) {
      const out = [], C = 7, centers = [];
      for (let i = 0; i < C; i++) {
        const y = 1 - ((i + 0.5) / C) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996;
        centers.push([Math.cos(th) * r, y, Math.sin(th) * r]);
      }
      for (let i = 0; i < N; i++) {
        if (i < N * 0.8) {
          const c = centers[i % C], s = 0.12;
          out.push({ x: c[0] * 0.74 + gauss() * s, y: c[1] * 0.74 + gauss() * s, z: c[2] * 0.74 + gauss() * s, k: "c", g: i % C });
        } else {
          const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), R = 1.08 + Math.random() * 0.06;
          out.push({ x: Math.cos(th) * r * R, y: u * R, z: Math.sin(th) * r * R, k: "s" });
        }
      }
      return out;
    },
    perception(N, dense) {
      const out = [], G = 0.32;
      const objs = [
        { t: "car", x: 0.46, z: 0.18, w: 0.34, h: 0.15, d: 0.16 },
        { t: "car", x: -0.52, z: -0.32, w: 0.3, h: 0.14, d: 0.15 },
        { t: "car", x: 0.08, z: -0.72, w: 0.16, h: 0.16, d: 0.32 },
        { t: "ped", x: -0.36, z: 0.52 }, { t: "ped", x: -0.24, z: 0.6 },
        { t: "wall", x: 0.92, z: -0.25 }, { t: "pole", x: -0.8, z: 0.2 },
      ];
      const nObj = Math.floor(N * (dense ? 0.28 : 0.3));
      for (let i = 0; i < N - nObj; i++) {
        const ri = i % 15, r = 0.16 + ri * 0.068 + ri * ri * 0.0018;
        const th = Math.random() * Math.PI * 2;
        out.push({ x: Math.cos(th) * r, y: G + (Math.random() - 0.5) * 0.012, z: Math.sin(th) * r, k: "g", a: th });
      }
      const weights = [0.2, 0.2, 0.2, 0.07, 0.07, 0.18, 0.08];
      for (let i = 0; i < nObj; i++) {
        let p = Math.random(), oi = 0; while (p > weights[oi]) { p -= weights[oi]; oi++; }
        const o = objs[oi]; let x, y, z;
        if (o.t === "car") {
          const face = Math.random();
          x = o.x + (Math.random() - 0.5) * o.w; z = o.z + (Math.random() - 0.5) * o.d;
          y = face < 0.45 ? G - o.h + Math.random() * 0.02 : G - Math.random() * o.h;
          if (face >= 0.45) { if (Math.random() < 0.5) x = o.x + Math.sign(Math.random() - 0.5) * o.w / 2; else z = o.z + Math.sign(Math.random() - 0.5) * o.d / 2; }
        } else if (o.t === "ped") { x = o.x + gauss() * 0.014; z = o.z + gauss() * 0.014; y = G - Math.random() * 0.24; }
        else if (o.t === "pole") { x = o.x + gauss() * 0.006; z = o.z + gauss() * 0.006; y = G - Math.random() * 0.62; }
        else { x = o.x + (Math.random() - 0.5) * 0.03; z = o.z + (Math.random() - 0.5) * 0.95; y = G - Math.random() * 0.42; }
        out.push({ x, y, z, k: "o", a: Math.atan2(z, x), obj: oi });
      }
      out.boxes = objs.filter((o) => o.t === "car").map((o) => ({ ...o, y: G }));
      return out;
    },
    v2x(N) {
      const out = [], G = 0.18, R = 0.15, L = 1.25;
      const nEdge = N * 0.34, nDash = N * 0.08, nBld = N * 0.24, nFence = N * 0.14;
      let i = 0;
      for (; i < nEdge; i++) {
        let s = (Math.random() * 2 - 1) * L; while (Math.abs(s) < R) s = (Math.random() * 2 - 1) * L;
        const side = Math.random() < 0.5 ? -R : R;
        out.push(Math.random() < 0.5 ? { x: s, y: G, z: side, k: "road" } : { x: side, y: G, z: s, k: "road" });
      }
      for (let j = 0; j < nDash; j++, i++) {
        let s = (Math.random() * 2 - 1) * L; while (Math.abs(s) < R || ((s * 10) % 1 + 1) % 1 > 0.5) s = (Math.random() * 2 - 1) * L;
        out.push(Math.random() < 0.5 ? { x: s, y: G, z: 0, k: "dash" } : { x: 0, y: G, z: s, k: "dash" });
      }
      const towers = [[0.55, 0.55, 0.5], [0.9, 0.4, 0.3], [-0.55, 0.6, 0.35], [-0.5, -0.55, 0.6], [0.6, -0.6, 0.42], [-0.95, -0.4, 0.25]];
      for (let j = 0; j < nBld; j++, i++) {
        const t = towers[j % towers.length], s = 0.14;
        const e = Math.random(), h = Math.random() * t[2];
        let x = t[0] + (Math.random() - 0.5) * s * 2, z = t[1] + (Math.random() - 0.5) * s * 2;
        if (e < 0.6) { if (Math.random() < 0.5) x = t[0] + Math.sign(Math.random() - 0.5) * s; else z = t[1] + Math.sign(Math.random() - 0.5) * s; out.push({ x, y: G - h, z, k: "bld" }); }
        else out.push({ x, y: G - t[2], z, k: "bld" });
      }
      for (let j = 0; j < nFence; j++, i++) { const th = Math.random() * Math.PI * 2; out.push({ x: Math.cos(th) * 0.52, y: G, z: Math.sin(th) * 0.52, k: "fence", a: th }); }
      const lanes = [[1, 0, 0.07], [-1, 0, -0.07], [0, 1, -0.07], [0, -1, 0.07]];
      let car = 0;
      for (; i < N; i++) {
        const c = Math.floor(car / 7), lane = c === 0 ? 0 : (c % 4);
        out.push({ k: "car", lane: lanes[lane], s0: c === 0 ? 0 : Math.random() * 2.6, spd: c === 0 ? 0.32 : 0.16 + (c % 3) * 0.05, off: [gauss() * 0.018, gauss() * 0.012], amb: c === 0, y: G - 0.025 + gauss() * 0.01, x: 0, z: 0 });
        car++;
      }
      return out;
    },
    privacy(N) {
      const out = [], H = [[0.78, 0, 0.78], [-0.78, 0, 0.78], [-0.78, 0, -0.78], [0.78, 0, -0.78]];
      const nH = N * 0.4, nS = N * 0.18, nP = N * 0.3;
      let i = 0;
      for (; i < nH; i++) {
        const h = H[i % 4], s = 0.13, f = Math.floor(Math.random() * 3), sg = Math.sign(Math.random() - 0.5);
        const p = [(Math.random() - 0.5) * 2 * s, (Math.random() - 0.5) * 2 * s, (Math.random() - 0.5) * 2 * s]; p[f] = sg * s;
        out.push({ x: h[0] + p[0], y: h[1] + p[1], z: h[2] + p[2], k: "hosp", g: i % 4 });
      }
      for (let j = 0; j < nS; j++, i++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), R = 0.22;
        out.push({ x: Math.cos(th) * r * R, y: u * R, z: Math.sin(th) * r * R, k: "srv" });
      }
      for (let j = 0; j < nP; j++, i++) out.push({ k: "pk", g: j % 4, s0: Math.random(), jit: [gauss() * 0.015, gauss() * 0.015, gauss() * 0.015], h: H[j % 4], x: 0, y: 0, z: 0 });
      for (; i < N; i++) out.push({ k: "ring", a: Math.random() * Math.PI * 2, r: 0.36 + gauss() * 0.01, x: 0, y: 0, z: 0 });
      return out;
    },
  };
  const CAM = {
    rag: { tilt: 0.28, zoom: 1.0, spin: 0.12 },
    perception: { tilt: 0.62, zoom: 1.12, spin: 0.1 },
    v2x: { tilt: 0.82, zoom: 1.05, spin: 0.07 },
    privacy: { tilt: 0.5, zoom: 0.98, spin: 0.14 },
  };

  function dynamicTarget(p, t, out) {
    if (p.k === "car") {
      const s = ((p.s0 + t * p.spd) % 2.6) - 1.3, L = p.lane;
      if (L[0]) { out.x = s * L[0] + p.off[0]; out.z = L[2] + p.off[1]; }
      else { out.x = L[2] + p.off[1]; out.z = s * L[1] + p.off[0]; }
      out.y = p.y; return true;
    }
    if (p.k === "pk") {
      const f = (p.s0 + t * 0.22) % 1;
      out.x = lerp(p.h[0], 0, f) + p.jit[0]; out.y = Math.sin(f * Math.PI) * -0.18 + p.jit[1]; out.z = lerp(p.h[2], 0, f) + p.jit[2];
      return true;
    }
    if (p.k === "ring") { const a = p.a + t * 0.6; out.x = Math.cos(a) * p.r; out.z = Math.sin(a) * p.r; out.y = Math.sin(a * 3 + t) * 0.03; return true; }
    return false;
  }

  function project(x, y, z, cam, W, H, R) {
    const cy = Math.cos(cam.rot), sy = Math.sin(cam.rot), cx = Math.cos(cam.tilt), sx = Math.sin(cam.tilt);
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const f = 3.0, s = f / (f + z2);
    return [W / 2 + x1 * s * R, H / 2 + y2 * s * R, z2, s];
  }

  function Hero() {
    const cv = document.getElementById("heroCanvas");
    const rc = document.getElementById("rasterCanvas");
    if (!cv) return null;
    const ctx = cv.getContext("2d"), rctx = rc.getContext("2d");
    const small = innerWidth < 700;
    const N = small ? 700 : 1150;
    const P = new Float32Array(N * 3), ACT = new Float32Array(N), LAST = new Float32Array(N), K = new Float32Array(N);
    for (let i = 0; i < N; i++) { P[i * 3] = gauss() * 0.6; P[i * 3 + 1] = gauss() * 0.6; P[i * 3 + 2] = gauss() * 0.6; K[i] = 0.035 + Math.random() * 0.04; }
    let targets = null, nbrs = [], mode = root.dataset.mode || "rag";
    const cam = { rot: 0, tilt: 0.3, zoom: 1 };
    let mouse = { x: 0, y: 0, tx: 0, ty: 0 }, ripples = [], queue = [], frameNo = 0, spikes = 0;
    let fpsEl = document.getElementById("fps"), spikeEl = document.getElementById("spikeCount"), fpsAcc = 0, fpsN = 0, fpsT = 0;
    const rows = 10, bucket = new Uint8Array(rows), rasterTicks = [];
    let retrieval = null, nextRetrieval = 0;
    const tmp = { x: 0, y: 0, z: 0 };

    function setMode(m) {
      mode = m;
      targets = SHAPES[m](N);
      // nearest neighbours in target space (static approximation)
      const pts = targets.map((p) => { if (p.k === "car" || p.k === "pk" || p.k === "ring") { const o = { x: 0, y: 0, z: 0 }; dynamicTarget(p, 0, o); return o; } return p; });
      nbrs = new Array(N);
      const cell = 0.12, grid = new Map();
      const key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
      pts.forEach((p, i) => { const k = key(p.x, p.y, p.z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i); });
      pts.forEach((p, i) => {
        const cx = Math.floor(p.x / cell), cy = Math.floor(p.y / cell), cz = Math.floor(p.z / cell), cand = [];
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const g = grid.get(`${cx + a},${cy + b},${cz + c}`); if (g) for (const j of g) if (j !== i) cand.push(j); }
        cand.sort((u, v) => { const du = (pts[u].x - p.x) ** 2 + (pts[u].y - p.y) ** 2 + (pts[u].z - p.z) ** 2, dv = (pts[v].x - p.x) ** 2 + (pts[v].y - p.y) ** 2 + (pts[v].z - p.z) ** 2; return du - dv; });
        nbrs[i] = cand.slice(0, 3);
      });
      // morph burst
      for (let i = 0; i < N; i++) { P[i * 3] += gauss() * 0.08; P[i * 3 + 1] += gauss() * 0.08; P[i * 3 + 2] += gauss() * 0.08; }
      const nm = document.getElementById("vizName");
      if (nm) nm.textContent = { rag: "embed_space", perception: "lidar_frame", v2x: "rsu_node_07", privacy: "fed_server" }[m];
    }

    function fire(i, f) {
      if (f - LAST[i] < 40) return;
      ACT[i] = 1; LAST[i] = f; spikes++; if (i % 9 === 0) bucket[(i / 9) % rows] = 1;
      const nb = nbrs[i]; if (!nb || queue.length > 500) return;
      for (const j of nb) if (Math.random() < 0.31) queue.push([j, f + 3 + Math.floor(Math.random() * 6)]);
    }

    cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mouse.tx = (e.clientX - r.left) / r.width - 0.5; mouse.ty = (e.clientY - r.top) / r.height - 0.5; });
    cv.addEventListener("pointerleave", () => { mouse.tx = 0; mouse.ty = 0; });
    let projCache = new Float32Array(N * 2);
    cv.addEventListener("click", (e) => {
      const r = cv.getBoundingClientRect(), dpr = cv.width / r.width;
      const x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
      ripples.push({ x, y, t: 0 });
      let n = 0;
      for (let i = 0; i < N && n < 40; i++) { const dx = projCache[i * 2] - x, dy = projCache[i * 2 + 1] - y; if (dx * dx + dy * dy < (60 * dpr) ** 2) { LAST[i] = -999; fire(i, frameNo); n++; } }
    });

    setMode(mode);

    function frame(t, dt) {
      frameNo++;
      const { w: W, h: H, dpr } = fit(cv);
      const c = CAM[mode];
      mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
      cam.rot += (reduce ? 0 : c.spin * dt);
      const rot = cam.rot + mouse.x * 0.9;
      cam.tilt += (c.tilt + mouse.y * 0.35 - cam.tilt) * 0.04;
      cam.zoom += (c.zoom - cam.zoom) * 0.04;
      const R = Math.min(W, H) * 0.46 * cam.zoom, camNow = { rot, tilt: cam.tilt };
      const ac = accentOf(mode), fg = fgRGB(), base = mix(fg, ac, 0.55);
      ctx.clearRect(0, 0, W, H);

      // spontaneous activity + scheduled propagation
      const rate = reduce ? 0 : (mode === "perception" ? 2 : 3);
      for (let k = 0; k < rate; k++) fire(Math.floor(Math.random() * N), frameNo);
      if (queue.length) { const keep = []; for (const q of queue) { if (q[1] <= frameNo) fire(q[0], frameNo); else keep.push(q); } queue = keep; }

      // perception: rotating lidar beam lights up points
      const beam = (t * 1.7) % (Math.PI * 2);

      // rag: periodic top-k retrieval
      if (mode === "rag" && t > nextRetrieval) {
        const g = Math.floor(Math.random() * 7), members = [];
        for (let i = 0; i < N; i++) if (targets[i].g === g && targets[i].k === "c") members.push(i);
        const q = [gauss() * 0.15, gauss() * 0.15, gauss() * 0.15];
        retrieval = { q, ids: members.sort(() => Math.random() - 0.5).slice(0, 6), t0: t };
        retrieval.ids.forEach((i) => { LAST[i] = -999; fire(i, frameNo); });
        nextRetrieval = t + 2.6;
      }

      // update + project
      const order = [];
      for (let i = 0; i < N; i++) {
        const p = targets[i]; let tx = p.x, ty = p.y, tz = p.z;
        if (dynamicTarget(p, t, tmp)) { tx = tmp.x; ty = tmp.y; tz = tmp.z; }
        const k = K[i];
        P[i * 3] += (tx - P[i * 3]) * k; P[i * 3 + 1] += (ty - P[i * 3 + 1]) * k; P[i * 3 + 2] += (tz - P[i * 3 + 2]) * k;
        if (mode === "perception") { let d = Math.abs(((p.a - beam + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (d > Math.PI - 0.18 && Math.random() < 0.5) ACT[i] = Math.max(ACT[i], 0.75); }
        if (p.amb) ACT[i] = Math.max(ACT[i], 0.55 + 0.45 * (Math.sin(t * 14) > 0 ? 1 : 0));
        const pr = project(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], camNow, W, H, R);
        projCache[i * 2] = pr[0]; projCache[i * 2 + 1] = pr[1];
        order.push([i, pr[2], pr[3]]);
        ACT[i] *= 0.9;
      }

      // edges between firing neighbours
      ctx.lineWidth = 1 * dpr; ctx.strokeStyle = rgba(ac, 0.28); ctx.beginPath();
      for (let i = 0; i < N; i++) if (ACT[i] > 0.4) for (const j of nbrs[i]) { ctx.moveTo(projCache[i * 2], projCache[i * 2 + 1]); ctx.lineTo(projCache[j * 2], projCache[j * 2 + 1]); }
      ctx.stroke();

      // rag retrieval lines
      if (mode === "rag" && retrieval) {
        const age = t - retrieval.t0, a = clamp(1 - age / 2.2, 0, 1);
        const q = project(retrieval.q[0], retrieval.q[1], retrieval.q[2], camNow, W, H, R);
        ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.strokeStyle = rgba(ac, 0.6 * a); ctx.beginPath();
        for (const i of retrieval.ids) { ctx.moveTo(q[0], q[1]); ctx.lineTo(projCache[i * 2], projCache[i * 2 + 1]); }
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = rgba(fg, 0.9 * a); ctx.beginPath(); ctx.arc(q[0], q[1], 3.5 * dpr, 0, 7); ctx.fill();
        ctx.font = `${10 * dpr}px "JetBrains Mono", monospace`; ctx.fillStyle = rgba(fg, 0.7 * a);
        ctx.fillText("query → top-k", q[0] + 8 * dpr, q[1] - 8 * dpr);
      }
      // perception: 3D boxes
      if (mode === "perception" && targets.boxes) {
        ctx.strokeStyle = rgba(ac, 0.7); ctx.lineWidth = 1 * dpr; ctx.font = `${9.5 * dpr}px "JetBrains Mono", monospace`; ctx.fillStyle = rgba(ac, 0.9);
        targets.boxes.forEach((b, bi) => {
          const xs = [b.x - b.w / 2, b.x + b.w / 2], ys = [b.y, b.y - b.h], zs = [b.z - b.d / 2, b.z + b.d / 2], C = [];
          for (const x of xs) for (const y of ys) for (const z of zs) C.push(project(x, y, z, camNow, W, H, R));
          const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
          ctx.beginPath(); for (const [a, b2] of E) { ctx.moveTo(C[a][0], C[a][1]); ctx.lineTo(C[b2][0], C[b2][1]); } ctx.stroke();
          ctx.fillText(`car ${(0.94 + bi * 0.02).toFixed(2)}`, C[3][0] + 4 * dpr, C[3][1] - 4 * dpr);
        });
      }
      // privacy: lock on server, labels
      if (mode === "privacy") {
        const s = project(0, -0.02, 0, camNow, W, H, R), z = 7 * dpr;
        ctx.strokeStyle = rgba(fg, 0.9); ctx.lineWidth = 1.6 * dpr; ctx.fillStyle = rgba(ac, 0.95);
        ctx.beginPath(); ctx.arc(s[0], s[1] - z * 0.6, z * 0.6, Math.PI, 0); ctx.stroke();
        ctx.fillRect(s[0] - z, s[1] - z * 0.6, z * 2, z * 1.5);
        ctx.font = `${9.5 * dpr}px "JetBrains Mono", monospace`; ctx.fillStyle = rgba(fg, 0.55);
        [[0.78, 0.78], [-0.78, 0.78], [-0.78, -0.78], [0.78, -0.78]].forEach((h, i) => { const p = project(h[0], 0.24, h[1], camNow, W, H, R); ctx.fillText(`hospital_${"ABCD"[i]}`, p[0] - 28 * dpr, p[1] + 6 * dpr); });
      }
      // v2x: geofence label + rsu
      if (mode === "v2x") {
        const p = project(0.52, 0.18, 0, camNow, W, H, R);
        ctx.font = `${9.5 * dpr}px "JetBrains Mono", monospace`; ctx.fillStyle = rgba(ac, 0.8); ctx.fillText("geofence", p[0] + 6 * dpr, p[1]);
        const rsu = project(0.17, 0.0, 0.17, camNow, W, H, R), pulse = (t * 0.8) % 1;
        ctx.strokeStyle = rgba(ac, 0.6 * (1 - pulse)); ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.arc(rsu[0], rsu[1], (4 + pulse * 26) * dpr, 0, 7); ctx.stroke();
        ctx.fillStyle = rgba(ac, 0.9); ctx.fillRect(rsu[0] - 3 * dpr, rsu[1] - 3 * dpr, 6 * dpr, 6 * dpr);
      }

      // points
      order.sort((a, b) => b[1] - a[1]);
      ctx.fillStyle = rgba(base, 1);
      for (const [i, z, s] of order) {
        const a = ACT[i], depth = clamp(1 - (z + 1.2) / 2.6, 0.15, 1);
        const sz = (1.05 + a * 2.1) * s * dpr * (targets[i].k === "s" || targets[i].k === "g" ? 0.85 : 1);
        ctx.globalAlpha = clamp(depth * (targets[i].k === "s" ? 0.35 : 0.75) + a * 0.5, 0, 1);
        if (a > 0.3) { ctx.fillStyle = rgba(ac, 1); ctx.beginPath(); ctx.arc(projCache[i * 2], projCache[i * 2 + 1], sz, 0, 7); ctx.fill(); if (a > 0.7) { ctx.globalAlpha = 0.14 * a; ctx.beginPath(); ctx.arc(projCache[i * 2], projCache[i * 2 + 1], sz * 4, 0, 7); ctx.fill(); } ctx.fillStyle = rgba(base, 1); }
        else ctx.fillRect(projCache[i * 2] - sz / 2, projCache[i * 2 + 1] - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;

      // click ripples
      ripples = ripples.filter((r) => (r.t += dt) < 0.9);
      for (const r of ripples) { ctx.strokeStyle = rgba(ac, 0.7 * (1 - r.t / 0.9)); ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.arc(r.x, r.y, (10 + r.t * 120) * dpr, 0, 7); ctx.stroke(); }

      // raster strip
      rasterTicks.forEach((tk) => (tk[0] += 2));
      for (let k = 0; k < rows; k++) if (bucket[k]) { rasterTicks.push([0, k]); bucket[k] = 0; }
      drawRaster(rc, rctx, rasterTicks, rows, ac, 0.7);

      // HUD
      fpsAcc += dt; fpsN++; fpsT += dt;
      if (fpsT > 0.5) { fpsEl.textContent = Math.round(fpsN / fpsAcc); spikeEl.textContent = spikes.toLocaleString() + " spikes"; fpsAcc = 0; fpsN = 0; fpsT = 0; }
    }
    register(cv, frame);
    return { setMode };
  }

  /* =======================================================================
     PROJECT: AVRLM — LiDAR point cloud with 3D detections
     ======================================================================= */
  function PointCloud(cv, stat) {
    const ctx = cv.getContext("2d");
    const pts = SHAPES.perception(innerWidth < 700 ? 1600 : 2600, true);
    let rot = 0.6, drag = null, vel = 0.12, frameN = 0;
    cv.style.cursor = "grab";
    cv.addEventListener("pointerdown", (e) => { drag = e.clientX; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
    cv.addEventListener("pointermove", (e) => { if (drag != null) { rot += (e.clientX - drag) * 0.008; drag = e.clientX; } });
    cv.addEventListener("pointerup", () => { drag = null; cv.style.cursor = "grab"; });
    register(cv, (t, dt) => {
      const { w: W, h: H, dpr } = fit(cv), ac = accentOf("perception"), fg = fgRGB();
      if (drag == null && !reduce) rot += vel * dt;
      const cam = { rot, tilt: 0.55 }, R = Math.min(W, H) * 0.48;
      ctx.clearRect(0, 0, W, H);
      const beam = (t * 2.2) % (Math.PI * 2);
      // range rings
      ctx.strokeStyle = rgba(fg, 0.06); ctx.lineWidth = 1 * dpr;
      for (const r of [0.4, 0.8, 1.2]) { ctx.beginPath(); for (let a = 0; a <= 64; a++) { const th = (a / 64) * Math.PI * 2, p = project(Math.cos(th) * r, 0.32, Math.sin(th) * r, cam, W, H * 1.08, R); a ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
      for (const p of pts) {
        const pr = project(p.x, p.y, p.z, cam, W, H * 1.08, R);
        let d = Math.abs(((p.a - beam + Math.PI * 3) % (Math.PI * 2)) - Math.PI), hit = clamp((d - (Math.PI - 0.5)) / 0.5, 0, 1);
        const h = clamp((0.32 - p.y) / 0.6, 0, 1); // height colouring
        const c = p.k === "o" ? mix(ac, fg, 0.15) : mix(mix(fg, ac, 0.35), ac, h);
        ctx.fillStyle = rgba(c, clamp(0.25 + h * 0.5 + hit * 0.6, 0, 1) * clamp(pr[3], 0.5, 1.2));
        const s = (p.k === "o" ? 1.6 : 1.15) * pr[3] * dpr * (1 + hit);
        ctx.fillRect(pr[0], pr[1], s, s);
      }
      ctx.strokeStyle = rgba(ac, 0.85); ctx.lineWidth = 1.2 * dpr; ctx.font = `${10 * dpr}px "JetBrains Mono", monospace`;
      pts.boxes.forEach((b, i) => {
        const xs = [b.x - b.w / 2 - 0.02, b.x + b.w / 2 + 0.02], ys = [b.y, b.y - b.h - 0.03], zs = [b.z - b.d / 2 - 0.02, b.z + b.d / 2 + 0.02], C = [];
        for (const x of xs) for (const y of ys) for (const z of zs) C.push(project(x, y, z, cam, W, H * 1.08, R));
        ctx.beginPath(); for (const [a, b2] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) { ctx.moveTo(C[a][0], C[a][1]); ctx.lineTo(C[b2][0], C[b2][1]); } ctx.stroke();
        const top = C.reduce((m, c) => (c[1] < m[1] ? c : m));
        ctx.fillStyle = rgba(ac, 1); ctx.fillRect(top[0] - 2 * dpr, top[1] - 16 * dpr, 70 * dpr, 13 * dpr);
        ctx.fillStyle = theme() === "light" ? "#fff" : "#021317"; ctx.fillText(`car  ${(0.91 + i * 0.03).toFixed(2)}`, top[0] + 2 * dpr, top[1] - 6 * dpr);
      });
      // ego vehicle
      const ego = project(0, 0.32, 0, cam, W, H * 1.08, R);
      ctx.fillStyle = rgba(fg, 0.9); ctx.beginPath(); ctx.arc(ego[0], ego[1], 3 * dpr, 0, 7); ctx.fill();
      frameN++;
      if (stat && frameN % 6 === 0) stat.innerHTML = `frame ${String(Math.floor(t * 10) % 4541).padStart(6, "0")} · seq 08<br><b style="color:rgb(var(--pa-rgb))">261 fps</b> spiking inference`;
    });
  }

  /* =======================================================================
     PROJECT: HELIX — V2X intersection with geofenced preemption
     ======================================================================= */
  function V2X(cv, stat) {
    const ctx = cv.getContext("2d");
    const gps = [], trail = [];
    let state = "idle", lastSRM = 0, srms = [];
    const cars = [0.1, 0.45, 0.8].map((s) => ({ s, v: 0 }));
    register(cv, (t, dt) => {
      const { w: W, h: H, dpr } = fit(cv), ac = accentOf("v2x"), fg = fgRGB();
      const S = Math.min(W, H), cx = W / 2, cy = H / 2, road = S * 0.09, gR = S * 0.24;
      ctx.clearRect(0, 0, W, H);
      // city grid
      ctx.strokeStyle = rgba(fg, 0.05); ctx.lineWidth = 1 * dpr;
      for (let x = (cx % (S / 6)); x < W; x += S / 6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = (cy % (S / 6)); y < H; y += S / 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      // roads
      ctx.fillStyle = rgba(fg, 0.06); ctx.fillRect(0, cy - road / 2, W, road); ctx.fillRect(cx - road / 2, 0, road, H);
      ctx.strokeStyle = rgba(fg, 0.25); ctx.setLineDash([8 * dpr, 8 * dpr]);
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(cx - road / 2, cy); ctx.moveTo(cx + road / 2, cy); ctx.lineTo(W, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, cy - road / 2); ctx.moveTo(cx, cy + road / 2); ctx.lineTo(cx, H); ctx.stroke(); ctx.setLineDash([]);
      // ambulance position (loops left → right on the eastbound lane)
      const period = 8.5, ph = (t % period) / period, ax = lerp(-0.08 * W, W * 1.08, ph), ay = cy + road * 0.25;
      const dist = Math.abs(ax - cx), approaching = ax < cx + road / 2, inFence = dist < gR && approaching;
      const prevState = state;
      state = inFence ? "granted" : ax > cx + road / 2 && dist < gR ? "clearing" : "idle";
      // geofence
      ctx.strokeStyle = rgba(ac, inFence ? 0.9 : 0.4); ctx.lineWidth = 1.3 * dpr; ctx.setLineDash([5 * dpr, 6 * dpr]);
      ctx.beginPath(); ctx.arc(cx, cy, gR, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (inFence) { ctx.fillStyle = rgba(ac, 0.05); ctx.beginPath(); ctx.arc(cx, cy, gR, 0, 7); ctx.fill(); }
      ctx.font = `${10 * dpr}px "JetBrains Mono", monospace`; ctx.fillStyle = rgba(ac, 0.8); ctx.fillText("geofence · 150 m", cx + gR * 0.72, cy - gR * 0.75);
      // signal phase: normal 3.5s cycle, preempted when ambulance in fence
      const normalEW = Math.floor(t / 3.5) % 2 === 0;
      const ewGreen = state !== "idle" ? true : normalEW;
      // RSU + signals
      const rx = cx + road * 0.9, ry = cy - road * 0.9;
      ctx.fillStyle = rgba(fg, 0.85); ctx.fillRect(rx - 4 * dpr, ry - 4 * dpr, 8 * dpr, 8 * dpr);
      ctx.fillStyle = rgba(fg, 0.5); ctx.fillText("RSU", rx + 8 * dpr, ry + 3 * dpr);
      const light = (x, y, green) => { ctx.fillStyle = green ? "#34d399" : "#f87171"; ctx.beginPath(); ctx.arc(x, y, 4 * dpr, 0, 7); ctx.fill(); ctx.fillStyle = green ? "rgba(52,211,153,.18)" : "rgba(248,113,113,.18)"; ctx.beginPath(); ctx.arc(x, y, 10 * dpr, 0, 7); ctx.fill(); };
      light(cx - road * 0.75, cy + road * 0.75, ewGreen); light(cx + road * 0.75, cy - road * 0.75, ewGreen);
      light(cx - road * 0.75, cy - road * 0.75, !ewGreen); light(cx + road * 0.75, cy + road * 0.75, !ewGreen);
      // cross traffic (southbound), stops at red
      cars.forEach((c, i) => {
        const y = c.s * H, stopY = cy - road * 0.5 - 14 * dpr - i * 0;
        const ahead = cars.filter((o) => o !== c && o.s > c.s && (o.s - c.s) * H < 26 * dpr).length;
        const mustStop = ewGreen &&y < stopY && y > stopY - 30 * dpr;
        const target = mustStop || ahead ? 0 : 0.11;
        c.v += (target - c.v) * 0.12; c.s += c.v * dt; if (c.s > 1.1) c.s = -0.1;
        ctx.fillStyle = rgba(fg, 0.55); roundRect(ctx, cx - road * 0.25 - 6 * dpr, y - 10 * dpr, 12 * dpr, 20 * dpr, 3 * dpr); ctx.fill();
      });
      // EKF: noisy GPS vs fused estimate
      if (Math.random() < 0.25) gps.push([ax + gauss() * S * 0.02, ay + gauss() * S * 0.02, t]);
      while (gps.length && t - gps[0][2] > 1.2) gps.shift();
      trail.push([ax, ay + Math.sin(t * 3) * 1.5 * dpr]); if (trail.length > 50) trail.shift();
      if (ph < 0.02) { trail.length = 0; gps.length = 0; }
      gps.forEach((g) => { ctx.fillStyle = rgba(fg, 0.35 * (1 - (t - g[2]) / 1.2)); ctx.beginPath(); ctx.arc(g[0], g[1], 1.8 * dpr, 0, 7); ctx.fill(); });
      ctx.strokeStyle = rgba(ac, 0.7); ctx.lineWidth = 2 * dpr; ctx.beginPath(); trail.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
      // BSM pulse (10 Hz feel) + SRM to RSU
      const bp = (t * 2) % 1; ctx.strokeStyle = rgba(ac, 0.35 * (1 - bp)); ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.arc(ax, ay, (8 + bp * 30) * dpr, 0, 7); ctx.stroke();
      if (inFence && t - lastSRM > 0.7) { srms.push({ t0: t, x: ax, y: ay }); lastSRM = t; }
      srms = srms.filter((m) => t - m.t0 < 0.7);
      srms.forEach((m) => { const f = (t - m.t0) / 0.7, x = lerp(m.x, rx, f), y = lerp(m.y, ry, f); ctx.fillStyle = rgba(ac, 1 - f * 0.5); ctx.fillRect(x - 3 * dpr, y - 3 * dpr, 6 * dpr, 6 * dpr); });
      // ambulance
      ctx.fillStyle = rgba(ac, 1); roundRect(ctx, ax - 13 * dpr, ay - 7 * dpr, 26 * dpr, 14 * dpr, 3 * dpr); ctx.fill();
      ctx.fillStyle = Math.sin(t * 18) > 0 ? "#f87171" : "#60a5fa"; ctx.fillRect(ax - 3 * dpr, ay - 2 * dpr, 6 * dpr, 4 * dpr);
      if (stat && (prevState !== state || !stat.textContent)) {
        stat.innerHTML = state === "granted" ? `SRM → RSU · <b style="color:rgb(var(--pa-rgb))">preempt GRANTED</b><br>EKF fused · BSM 10 Hz`
          : state === "clearing" ? `intersection cleared<br>restoring signal plan`
          : `BSM 10 Hz · approaching<br>signal plan: normal`;
      }
    });
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* =======================================================================
     PROJECT: FedRare — federated rounds with encrypted aggregation
     ======================================================================= */
  function Federated(cv, stat) {
    const ctx = cv.getContext("2d");
    let round = 1, acc = [[0, 0.5, 0.5]], lastRound = 0;
    const dots = Array.from({ length: 4 }, () => Array.from({ length: 9 }, () => [Math.random(), Math.random(), Math.random() * 6]));
    register(cv, (t, dt) => {
      const { w: W, h: H, dpr } = fit(cv), ac = accentOf("privacy"), fg = fgRGB();
      ctx.clearRect(0, 0, W, H);
      const S = Math.min(W, H), sx = W / 2, sy = H * 0.44, box = S * 0.12;
      const hosp = [[W * 0.18, H * 0.2], [W * 0.82, H * 0.2], [W * 0.18, H * 0.68], [W * 0.82, H * 0.68]];
      const RT = 4.2, ph = (t % RT) / RT, r = Math.floor(t / RT);
      if (r !== lastRound) {
        lastRound = r; round++;
        if (round > 14) { round = 1; acc = [[0, 0.5, 0.5]]; }
        const p = 0.92 - 0.42 * Math.exp(-round / 2.6), e = p - 0.012 - Math.random() * 0.01;
        acc.push([round, p, e]);
      }
      ctx.font = `${10 * dpr}px "JetBrains Mono", monospace`;
      // links
      ctx.setLineDash([3 * dpr, 6 * dpr]); ctx.strokeStyle = rgba(fg, 0.15); ctx.lineWidth = 1 * dpr;
      hosp.forEach((h) => { ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(sx, sy); ctx.stroke(); }); ctx.setLineDash([]);
      // hospitals
      hosp.forEach((h, i) => {
        const training = ph < 0.3;
        ctx.fillStyle = rgba(fg, 0.04); ctx.strokeStyle = rgba(training ? ac : fg, training ? 0.8 : 0.25); ctx.lineWidth = 1.2 * dpr;
        roundRect(ctx, h[0] - box / 2, h[1] - box / 2, box, box, 8 * dpr); ctx.fill(); ctx.stroke();
        // local records (never leave the box)
        dots[i].forEach((d) => { const x = h[0] - box / 2 + 8 * dpr + ((d[0] + Math.sin(t + d[2]) * 0.05) % 1) * (box - 16 * dpr), y = h[1] - box / 2 + 8 * dpr + ((d[1] + Math.cos(t * 0.8 + d[2]) * 0.05) % 1) * (box - 16 * dpr); ctx.fillStyle = rgba(fg, 0.45); ctx.fillRect(x, y, 2 * dpr, 2 * dpr); });
        ctx.strokeStyle = rgba(ac, 0.9); ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(h[0] - 5 * dpr, h[1]); ctx.lineTo(h[0] + 5 * dpr, h[1]); ctx.moveTo(h[0], h[1] - 5 * dpr); ctx.lineTo(h[0], h[1] + 5 * dpr); ctx.stroke();
        if (training) { ctx.strokeStyle = rgba(ac, 0.9); ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(h[0], h[1], box * 0.7, -Math.PI / 2, -Math.PI / 2 + (ph / 0.3) * Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = rgba(fg, 0.55); ctx.textAlign = "center"; ctx.fillText(`hospital_${"ABCD"[i]}`, h[0], h[1] + box / 2 + 16 * dpr); ctx.textAlign = "left";
      });
      // encrypted updates → server
      if (ph >= 0.3 && ph < 0.55) {
        const f = (ph - 0.3) / 0.25;
        hosp.forEach((h) => { const e = 1 - Math.pow(1 - f, 2), x = lerp(h[0], sx, e), y = lerp(h[1], sy, e); ctx.fillStyle = rgba(ac, 1); ctx.fillRect(x - 5 * dpr, y - 4 * dpr, 10 * dpr, 8 * dpr); ctx.strokeStyle = rgba(ac, 1); ctx.lineWidth = 1.4 * dpr; ctx.beginPath(); ctx.arc(x, y - 4 * dpr, 3 * dpr, Math.PI, 0); ctx.stroke(); });
      }
      // global model ← server
      if (ph >= 0.75) {
        const f = (ph - 0.75) / 0.25;
        hosp.forEach((h) => { const x = lerp(sx, h[0], f), y = lerp(sy, h[1], f); ctx.strokeStyle = rgba(ac, 1 - f * 0.4); ctx.lineWidth = 1.5 * dpr; ctx.beginPath(); ctx.arc(x, y, 5 * dpr, 0, 7); ctx.stroke(); });
      }
      // server
      const agg = ph >= 0.55 && ph < 0.75;
      ctx.fillStyle = rgba(ac, agg ? 0.16 : 0.08); ctx.beginPath(); ctx.arc(sx, sy, S * 0.09, 0, 7); ctx.fill();
      ctx.strokeStyle = rgba(ac, 0.8); ctx.lineWidth = 1.5 * dpr;
      if (agg) { ctx.beginPath(); ctx.arc(sx, sy, S * 0.11, t * 4, t * 4 + Math.PI * 1.3); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(sx, sy, S * 0.09, 0, 7); ctx.stroke();
      const z = 8 * dpr; ctx.strokeStyle = rgba(fg, 0.9); ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.arc(sx, sy - z * 0.5, z * 0.6, Math.PI, 0); ctx.stroke(); ctx.fillStyle = rgba(ac, 1); ctx.fillRect(sx - z * 0.9, sy - z * 0.5, z * 1.8, z * 1.4);
      ctx.fillStyle = rgba(fg, 0.7); ctx.textAlign = "center"; ctx.fillText(agg ? "Σ Enc(wᵢ) · HomomorphicFedAvg" : "server sees ciphertext only", sx, sy + S * 0.09 + 18 * dpr); ctx.textAlign = "left";
      // accuracy chart
      const cx0 = W * 0.3, cx1 = W * 0.7, cy0 = H * 0.94, cy1 = H * 0.8;
      ctx.strokeStyle = rgba(fg, 0.15); ctx.lineWidth = 1 * dpr; ctx.beginPath(); ctx.moveTo(cx0, cy1); ctx.lineTo(cx0, cy0); ctx.lineTo(cx1, cy0); ctx.stroke();
      const X = (r2) => lerp(cx0, cx1, r2 / 14), Y = (a) => lerp(cy0, cy1, (a - 0.5) / 0.45);
      ctx.strokeStyle = rgba(fg, 0.45); ctx.beginPath(); acc.forEach((a, i) => (i ? ctx.lineTo(X(a[0]), Y(a[1])) : ctx.moveTo(X(a[0]), Y(a[1])))); ctx.stroke();
      ctx.strokeStyle = rgba(ac, 1); ctx.lineWidth = 1.6 * dpr; ctx.beginPath(); acc.forEach((a, i) => (i ? ctx.lineTo(X(a[0]), Y(a[2])) : ctx.moveTo(X(a[0]), Y(a[2])))); ctx.stroke();
      ctx.font = `${9 * dpr}px "JetBrains Mono", monospace`; ctx.fillStyle = rgba(fg, 0.5); ctx.fillText("plain", cx1 + 6 * dpr, Y(acc[acc.length - 1][1])); ctx.fillStyle = rgba(ac, 1); ctx.fillText("ckks", cx1 + 6 * dpr, Y(acc[acc.length - 1][2]) + 10 * dpr);
      if (stat) { const a = acc[acc.length - 1]; stat.innerHTML = `round ${String(round).padStart(2, "0")} · ${["local training", "encrypting updates", "aggregating", "broadcasting"][ph < 0.3 ? 0 : ph < 0.55 ? 1 : ph < 0.75 ? 2 : 3]}<br>acc <b style="color:rgb(var(--pa-rgb))">${(a[2] * 100).toFixed(1)}%</b> encrypted`; }
    });
  }

  /* =======================================================================
     Footer raster
     ======================================================================= */
  // ticks: [age in css px from the right edge, row]
  function drawRaster(cv, ctx, ticks, rows, ac, alpha) {
    const { w: W, h: H, dpr } = fit(cv), rh = H / rows;
    while (ticks.length && ticks[0][0] * dpr > W) ticks.shift();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = rgba(ac, alpha);
    for (const [x, k] of ticks) ctx.fillRect(W - x * dpr - dpr * 1.2, k * rh + rh * 0.2, Math.max(1, dpr * 1.2), rh * 0.6);
  }
  function Raster(cv) {
    const ctx = cv.getContext("2d"), rows = 16, ticks = []; let n = 0, burst = 0;
    register(cv, () => {
      if (n++ % 2) return;
      ticks.forEach((tk) => (tk[0] += 1.5));
      if (Math.random() < 0.01) burst = 18;
      for (let k = 0; k < rows; k++) if (Math.random() < (burst > 0 ? 0.35 : 0.03)) ticks.push([0, k]);
      if (burst > 0) burst--;
      drawRaster(cv, ctx, ticks, rows, accentOf(), 0.55);
    });
  }

  window.Viz = { boot, Hero, PointCloud, V2X, Federated, Raster, accentOf, ACC };
})();
