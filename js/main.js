/* =========================================================================
   main.js — renders content.js into the page and wires up interactions.
   You normally don't need to edit this file; edit js/content.js instead.
   ========================================================================= */
(() => {
  const S = window.SITE, P = S.profile;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const ICONS = {
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3"/><path d="M12 5v2M12 17v2M5 12h2M17 12h2"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    pulse: '<path d="M2 12h4l2-6 4 12 3-9 2 3h5"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    code: '<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 4l-4 16"/>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
    gh: '<use href="#gh"/>',
    file: '<path d="M14 3H6v18h12V7zM14 3v4h4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
  };
  const icon = (n, cls = "") => `<svg viewBox="0 0 24 24" class="${n === "gh" ? "fill " : ""}${cls}">${ICONS[n] || ""}</svg>`;

  /* ---------------- simple bindings ---------------- */
  $$("[data-bind]").forEach((el) => { const v = P[el.dataset.bind]; if (v != null) el.textContent = v; });
  $$("[data-link]").forEach((el) => { const v = P[el.dataset.link]; if (v) el.href = v; });
  $$("[data-src]").forEach((el) => { el.src = P[el.dataset.src]; });
  $("#year").textContent = new Date().getFullYear();
  $("#footNote").textContent = S.footer.note;

  /* ---------------- hero ---------------- */
  {
    const v = P.verbs.map((w, i) => `<span class="verb" data-i="${i}">${esc(w)}</span>`);
    const list = v.length > 1 ? v.slice(0, -1).join(", ") + ", and " + v[v.length - 1] : v[0];
    $("#heroLine").innerHTML = `${esc(P.lineStart)} ${list}.`;
  }
  const verbs = $$(".hero-line .verb");
  let vi = 0;
  setInterval(() => { verbs.forEach((v, i) => v.classList.toggle("lit", i === vi)); vi = (vi + 1) % verbs.length; }, 1600);

  // typing role
  (function typeRoles() {
    const el = $("#roleType"); let r = 0, c = 0, del = false;
    const tick = () => {
      const word = P.roles[r];
      el.textContent = word.slice(0, c);
      if (!del && c < word.length) { c++; setTimeout(tick, 45 + Math.random() * 40); }
      else if (!del) { del = true; setTimeout(tick, 2200); }
      else if (c > 0) { c--; setTimeout(tick, 22); }
      else { del = false; r = (r + 1) % P.roles.length; setTimeout(tick, 300); }
    };
    if (reduce) el.textContent = P.roles[0]; else tick();
  })();

  // local time
  const clock = () => { try { $("#localTime").textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: P.timezone }).format(new Date()) + " IST"; } catch (e) {} };
  clock(); setInterval(clock, 20000);

  /* ---------------- modes (site retune) ---------------- */
  let hero = null, autoCycle = true, cycleT0 = performance.now(), CYCLE = 9000;
  const modesEl = $("#modes");
  modesEl.innerHTML = S.modes.map((m) => `<button class="mode" role="radio" aria-checked="false" data-mode="${m.id}">${icon(m.icon)}<span>${esc(m.label)}</span><i class="cyc"></i></button>`).join("");
  function setMode(id, user) {
    root.dataset.mode = id;
    $$(".mode").forEach((b) => b.setAttribute("aria-checked", b.dataset.mode === id));
    const m = S.modes.find((x) => x.id === id);
    const cap = $("#modeCaption"); cap.style.opacity = 0; setTimeout(() => { cap.textContent = m.caption; cap.style.opacity = 1; }, 180);
    if (hero) hero.setMode(id);
    cycleT0 = performance.now();
    if (user && autoCycle) toggleCycle(false);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue("--bg").trim();
  }
  function toggleCycle(on) { autoCycle = on; const b = $("#autoCycle"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); cycleT0 = performance.now(); }
  modesEl.addEventListener("click", (e) => { const b = e.target.closest(".mode"); if (b) setMode(b.dataset.mode, true); });
  $("#autoCycle").addEventListener("click", () => toggleCycle(!autoCycle));
  (function cycleLoop() {
    const active = $(".mode[aria-checked=true] .cyc");
    const p = Math.min(1, (performance.now() - cycleT0) / CYCLE);
    $$(".mode .cyc").forEach((c) => (c.style.width = c === active && autoCycle ? p * 100 + "%" : "0"));
    if (autoCycle && p >= 1 && !reduce) {
      const heroVisible = window.scrollY < innerHeight * 0.8;
      if (heroVisible) { const i = S.modes.findIndex((m) => m.id === root.dataset.mode); setMode(S.modes[(i + 1) % S.modes.length].id); }
      else cycleT0 = performance.now();
    }
    requestAnimationFrame(cycleLoop);
  })();

  /* ---------------- marquee ---------------- */
  const mq = S.marquee.map((t) => `<span>${esc(t)}</span>`).join("");
  $("#marquee1").innerHTML = mq + mq;
  const mq2 = [...S.marquee].reverse().map((t) => `<span>${esc(t)}</span>`).join("");
  $("#marquee2").innerHTML = mq2 + mq2;

  /* ---------------- about ---------------- */
  $("#aboutText").innerHTML = S.about.paragraphs.map((p) => `<p>${p}</p>`).join("");
  $("#aboutQuote").textContent = S.about.quote;
  $("#capGrid").innerHTML = S.about.capabilities.map((c, i) => `<div class="cap card reveal" style="--d:${i * 0.07}s"><div class="ic">${icon(c.icon)}</div><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p></div>`).join("");
  $("#nowList").innerHTML = S.about.now.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("") + `<div><b>$</b><span><span class="caret" style="height:.9em;width:7px"></span></span></div>`;
  const E = S.about.education;
  $("#edu").innerHTML = `<div class="seal">M</div><div><h4>${esc(E.school)}</h4><p>${esc(E.degree)} · ${esc(E.years)}</p></div><div class="score"><b>${esc(E.score.replace(/[^\d.]/g, ""))}</b><span class="mono muted small">CGPA</span></div>`;
  $("#detToggle").addEventListener("click", (e) => { const p = $("#portrait"); p.classList.toggle("no-det"); const on = !p.classList.contains("no-det"); e.currentTarget.classList.toggle("on", on); e.currentTarget.setAttribute("aria-pressed", on); });

  /* ---------------- journey ---------------- */
  const tl = $("#timeline");
  tl.insertAdjacentHTML("beforeend", S.journey.map((j) => `<li class="tl-item reveal${j.now ? " now" : ""}"><span class="node"></span><span class="tl-when mono">${esc(j.when)}</span><h4>${esc(j.title)}</h4><p>${esc(j.text)}</p></li>`).join(""));

  /* ---------------- projects ---------------- */
  const accRGB = (mode) => window.Viz.ACC[root.dataset.theme === "light" ? "light" : "dark"][mode].join(",");
  $("#projects").innerHTML = S.projects.map((p, i) => `
    <article class="project card reveal" data-mode="${p.mode}" id="p-${p.id}" style="--pa-rgb:${accRGB(p.mode)}">
      <div class="p-visual" data-viz="${p.viz}">
        <div class="vlabel mono"><b>●</b> live · ${esc(p.viz === "pipeline" ? "click any stage" : p.viz === "pointcloud" ? "drag to orbit" : "simulation")}</div>
        <div class="vstat mono"></div>
      </div>
      <div class="p-body">
        <div class="p-top mono"><span class="p-cat">${esc(p.category)}</span><span>${String(i + 1).padStart(2, "0")} / ${String(S.projects.length).padStart(2, "0")}</span></div>
        <h3>${esc(p.title)}</h3>
        <p class="p-kicker serif">${esc(p.kicker)}</p>
        ${p.award ? `<a class="p-award mono" ${p.awardLink ? `href="${p.awardLink}" target="_blank" rel="noopener"` : ""}>${icon("trophy")}${esc(p.award)}</a>` : ""}
        <p class="p-text">${esc(p.text)}</p>
        <ul class="p-bullets">${p.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
        <div class="p-metrics">${p.metrics.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join("")}</div>
        <div class="tags" style="margin-bottom:22px">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="p-foot">
          <span class="p-status mono"><span class="dot-live"></span>${esc(p.status)}</span>
          <a class="repo-btn" href="${p.repo}" target="_blank" rel="noopener">${icon("gh")} View code ${icon("arrow")}</a>
        </div>
      </div>
    </article>`).join("");
  const refreshProjectAccents = () => $$(".project").forEach((el) => el.style.setProperty("--pa-rgb", accRGB(el.dataset.mode)));

  // FinRAG pipeline (DOM)
  function Pipeline(host, stat) {
    const stages = [
      ["Query", "user question", "“What drove Apple’s FY24 services revenue?”"],
      ["BM25 · sparse", "keyword", "BM25 finds exact terms: ‘services’, ‘net sales’, ‘FY2024’."],
      ["BGE + FAISS · dense", "semantic", "Dense retrieval finds paraphrases the keywords miss."],
      ["RRF fusion", "40 cand.", "Reciprocal-rank fusion merges both lists into 40 candidates."],
      ["Cross-encoder rerank", "40 → 6", "A cross-encoder scores each (query, passage) pair and keeps the best 6."],
      ["Grade context", "LangGraph", "The graph asks: is this evidence actually sufficient?"],
      ["Rewrite & re-retrieve", "on low conf.", "Low confidence → rewrite the query and retrieve again (corrective loop)."],
      ["Generate · Gemini", "grounded", "The answer is generated only from the reranked evidence."],
      ["Verify & cite", "RAGAS", "Claims are checked against sources; citations attached: [10-K, p.42]."],
    ];
    const pipe = document.createElement("div"); pipe.className = "pipe";
    const node = (i) => `<button class="pnode${i === 6 ? " loop" : ""}" data-i="${i}"><span class="n">${i + 1}</span>${stages[i][0]}<small>${stages[i][1]}</small></button>`;
    pipe.innerHTML = `<div class="pipe-row">${node(0)}</div><div class="pipe-split">${node(1)}${node(2)}</div>` + [3, 4, 5, 6, 7, 8].map((i) => `<div class="pipe-row">${node(i)}</div>`).join("");
    host.appendChild(pipe);
    const info = document.createElement("div"); info.className = "pipe-info mono";
    info.innerHTML = `<span class="desc"></span><span class="pipe-ctrl"><span class="stage-n">1 / 9</span><button class="chip-btn on" data-act="pause">pause</button></span>`;
    host.appendChild(info);
    const nodes = $$(".pnode", pipe), desc = $(".desc", info), sn = $(".stage-n", info), pbtn = $('[data-act="pause"]', info);
    let cur = 0, playing = true, timer = null, visits = 0;
    const MS = 1800; pipe.style.setProperty("--stage-ms", MS + "ms");
    function show(i) {
      cur = i;
      const par = i === 1 || i === 2; // sparse + dense run in parallel
      nodes.forEach((n) => { const k = +n.dataset.i; n.classList.toggle("active", k === i || (par && (k === 1 || k === 2))); n.classList.toggle("done", k < i && !(par && k === 1)); });
      desc.textContent = stages[i][2]; sn.textContent = `${i + 1} / ${stages.length}`;
      if (stat) stat.textContent = "";
    }
    function next() {
      let n = cur + 1;
      if (cur === 1) n = 3; // sparse+dense run in parallel
      if (cur === 5) n = visits++ % 2 === 0 ? 6 : 7; // sometimes the loop fires
      if (cur === 6) n = 1; // re-retrieve
      if (n >= stages.length) n = 0;
      show(n);
    }
    function play() { clearInterval(timer); if (playing) timer = setInterval(next, MS); }
    pipe.addEventListener("click", (e) => { const b = e.target.closest(".pnode"); if (!b) return; show(+b.dataset.i); playing = false; pbtn.textContent = "play"; pbtn.classList.remove("on"); play(); });
    pbtn.addEventListener("click", () => { playing = !playing; pbtn.textContent = playing ? "pause" : "play"; pbtn.classList.toggle("on", playing); play(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); else clearInterval(timer); }).observe(host);
    show(0);
  }
  $$(".p-visual").forEach((v) => {
    const kind = v.dataset.viz, stat = $(".vstat", v);
    if (kind === "pipeline") return Pipeline(v, stat);
    const cv = document.createElement("canvas"); v.prepend(cv);
    if (kind === "pointcloud") window.Viz.PointCloud(cv, stat);
    if (kind === "v2x") window.Viz.V2X(cv, stat);
    if (kind === "federated") window.Viz.Federated(cv, stat);
  });

  $("#builds").innerHTML = S.builds.map((b, i) => `<a class="build card reveal" style="--d:${(i % 3) * 0.06}s" href="${b.repo}" target="_blank" rel="noopener"><div class="build-top mono"><span>${b.tags.map(esc).join(" · ")}</span><span class="arrow">${icon("arrow")}</span></div><h4>${esc(b.title)}</h4><p>${esc(b.text)}</p></a>`).join("");

  /* ---------------- research ---------------- */
  $("#papers").innerHTML = S.research.map((r, i) => `<article class="paper card reveal${r.status === "Presented" ? " presented" : ""}" style="--d:${i * 0.08}s"><div class="paper-top"><span class="venue mono">${esc(r.venue)}</span><span class="pstatus">${esc(r.status)}</span></div><h4>${esc(r.title)}</h4><div class="lines"></div><p>${esc(r.text)}</p>${r.link ? `<a class="link-arrow mono" href="${r.link}" target="_blank" rel="noopener">${esc(r.linkLabel)} →</a>` : `<span class="mono muted small">in progress</span>`}</article>`).join("");

  /* ---------------- approach ---------------- */
  const steps = $("#steps"), panel = $("#stepPanel"), bar = $("#stepBar");
  steps.innerHTML = S.approach.map((a, i) => `<button class="step" role="tab" aria-selected="false" data-i="${i}"><span class="num">0${i + 1}</span><span class="t">${esc(a.title)}</span></button>`).join("");
  let stepI = 0, stepT0 = 0, stepAuto = true; const STEP_MS = 6000;
  function showStep(i) {
    stepI = i; stepT0 = performance.now();
    $$(".step", steps).forEach((b, k) => b.setAttribute("aria-selected", k === i));
    const a = S.approach[i];
    panel.innerHTML = `<div class="big">0${i + 1}</div><div><h4>${esc(a.title)}</h4><p>${esc(a.text)}</p></div><div class="ex"><span class="mono">in practice</span>${esc(a.example)}</div>`;
  }
  steps.addEventListener("click", (e) => { const b = e.target.closest(".step"); if (b) { stepAuto = false; showStep(+b.dataset.i); bar.style.width = "100%"; } });
  let approachVisible = false;
  new IntersectionObserver(([e]) => { approachVisible = e.isIntersecting; stepT0 = performance.now(); }).observe($(".approach"));
  (function stepLoop() {
    if (stepAuto && approachVisible && !reduce) {
      const p = (performance.now() - stepT0) / STEP_MS; bar.style.width = Math.min(100, p * 100) + "%";
      if (p >= 1) showStep((stepI + 1) % S.approach.length);
    }
    requestAnimationFrame(stepLoop);
  })();
  showStep(0);

  /* ---------------- skills ---------------- */
  const LV = { 3: "core · daily driver", 2: "proficient · shipped with it", 1: "familiar · used in projects" };
  $("#skillGrid").innerHTML = S.skills.map((g, i) => `<div class="skill-card card reveal" style="--d:${(i % 3) * 0.06}s"><h4>${icon(g.icon)}${esc(g.group)}</h4><div class="skill-list">${g.items.map(([n, l]) => `<span class="skill" data-level="${l}"><i class="lv lv${l}"></i>${esc(n)}<span class="tip">${LV[l]}</span></span>`).join("")}</div></div>`).join("");
  $("#skillFilters").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#skillFilters button").forEach((x) => x.classList.toggle("active", x === b));
    const L = +b.dataset.level;
    $$(".skill").forEach((s) => s.classList.toggle("dim", L && +s.dataset.level !== L));
  });

  /* ---------------- recognition ---------------- */
  $("#stats").innerHTML = S.recognition.stats.map((s) => `<div class="stat"><b><span class="count" data-to="${s.value}" data-dec="${s.decimals || 0}">0</span><span class="suf">${esc(s.suffix)}</span></b><span>${esc(s.label)}</span></div>`).join("");
  const F = S.recognition.featured;
  if (F) $("#stats").insertAdjacentHTML("beforebegin", `
    <article class="award-feature card reveal">
      <div class="af-rank serif">${esc(F.rank)}<span class="af-trophy">${icon("trophy")}</span></div>
      <div class="af-body">
        <span class="badge mono">${esc(F.badge)}</span>
        <h3>${esc(F.title)}</h3>
        <p>${esc(F.text)}</p>
        <div class="af-meta mono"><span>${esc(F.meta)}</span>${F.team ? `<span>${esc(F.team)}</span>` : ""}</div>
      </div>
      ${F.link ? `<a class="repo-btn af-link" href="${F.link}" target="_blank" rel="noopener">${esc(F.linkLabel || "Read more")} ${icon("arrow")}</a>` : ""}
    </article>`);
  $("#awards").innerHTML = S.recognition.items.map((a, i) => `<div class="award card reveal${a.highlight ? " hl" : ""}" style="--d:${(i % 3) * 0.06}s"><span class="badge">${esc(a.badge)}</span><h4>${esc(a.title)}</h4><p>${esc(a.text)}</p></div>`).join("");
  function countUp(el) {
    const to = +el.dataset.to, dec = +el.dataset.dec, t0 = performance.now(), D = 1400;
    const f = (now) => { const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 4); el.textContent = (to * e).toFixed(dec); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { $$(".count", e.target).forEach(countUp); o.unobserve(e.target); } }), { threshold: 0.4 }).observe($("#stats"));

  /* ---------------- github (live) ---------------- */
  const LANG = { Python: "#3572A5", "Jupyter Notebook": "#DA5B0B", TypeScript: "#3178c6", HTML: "#e34c26", JavaScript: "#f1e05a", C: "#8a8a8a", Shell: "#89e051", Java: "#b07219" };
  const ago = (d) => { const s = (Date.now() - new Date(d)) / 1000; if (s < 3600) return Math.max(1, Math.floor(s / 60)) + "m ago"; if (s < 86400) return Math.floor(s / 3600) + "h ago"; if (s < 86400 * 30) return Math.floor(s / 86400) + "d ago"; if (s < 86400 * 365) return Math.floor(s / 86400 / 30) + "mo ago"; return Math.floor(s / 86400 / 365) + "y ago"; };
  async function gh(path) {
    const k = "gh:" + path, c = sessionStorage.getItem(k);
    if (c) { const { t, d } = JSON.parse(c); if (Date.now() - t < 10 * 60e3) return d; }
    const r = await fetch("https://api.github.com/" + path, { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json(); sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); return d;
  }
  async function loadGitHub() {
    const u = P.githubUser;
    try {
      const [user, repos] = await Promise.all([gh(`users/${u}`), gh(`users/${u}/repos?per_page=100&sort=pushed`)]);
      const meta = [u.toLowerCase(), `${u.toLowerCase()}.github.io`];
      const own = repos.filter((r) => !r.fork && !meta.includes(r.name.toLowerCase()));
      const langs = {}; own.forEach((r) => { if (r.language) langs[r.language] = (langs[r.language] || 0) + 1; });
      $("#ghStats").innerHTML = [[user.public_repos, "public repos"], [own.length, "original builds"], [Object.keys(langs).length, "languages"]].map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join("");
      const tot = Object.values(langs).reduce((a, b) => a + b, 0), sorted = Object.entries(langs).sort((a, b) => b[1] - a[1]);
      $("#langBar").innerHTML = sorted.map(([l, n]) => `<span title="${esc(l)} · ${n}" style="flex-grow:${n};background:${LANG[l] || "#888"}"></span>`).join("");
      $("#langLegend").innerHTML = sorted.map(([l, n]) => `<span><i style="background:${LANG[l] || "#888"}"></i>${esc(l)} <span class="muted">${Math.round((n / tot) * 100)}%</span></span>`).join("");
      $("#ghLog").innerHTML = own.slice(0, 7).map((r) => `<li><span class="sha">${(r.id.toString(16) + "0000000").slice(0, 7)}</span><a class="msg" href="${r.html_url}" target="_blank" rel="noopener">push → <b>${esc(r.name)}</b> <em>${esc(r.language || "")}</em></a><span class="ago">${ago(r.pushed_at)}</span></li>`).join("");
    } catch (e) {
      $("#ghLog").innerHTML = `<li class="muted">GitHub API is resting (rate limit). <a class="accent" href="${P.github}" target="_blank" rel="noopener">See the profile →</a></li>`;
      $("#ghStats").innerHTML = `<div><b>20+</b><span>public repos</span></div><div><b>4</b><span>flagship systems</span></div><div><b>∞</b><span>experiments</span></div>`;
    }
  }
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { loadGitHub(); o.disconnect(); } }), { rootMargin: "400px" }).observe($("#opensource"));

  /* ---------------- contact ---------------- */
  $("#contactH").innerHTML = `${esc(S.contact.heading)} <em>${esc(S.contact.headingEm)}</em>`;
  $("#contactText").textContent = S.contact.text;
  const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); };
  const copyEmail = () => navigator.clipboard?.writeText(P.email).then(() => toast("✓ email copied: " + P.email), () => (location.href = "mailto:" + P.email));
  $("#copyEmail").addEventListener("click", copyEmail);
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.currentTarget, d = Object.fromEntries(new FormData(f));
    let ok = true;
    ["name", "email", "message"].forEach((k) => { const bad = !d[k] || (k === "email" && !/^\S+@\S+\.\S+$/.test(d[k])); f.elements[k].classList.toggle("invalid", bad); if (bad) ok = false; });
    if (!ok) return toast("Please fill in name, a valid email and a message");
    const body = `${d.message}\n\n— ${d.name} (${d.email})`;
    location.href = `mailto:${P.email}?subject=${encodeURIComponent(d.subject || "Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
    toast("Opening your mail app…");
  });

  /* ---------------- nav: scroll state, active link, burger ---------------- */
  const nav = $("#nav"), prog = $("#progress");
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle("scrolled", y > 20);
    nav.classList.toggle("hide", y > lastY && y > 600 && !$("nav").classList.contains("open"));
    lastY = y;
    prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    // timeline fill
    const tlr = tl.getBoundingClientRect(), fill = clamp((innerHeight * 0.6 - tlr.top) / tlr.height, 0, 1);
    $("#tlFill").style.height = fill * 100 + "%";
    $$(".tl-item", tl).forEach((it) => it.classList.toggle("lit", it.getBoundingClientRect().top < innerHeight * 0.6));
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const links = $$(".nav-links a");
  const navObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => navObs.observe(s));
  const burger = $("#burger"), navEl = $("nav");
  burger.addEventListener("click", () => { const o = !navEl.classList.contains("open"); navEl.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); });
  links.forEach((a) => a.addEventListener("click", () => { navEl.classList.remove("open"); burger.setAttribute("aria-expanded", false); }));

  /* ---------------- theme ---------------- */
  function setTheme(t) {
    root.dataset.theme = t; try { localStorage.setItem("ap-theme", t); } catch (e) {}
    refreshProjectAccents();
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = t === "light" ? "#f6f5f2" : "#0a0b0d";
  }
  $("#themeToggle").addEventListener("click", () => setTheme(root.dataset.theme === "light" ? "dark" : "light"));

  /* ---------------- reveal + scramble ---------------- */
  const scramble = (el) => {
    const final = el.textContent, chars = "!<>-_\\/[]{}—=+*^?#01";
    let f = 0; const total = 22;
    const run = () => { el.textContent = final.split("").map((ch, i) => (ch === " " || i < (f / total) * final.length ? ch : chars[Math.floor(Math.random() * chars.length)])).join(""); if (++f <= total) requestAnimationFrame(run); else el.textContent = final; };
    run();
  };
  const revealObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    $$(".scramble", e.target).forEach((s) => !reduce && scramble(s));
    revealObs.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  function startReveals() {
    $$(".hero .reveal").forEach((el, i) => el.style.setProperty("--d", 0.08 * i + "s"));
    $$(".reveal").forEach((el) => revealObs.observe(el));
  }

  /* ---------------- card spotlight + magnetic buttons ---------------- */
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest?.(".card"); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });
  if (!reduce && matchMedia("(pointer:fine)").matches) $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
    b.addEventListener("pointerleave", () => { b.style.transition = "transform .5s cubic-bezier(.22,1,.36,1)"; b.style.transform = ""; setTimeout(() => (b.style.transition = ""), 500); });
  });

  /* ---------------- command palette ---------------- */
  const cmd = $("#cmd"), cin = $("#cmdInput"), clist = $("#cmdList");
  const go = (id) => () => document.getElementById(id).scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  const COMMANDS = [
    ...["about", "journey", "work", "research", "approach", "skills", "recognition", "opensource", "contact"].map((id) => ({ label: "Go to " + ({ opensource: "Open source", work: "Selected work", approach: "How I build" }[id] || id[0].toUpperCase() + id.slice(1)), icon: "hash", run: go(id), k: "section" })),
    ...S.projects.map((p) => ({ label: "Open project · " + p.title, icon: "arrow", run: () => document.getElementById("p-" + p.id).scrollIntoView({ behavior: "smooth", block: "center" }), k: "project" })),
    ...S.modes.map((m) => ({ label: "Switch domain · " + m.label, icon: m.icon, run: () => { setMode(m.id, true); go("top")(); }, k: "theme" })),
    { label: "Toggle light / dark", icon: "sun", run: () => setTheme(root.dataset.theme === "light" ? "dark" : "light"), k: "T" },
    { label: "Copy email address", icon: "mail", run: copyEmail, k: "E" },
    { label: "Download résumé", icon: "file", run: () => window.open(P.resume, "_blank"), k: "R" },
    { label: "Open GitHub", icon: "gh", run: () => window.open(P.github, "_blank"), k: "G" },
    { label: "Open LinkedIn", icon: "arrow", run: () => window.open(P.linkedin, "_blank"), k: "L" },
  ];
  let sel = 0, filtered = COMMANDS;
  const renderCmd = () => {
    const q = cin.value.toLowerCase().trim();
    filtered = COMMANDS.filter((c) => !q || c.label.toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, filtered.length - 1));
    clist.innerHTML = filtered.map((c, i) => `<li class="${i === sel ? "sel" : ""}" data-i="${i}">${icon(c.icon)}${esc(c.label)}<span class="k">${esc(c.k)}</span></li>`).join("") || `<li class="muted">No matches</li>`;
  };
  const openCmd = () => { cmd.hidden = false; cin.value = ""; sel = 0; renderCmd(); setTimeout(() => cin.focus(), 20); };
  const closeCmd = () => { cmd.hidden = true; };
  const runSel = () => { const c = filtered[sel]; if (c) { closeCmd(); c.run(); } };
  $("#cmdOpen").addEventListener("click", openCmd);
  cmd.addEventListener("click", (e) => { if (e.target === cmd) closeCmd(); const li = e.target.closest("li[data-i]"); if (li) { sel = +li.dataset.i; runSel(); } });
  cin.addEventListener("input", () => { sel = 0; renderCmd(); });
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); cmd.hidden ? openCmd() : closeCmd(); return; }
    if (cmd.hidden) { if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openCmd(); } return; }
    if (e.key === "Escape") closeCmd();
    else if (e.key === "ArrowDown") { sel = (sel + 1) % filtered.length; renderCmd(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = (sel - 1 + filtered.length) % filtered.length; renderCmd(); e.preventDefault(); }
    else if (e.key === "Enter") runSel();
  });
  if (/Mac|iPhone|iPad/.test(navigator.platform) === false) $("#cmdOpen span").textContent = "Ctrl K";

  /* ---------------- boot sequence ---------------- */
  function start() {
    hero = window.Viz.Hero();
    setMode(root.dataset.mode || S.modes[0].id);
    window.Viz.Raster($("#footRaster"));
    startReveals();
  }
  const booted = sessionStorage.getItem("ap-booted") || reduce;
  if (booted) { $("#boot").remove(); start(); }
  else { document.body.classList.add("booting"); window.Viz.boot(start); }

  console.log("%c⚡ Aditya Puntambekar", "font:600 16px system-ui;color:#a78bfa");
  console.log("%cCurious? Good. The source is plain HTML/CSS/JS, so read it on GitHub. Say hi: " + P.email, "color:#888");
})();
