/* Magy Production v6 — prima pagină. Se încarcă după site.js, v4.js și GSAP. Scena 3D vine separat (cam3d.js, sursa în /src). */
(() => {
const M = window.Magy; if (!M) return;
const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => M.VIDEOS.find(v => v.slug === id), adr = M.adr;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EN = (html.lang || "ro").startsWith("en");
const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches;
const motion = html.classList.contains("motion") && window.gsap && window.ScrollTrigger && M.gpu();
if (!motion) html.classList.remove("motion");
else { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

/* ---------- 1. RIG-UL ---------- */
const film = $(".rigwrap"), reel = $(".reel"), zone = { film: false, acts: false, final: false };
const immerse = (k, v) => { zone[k] = v; html.classList.toggle("immersed", Object.values(zone).some(Boolean)); };
$("[data-play]").onclick = () => M.upright.matches ? M.openFeed([M.REEL, ...M.VIDEOS.filter(v => !v.wide)], 0) : M.openVideo(M.SHOW);       // pe telefon: reelul anului, pe tot ecranul, apoi restul clipurilor
/* două clipuri pornite deodată țin toată pagina la 30 de cadre pe secundă; la trecerea dintre scene merge doar clipul celei care ocupă cel puțin jumătate de ecran */
const peste = es => es[es.length - 1].intersectionRatio >= .5;
const roll = () => reel.play().catch(() => {});       // showreelul se încarcă de la primul scroll, nu odată cu pagina
if (!motion && !matchMedia("(prefers-reduced-motion: reduce)").matches) new IntersectionObserver(es => { es[es.length - 1].intersectionRatio > .1 ? roll() : reel.pause(); }, { threshold: [0, .12] }).observe(reel);

if (motion){
  M.lazyReel(reel);
  const says = $$(".says p"), intro = $(".intro"), end = $(".reel-end");
  const drum = $(".words div"), words = 3;                                         // cuvintele stau pe un tambur: nu se pot suprapune

  /* textele se schimbă ca tăieturile într-un montaj: când scroll-ul trece de prag, nu odată cu el */
  let beat = 0, filmLive = true;
  new IntersectionObserver(es => { filmLive = peste(es); filmLive && beat > 0 ? roll() : reel.pause(); }, { threshold: .5 }).observe($(".stage"));
  const fade = (el, show, dir) => { gsap.killTweensOf(el);
    if (show) gsap.fromTo(el, { autoAlpha: 0, y: 20 * dir }, { autoAlpha: 1, y: 0, duration: .55, delay: .3, ease: "power3.out" });
    else gsap.to(el, { autoAlpha: 0, y: -12 * dir, duration: .2, ease: "power2.in" }); };
  function setBeat(n){
    if (n === beat) return; const was = beat, dir = n > was ? 1 : -1; beat = n;
    [intro, ...says, end].forEach((el, i) => { if (i === n) fade(el, true, dir); else if (i === was) fade(el, false, dir); else { gsap.killTweensOf(el); gsap.set(el, { autoAlpha: 0 }); } });
    gsap.to(drum, { yPercent: -100 * n / (words + 2), duration: .8, delay: was === 0 ? .25 : 0, ease: "expo.inOut", overwrite: true });
    immerse("film", n > 0); if (n > 0 && filmLive && reel.paused) roll();
  }

  let api = null;
  const pose = {}, last = {}, open = { light: 0, ry: -.75, dist: 22, iris: .7 }; let at = "film";                        // `open` = intrarea, se adună peste poziția dată de scroll
  const tall = () => innerHeight > innerWidth;
  const POSES = {
    wide: { hero: { ry: -.56, rx: .09, x: 8, y: -2.6, dist: 100, roll: 0 }, film: { ry: -1.24, rx: .13, x: 4, y: -2, dist: 126, roll: 0 },
            edit: { ry: -1.5, rx: .05, x: -18.5, y: -7.4, dist: 146, roll: 0 }, give: { ry: -3.42, rx: .06, x: 6, y: -1, dist: 104, roll: 0 } },
    tall: { hero: { ry: -.5, rx: .1, x: -1, y: 3, dist: 162, roll: 0 }, film: { ry: -1.24, rx: .14, x: 6.5, y: 1.5, dist: 240, roll: -.95 },
            edit: { ry: -1.42, rx: .06, x: -3, y: 3.6, dist: 226, roll: 0 }, give: { ry: -3.4, rx: .05, x: 0, y: -4, dist: 178, roll: 0 } },
  };
  const apply = () => { if (!api) return; const f = at === "final"; Object.assign(api.state, { explode: 0, strip: 0, stripOut: 0, dive: 0, roll: 0, iris: 0, shine: 1 }, f ? last : pose);
    if (f) api.state.dist = Math.exp(last.zoom); else { api.state.ry += open.ry; api.state.dist += open.dist; api.state.iris = Math.max(open.iris, pose.iris || 0); } api.state.light = open.light; api.touch(); };
  let tl, fin; const final = $(".final"), finTxt = [...$(".final-txt").children], canvas = $(".rig"), scena = $(".stage");
  /* camera stă mereu în locul rămas liber: sub meniu sau sub cuvânt și deasupra textului, oricât de scund e telefonul (altfel textul intra peste ea).
     BOX = cât ocupă camera pe ecran în fiecare poziție: stânga, sus, dreapta, jos, măsurat din scena 3D */
  const BOX = { hero: [17.5, 21.8, 13.9, 12.3], film: [20.9, 21.7, 23.9, 24.2], edit: [23, 22.4, 9.9, 10.5], give: [15, 14.4, 10.4, 19], culcat: [[9, 16.5, 23.1, 19.2], [33.3, 22.3, 18, 21], [39.7, 11.3, -5.9, 22.8], [9, 17.3, 15.3, 16.7]] };
  const fit = (q, [l, t, r, b], top, low, { left = -99, right = -99, mijloc } = {}) => {
    const W = scena.clientWidth, H = scena.clientHeight, k = H / 2 / Math.tan(Math.PI * 11 / 180), dist = Math.max(q.dist, (t + b) * k / (low - top), (l + r) * k / (W - left - right)), u = dist / k;
    const y0 = H / 2 - t / u, y1 = H / 2 + b / u, x0 = W / 2 - l / u, x1 = W / 2 + r / u, c = Math.cos(q.roll), s = Math.sin(q.roll);
    const X = Math.max(left - x0, Math.min(0, W - right - x1)) * u, Y = -(mijloc ? (top + low - y0 - y1) / 2 : Math.max(top - y0, Math.min(0, low - y1))) * u;
    return { ...q, dist, x: q.x + X * c - Y * s, y: q.y + X * s + Y * c };
  };
  const build = () => {
    if (tl){ tl.scrollTrigger.kill(); tl.kill(); }
    const Q = { ...POSES[tall() ? "tall" : "wide"] }, wide = innerWidth / innerHeight - .46, h = scena.clientHeight;
    if (tall()) Q.hero = fit({ ...Q.hero, dist: 162 - wide * 60 }, BOX.hero, 72, intro.offsetTop - 10, { left: 4, right: 12, mijloc: true });                                  // pe tabletă camera e mai mare
    else if (h < 480) ["hero", "film", "edit", "give"].forEach((k, i) => { const e = i ? says[i - 1] : intro; Q[k] = fit(Q[k], BOX.culcat[i], 54, h - 6, { left: e.offsetLeft + e.offsetWidth + 12, right: 10 }); });          // telefon culcat: textul în stânga, camera în dreapta lui
    if (tall() && innerWidth < 600){ const w = $(".words"), sub = w.offsetTop + parseFloat(getComputedStyle(w).fontSize) * .87 + 8;                                              // telefon: camera rămâne sub cuvânt
      Q.film = fit(Q.film, BOX.film, sub, says[0].offsetTop - 10); Q.edit = fit(Q.edit, BOX.edit, sub, h * (.717 - 8.5 * 2.572 / 218)); Q.give = fit(Q.give, BOX.give, sub, says[2].offsetTop - 10); }
    Object.assign(pose, { explode: 0, strip: 0, stripOut: 0, dive: 0, iris: 0 }, Q.hero);
    tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onUpdate: apply,
      scrollTrigger: { trigger: film, start: "top top", end: "bottom bottom", scrub: .5,
        onUpdate: s => { const p = s.progress; setBeat(p < .07 ? 0 : p < .34 ? 1 : p < .61 ? 2 : p < .9 ? 3 : 4);
          if (p > .12 && api) api.loadFrames(); reel.style.opacity = p > .915 ? 1 : 0; } } });
    tl.to(pose, { ...Q.film, duration: .15 }, .03).to(pose, { explode: 1, duration: .14, ease: "power3.inOut" }, .09)
      .to(pose, { iris: .62, duration: .07, ease: "power2.inOut" }, .17).to(pose, { iris: 0, duration: .06, ease: "power2.inOut" }, .25)
      .to(pose, { ry: Q.film.ry - .16, duration: .12, ease: "none" }, .2)
      .to(pose, { explode: 0, duration: .1, ease: "power3.in" }, .28).to(pose, { ...Q.edit, duration: .12 }, .3)
      .to(pose, { strip: 1, duration: .27, ease: "none" }, .36)
      .to(pose, { stripOut: 1, duration: .05, ease: "power1.in" }, .6).to(pose, { ...Q.give, duration: .14 }, .59)
      .to(pose, { ry: Q.give.ry + .12, duration: .06, ease: "none" }, .73)
      .to(pose, { dive: 1, duration: .15, ease: "power2.inOut" }, .765).to({}, { duration: .085 }, .915);
    /* finalul: se întoarce spre tine, apoi intrăm prin obiectiv până dincolo de lamele */
    if (fin){ fin.scrollTrigger.kill(); fin.kill(); }
    const near = 4.95 + 1.8 * innerHeight / Math.min(.95 * innerHeight, 1.1 * innerWidth) / .1944;   // diafragma deschisă încadrează textul
    Object.assign(last, { ry: .74, rx: .1, x: 0, y: tall() ? 1 : -1, iris: 0, shine: 1, zoom: Math.log(tall() ? 176 : 104) });
    fin = gsap.timeline({ defaults: { ease: "power2.inOut" }, onUpdate: apply, scrollTrigger: { trigger: final, start: "top 85%", end: "bottom bottom", scrub: .5, onUpdate: s => setFinal(s.progress > .8) } });
    fin.to(last, { ry: 0, rx: 0, y: 4.6, duration: .5 }, 0).to(last, { iris: .6, duration: .3 }, .26).to(last, { zoom: Math.log(tall() ? 120 : 74), duration: .46 }, 0)
      .to(last, { zoom: Math.log(near), duration: .4, ease: "power2.inOut" }, .46).to(last, { shine: 0, duration: .24, ease: "power1.inOut" }, .5).to(last, { iris: 0, duration: .2, ease: "power1.inOut" }, .66).to({}, { duration: .14 }, .86);
    apply();
  };
  let said = false;
  const setFinal = v => { if (v === said) return; said = v; gsap.killTweensOf(finTxt); canvas.style.opacity = "";
    if (v) gsap.fromTo(finTxt, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .7, ease: "expo.out", stagger: .07 }); else gsap.to(finTxt, { autoAlpha: 0, y: 14, duration: .2, ease: "power2.in" }); };
  gsap.set(finTxt, { autoAlpha: 0 });
  let mode = tall(), lat = innerWidth, sus = intro.offsetTop; build();
  const again = () => { mode = tall(); lat = innerWidth; sus = intro.offsetTop; build(); ScrollTrigger.refresh(); };
  addEventListener("resize", () => { if (tall() !== mode || (mode && innerWidth !== lat)) again(); });
  if (document.fonts) document.fonts.ready.then(() => { if (mode && scrollY < 40 && Math.abs(intro.offsetTop - sus) > 2) again(); });      // fontul venit mai târziu poate muta titlul pe alt număr de rânduri

  /* aceeași cameră în două locuri: planșa se mută unde e nevoie de ea */
  const mount = k => { if (at !== k){ at = k; k === "final" ? $(".final-stage").prepend(canvas) : $(".rig-still").after(canvas); api.resize(); apply(); } api.start(); };
  const s = document.createElement("script"); s.src = "/assets/cam3d.js?v=7";
  s.onload = async () => {
    const small = Math.min(screen.width, screen.height) < 700;
    const frames = ["flanco-detectivi", "autoklass-g63", "cueno-colectia", "vitium-asmr", "la-bradeanu-dinamo", "bcs-vopsitorie", "arbanit-meniu", "eclipsa-cocktail", "mooft"];
    api = MagyCam.init({ canvas, video: reel, lite: small, frames: frames.map(f => ({ src: adr(`/assets/posters/${f}.webp`), a: 9 / 16 })) });
    await api.ready; M.cam = api; html.classList.add("live"); apply();
    new IntersectionObserver(es => { const vis = es[es.length - 1].isIntersecting; immerse("film", vis && beat > 0);
      if (vis) mount("film"); else { reel.pause(); if (at === "film") api.stop(); } }).observe(film);
    new IntersectionObserver(es => { const vis = es[es.length - 1].isIntersecting; if (vis) mount("final"); else if (at === "final") api.stop(); }, { rootMargin: "12% 0px" }).observe(final);
    ScrollTrigger.create({ trigger: final, start: "top 40%", end: "bottom 60%", onToggle: s => immerse("final", s.isActive) });
    const far = scrollY > innerHeight * .4;
    gsap.to(open, { light: 1, duration: far ? .4 : 1.5, ease: "power2.inOut", onUpdate: apply });
    gsap.to(open, { ry: 0, dist: 0, duration: far ? .4 : 2.1, ease: "expo.out", onUpdate: apply }); gsap.to(open, { iris: 0, duration: far ? .4 : 1.5, delay: far ? 0 : .5, ease: "power3.inOut", onUpdate: apply });
    if (canHover) film.addEventListener("pointermove", e => api.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
  };
  document.body.appendChild(s);
}

/* cât scroll primește fiecare din cele N bucăți ale unei secțiuni prinse: prima (a) și ultima (z) se văd și cât intră sau iese secțiunea, așa că iau mai puțin; restul se împarte egal */
const share = (N, a, z) => { const U = N - 2 + a + z; return { at: p => { const x = p * U; return x < a ? x / a : x > U - z ? N - 1 + (x - U + z) / z : x - a + 1; }, mid: i => (i ? i < N - 1 ? i - .5 + a : U - z / 2 : a / 2) / U }; };

/* ---------- 2. CLIENȚII ---------- */
const acts = $$(".act"), stage = $(".acts-stage"), m = () => M.upright.matches ? "m/" : "";
acts.forEach((a, i) => {
  const h = $("h3", a), p = $("p", a), pic = document.createElement("div"), cap = document.createElement("div"), row = document.createElement("div"), b = document.createElement("button");
  const clips = a.dataset.clips.split(",").map(byId).filter(Boolean);
  h.innerHTML = `<span>${h.textContent}</span>`; pic.className = "pic"; cap.className = "cap"; row.className = "row";
  pic.innerHTML = `<img alt="" loading="lazy">`;
  a.dress = () => { $("img", pic).src = adr(`/assets/posters/${m()}trio-${a.dataset.trio}.webp`); if (a.vid){ a.vid.remove(); a.vid = null; } }; a.dress();
  b.className = "btn"; b.type = "button"; b.textContent = EN ? (clips.length > 1 ? "Watch the clips" : "Watch the clip") : clips.length > 1 ? "Vezi clipurile" : "Vezi clipul"; b.setAttribute("aria-label", `${b.textContent} ${h.textContent}`);
  b.onclick = () => M.openFeed(clips, 0);
  row.append(p, b); cap.append(h, row); a.append(pic, cap);
  a.load = () => { if (a.vid) return; const v = a.vid = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = adr(`/videos/${m()}trio-${a.dataset.trio}.mp4`);
    v.addEventListener("playing", () => v.classList.add("on")); pic.append(v); };
  a.play = () => { a.load(); a.vid.play().catch(() => {}); };
  a.stop = () => { if (a.vid) a.vid.pause(); };
});
M.upright.addEventListener("change", () => acts.forEach(a => { const on = a.vid && !a.vid.paused; a.dress(); if (on) a.play(); }));

if (motion){
  const wrap = $(".acts"), N = acts.length, loc = share(N, .5, .6), flash = document.createElement("div"), tray = document.createElement("div");
  flash.className = "flash"; tray.className = "tray"; tray.innerHTML = `<div class="track"></div><i class="head"></i>`; stage.append(flash, tray);
  const track = $(".track", tray), head = $(".head", tray);
  const blocks = acts.map((a, i) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<span>${$("h3", a).textContent}</span>`; track.append(b);
    b.onclick = () => { const r = wrap.getBoundingClientRect(), y = scrollY + r.top + (wrap.offsetHeight - innerHeight) * loc.mid(i); scrollTo({ top: y, behavior: "instant" }); }; return b; });
  let cur = 0, cut = null, live = false, prog = 0;
  const others = k => acts.forEach((a, i) => { if (i !== k){ a.style.visibility = "hidden"; a.stop(); } });
  const clear = a => { const pic = $(".pic", a); gsap.killTweensOf([pic, $("h3 span", a), $(".row", a)]); gsap.set(pic, { clearProps: "transform,clipPath" }); };
  const pct = v => (v * 100).toFixed(2) + "%";
  const cols = (el, o, up) => { const [a, b, c] = up ? [o.a, o.b, o.c] : [o.c, o.b, o.a], x = "33.34%", y = "66.67%";
    el.style.clipPath = `polygon(0 100%,0 ${pct(1 - a)},${x} ${pct(1 - a)},${x} 100%,${x} 0,${y} 0,${y} ${pct(b)},${x} ${pct(b)},${x} 100%,${y} 100%,${y} ${pct(1 - c)},100% ${pct(1 - c)},100% 100%)`; };
  function go(n){
    if (n === cur) return;
    const dir = n > cur ? 1 : -1, from = acts[cur], to = acts[n], kind = (dir > 0 ? to : from).dataset.cut;
    if (cut) cut.kill(); acts.forEach(clear); others(cur); gsap.set(flash, { opacity: 0 });
    blocks[cur].classList.remove("on"); blocks[n].classList.add("on"); cur = n;
    from.style.zIndex = 1; to.style.zIndex = 2; to.style.visibility = "visible"; from.stop();
    if (live) to.play();
    [n + 1, n - 1].forEach(k => acts[k] && acts[k].load());
    const pic = $(".pic", to), old = $(".pic", from);
    cut = gsap.timeline({ onComplete: () => { others(cur); cut = null; } });
    if (kind === "cols"){ const o = { a: 0, b: 0, c: 0 }; cols(pic, o, dir > 0);
      cut.to(o, { a: 1, duration: .62, ease: "expo.inOut" }, 0).to(o, { b: 1, duration: .62, ease: "expo.inOut" }, .07).to(o, { c: 1, duration: .62, ease: "expo.inOut" }, .14)
         .eventCallback("onUpdate", () => cols(pic, o, dir > 0)).fromTo(old, { scale: 1 }, { scale: 1.12, duration: .7, ease: "power2.in" }, 0).set(pic, { clearProps: "clipPath" }); }
    else if (kind === "whip")
      cut.fromTo(old, { xPercent: 0 }, { xPercent: -100 * dir, duration: .55, ease: "expo.inOut" }, 0).fromTo(pic, { xPercent: 100 * dir }, { xPercent: 0, duration: .55, ease: "expo.inOut" }, 0)
         .fromTo(pic, { scaleX: 1.18 }, { scaleX: 1, duration: .5, ease: "power3.out" }, .27);
    else if (kind === "tac"){ const st = dir > 0 ? ["inset(0 66.66% 0 0)", "inset(0 33.33% 0 0)", "none"] : ["inset(0 0 0 66.66%)", "inset(0 0 0 33.33%)", "none"];
      cut.set(pic, { clipPath: st[0] }, 0).set(pic, { clipPath: st[1] }, .11).set(pic, { clipPath: st[2] }, .22).fromTo(pic, { scale: 1.1 }, { scale: 1, duration: .7, ease: "expo.out" }, .22); }
    else cut.fromTo(pic, { scale: 1.45 }, { scale: 1, duration: .85, ease: "expo.out" }, 0).fromTo(flash, { opacity: .5 }, { opacity: 0, duration: .32, ease: "power2.out" }, 0);
    const at = kind === "whip" || kind === "cols" ? .3 : .06;
    gsap.set($(".cap", from), { autoAlpha: 0 }); gsap.set($(".cap", to), { autoAlpha: 1 });
    cut.fromTo($("h3 span", to), { yPercent: 112 * dir }, { yPercent: 0, duration: .7, ease: "expo.out" }, at).fromTo($(".row", to), { autoAlpha: 0, y: 16 * dir }, { autoAlpha: 1, y: 0, duration: .5, ease: "power3.out" }, at + .12);
  }
  let trackW = 0, trayW = 0, centred = false;
  const measure = () => { centred = matchMedia("(max-aspect-ratio:1/1)").matches; trackW = track.scrollWidth; trayW = tray.clientWidth; head.style.transform = track.style.transform = ""; place(); };
  const place = () => { if (centred) track.style.transform = `translate3d(${-prog * trackW}px,0,0)`; else head.style.transform = `translate3d(${prog * trayW}px,0,0)`; };
  blocks[0].classList.add("on");
  ScrollTrigger.create({ trigger: wrap, start: "top top", end: "bottom bottom", onUpdate: s => { prog = loc.at(s.progress) / N; place(); go(Math.min(N - 1, Math.floor(prog * N))); } });
  new ResizeObserver(measure).observe(tray);
  new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; acts[cur].load(); acts[Math.min(cur + 1, N - 1)].load(); blocks.forEach((b, i) => { b.style.backgroundImage = `url(${adr(`/assets/posters/${m()}trio-${acts[i].dataset.trio}.webp`)})`; }); }, { rootMargin: "120% 0px" }).observe(wrap);
  new IntersectionObserver(es => { live = peste(es); live ? acts[cur].play() : acts[cur].stop(); }, { threshold: .5 }).observe(stage);
  ScrollTrigger.create({ trigger: wrap, start: "top 40%", end: "bottom 60%", onToggle: s => immerse("acts", s.isActive) });
}

/* ---------- 2b. FILMELE: unul câte unul, pe tot ecranul; între ele trece triunghiul de sticlă din logo ---------- */
const reelGrid = $("#filme .films");
if (motion && reelGrid){
  const NAME = { "eclipsa-film": "Eclipsa Snagov", kinetolin: "Kinetolin", "bks-cine": "BKS", "siri-im-back": "Siri, I’m Back" };
  const list = reelGrid.dataset.films.split(",").map(byId).filter(Boolean), N = list.length, loc = share(N, .5, 1.35), label = v => NAME[v.slug] || (typeof v.title === "object" ? v.title[EN ? "en" : "ro"] : v.title);
  const wrap = document.createElement("div"); wrap.className = "cine"; wrap.style.setProperty("--n", N);
  wrap.innerHTML = `<div class="cine-stage"><div class="cine-frame"><div class="cine-view"></div><div class="cine-caps"></div><nav class="cine-bar" aria-label="${EN ? "Films" : "Filme"}"></nav></div></div>`;
  reelGrid.after(wrap);
  const frame = $(".cine-frame", wrap), view = $(".cine-view", wrap), bar = $(".cine-bar", wrap);
  const films = list.map((v, i) => {
    const pic = document.createElement("div"), cap = document.createElement("div"), b = document.createElement("button"); pic.className = "pic"; cap.className = "cap"; b.type = "button";
    pic.innerHTML = `<img alt="" loading="lazy">`;
    cap.innerHTML = `<h3><span></span></h3><div class="row"><button class="btn" type="button">${EN ? "Watch the film" : "Vezi filmul"}</button><span class="len">${Math.floor(v.d / 60)}:${String(v.d % 60).padStart(2, "0")}</span></div>`;
    $("h3 span", cap).textContent = label(v); const go = $(".btn", cap); go.setAttribute("aria-label", `${go.textContent} ${label(v)}`); go.onclick = () => M.openVideo(v);
    b.innerHTML = `<span></span><i></i>`; $("span", b).textContent = label(v);
    b.onclick = () => scrollTo({ top: scrollY + wrap.getBoundingClientRect().top + (wrap.offsetHeight - innerHeight) * loc.mid(i), behavior: "instant" });
    view.append(pic); $(".cine-caps", wrap).append(cap); bar.append(b);
    const f = { pic, cap, b, fill: $("i", b), vid: null };
    f.dress = () => { $("img", pic).src = adr(`/assets/posters/${m()}film-${v.slug}.webp`); if (f.vid){ f.vid.remove(); f.vid = null; } }; f.dress();
    f.load = () => { if (f.vid) return; const x = f.vid = document.createElement("video"); x.muted = x.loop = x.playsInline = true; x.preload = "auto"; x.src = adr(`/videos/${m()}film-${v.slug}.mp4`); x.addEventListener("playing", () => x.classList.add("on")); pic.append(x); };
    f.play = () => { f.load(); f.vid.play().catch(() => {}); }; f.stop = () => { if (f.vid) f.vid.pause(); };
    return f;
  });
  let shown = 0, want = 0, says = 0, live = false, gl = null, pass = null; const lid = { k: 0 };                          // k = 0 deschis, 1 = benzile s-au atins
  const draw = () => { view.style.clipPath = lid.k > .001 ? `inset(${(lid.k * 50).toFixed(2)}% 0)` : ""; };
  const openLid = () => gsap.to(lid, { k: 0, duration: .85, ease: "expo.out", overwrite: true, onUpdate: draw });
  /* un singur titlu pe ecran: întâi pleacă cel vechi, apoi vine cel nou (-1 = niciunul) */
  const say = n => { if (n === says) return; const off = films[says], on = films[n]; says = n;
    if (off){ const s = $("h3 span", off.cap), r = $(".row", off.cap); gsap.killTweensOf([s, r]); gsap.to(s, { yPercent: -112, duration: .26, ease: "power2.in", onComplete: () => gsap.set(off.cap, { autoAlpha: 0 }) }); gsap.to(r, { autoAlpha: 0, duration: .16 }); }
    if (on){ const s = $("h3 span", on.cap), r = $(".row", on.cap); gsap.killTweensOf([s, r]); gsap.set(on.cap, { autoAlpha: 1 }); gsap.fromTo(s, { yPercent: 112 }, { yPercent: 0, duration: .8, ease: "expo.out" }); gsap.fromTo(r, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, delay: .12, ease: "power3.out" }); } };
  const cut = n => { const a = films[shown], b = films[n]; if (n !== shown){ a.stop(); a.pic.style.visibility = "hidden"; } b.pic.style.visibility = "visible"; shown = n; if (live) b.play(); };

  /* între filme trece triunghiul de sticlă din logo, iar prin el se vede filmul următor (sticla.js). Până se încarcă, sau dacă placa video nu duce, se închid și se deschid benzile de cinema */
  const glass = document.createElement("canvas"), LAST = .975; glass.className = "sticla"; glass.setAttribute("aria-hidden", "true"); view.append(glass);
  glass.addEventListener("webglcontextlost", () => { gl = null; if (pass) endPass(true); });
  const still = f => { const i = $("img", f.pic); return f.vid && f.vid.classList.contains("on") && f.vid.readyState > 1 ? f.vid : i.complete && i.naturalWidth ? i : null; };      // coperta e chiar primul cadru al filmului
  const step = (t, dt) => { const { from, to, dir } = pass, p = pass.p = clamp(pass.p + pass.v * Math.min(dt, 50) / 1150), over = p > LAST, s = still(films[to]); pass.ms += dt; pass.n++;
    say(pass.v > 0 ? (p > .72 ? to : -1) : p < .4 ? from : -1);
    films[from].pic.style.visibility = over ? "hidden" : "visible"; films[to].pic.style.visibility = over ? "visible" : "hidden";
    if (p >= 1 || p <= 0 || !s || !gl || !gl.deseneaza(p, dir, s, 1 - clamp((p - LAST) / (1 - LAST)))) endPass(p > 0); };
  function startPass(n){ if (!still(films[n])) return false; gsap.set(films[n].pic, { scale: 1 }); films[n].play(); gl.masoara(); gl.curata(); glass.style.visibility = "visible"; pass = { from: shown, to: n, dir: n > shown ? 1 : -1, p: 0, v: 1, ms: 0, n: 0 }; gsap.ticker.add(step); return true; }
  function endPass(ok){ const { from, to, ms, n } = pass, was = ok ? from : to, avg = ms / n; gsap.ticker.remove(step); pass = null; glass.style.visibility = "hidden"; films[was].stop(); films[was].pic.style.visibility = "hidden"; shown = ok ? to : from; cut(shown); say(shown);
    if (n > 12 && avg > 21){ let k = 0, rest = 0; const q = (t, dt) => { rest += dt; if (++k < 24) return; gsap.ticker.remove(q); if (!pass && gl && avg > rest / k * 1.4 && !gl.coboara() && avg > 45) gl = null; }; gsap.ticker.add(q); }                 // a mers greu: data viitoare mai puține probe
    if (want !== shown){ const w = want; want = shown; go(w); } }

  function go(n){ if (n === want) return; films[want].b.classList.remove("on"); films[n].b.classList.add("on"); want = n;
    [n, n + 1, n - 1].forEach(k => films[k] && films[k].load());
    if (!live){ if (pass) endPass(true); cut(n); say(n); return; }                                      // nu e pe ecran: fără trecere
    if (pass){ pass.v = n === pass.to ? 1 : n === pass.from ? -1.5 : 2.6; return; }                    // te-ai răzgândit pe drum: se întoarce sau se grăbește
    if (gl && !lid.k && n !== shown && startPass(n)) return;
    if (n === shown){ say(n); openLid(); return; }
    say(-1); gsap.to(lid, { k: 1, duration: .34 * (1 - lid.k) + .02, ease: "power2.in", overwrite: true, onUpdate: draw, onComplete: () => { cut(want); gsap.fromTo(films[want].pic, { scale: 1.09 }, { scale: 1, duration: 1.1, ease: "expo.out", overwrite: true }); say(want); openLid(); } }); }
  const prep = () => { if (prep.on) return; prep.on = 1; const s = document.createElement("script"); s.src = "/assets/sticla.js?v=2"; s.onload = () => (window.requestIdleCallback || setTimeout)(async () => { gl = await M.sticla(glass); }); document.head.append(s); };
  films.forEach((f, i) => { f.pic.style.visibility = i ? "hidden" : "visible"; gsap.set(f.cap, { autoAlpha: i ? 0 : 1 }); }); films[0].b.classList.add("on");
  ScrollTrigger.create({ trigger: wrap, start: "top top", end: "bottom bottom", onUpdate: s => { const p = loc.at(s.progress); films.forEach((f, i) => { f.fill.style.transform = `scaleX(${clamp(p - i).toFixed(4)})`; }); go(Math.min(N - 1, Math.floor(p))); } });
  const side = () => innerWidth < innerHeight ? 7 : 15;
  gsap.fromTo(frame, { clipPath: () => `inset(0% ${side()}% 0% ${side()}% round 32px)` }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: wrap, start: "top 88%", end: "top top", scrub: true, invalidateOnRefresh: true } });
  M.upright.addEventListener("change", () => { if (pass) endPass(true); films.forEach(f => f.dress()); if (live) films[shown].play(); });
  addEventListener("resize", () => { if (pass) gl.masoara(); });
  new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ films[want].load(); prep(); } }, { rootMargin: "90% 0px" }).observe(wrap);
  new IntersectionObserver(es => { live = peste(es); if (live) return films[shown].play(); if (pass) endPass(true); films[shown].stop(); glass.width = glass.height = 2; }, { threshold: .5 }).observe($(".cine-stage", wrap));
  ScrollTrigger.create({ trigger: wrap, start: "top 40%", end: "bottom 60%", onToggle: s => immerse("cine", s.isActive) });
}

/* serviciile: clipul serviciului curge în spate și se deschide din rândul lui; rândurile se schimbă singure cât sunt pe ecran, iar mouse-ul preia comanda.
   Click-ul deschide pagina serviciului, care începe cu același clip */
let serviciiMerg = false, omul = () => {};      // două clipuri pornite deodată țin toată pagina la 30 de cadre pe secundă, așa că secțiunea de după servicii își așteaptă rândul
{
  const sec = $("#servicii"), rows = $$(".offer a"), bg = document.createElement("div"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches, HOLD = 5200;
  bg.className = "offer-bg"; bg.setAttribute("aria-hidden", "true"); sec.prepend(bg);
  const S = rows.map(a => {
    const k = a.dataset.trio, pic = document.createElement("div"), fill = document.createElement("i"); pic.className = "pic" + (k === "film" ? " wide" : ""); pic.innerHTML = `<img alt="" loading="lazy">`; fill.className = "fill"; a.prepend(fill); bg.append(pic);
    const s = { a, pic, fill, vid: null, run: null };
    s.dress = () => { $("img", pic).src = adr(`/assets/posters/${m()}trio-${k}.webp`); if (s.vid){ s.vid.remove(); s.vid = null; } }; s.dress();
    s.load = () => { if (s.vid || calm) return; const v = s.vid = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = adr(`/videos/${m()}trio-${k}.mp4`); v.addEventListener("playing", () => v.classList.add("on")); pic.append(v); };
    s.play = () => { s.load(); if (s.vid) s.vid.play().catch(() => {}); }; s.stop = () => { if (s.vid) s.vid.pause(); };
    s.hide = () => { s.stop(); pic.style.visibility = "hidden"; if (s.run){ s.run.onfinish = null; s.run.cancel(); s.run = null; } };
    return s;
  });
  let cur = 0, stack = [S[0]], live = false, held = false, clock = null;                               // stack: clipul de jos ține ecranul, cele de deasupra încă se deschid
  S.forEach((s, i) => { if (i) s.pic.style.visibility = "hidden"; }); rows[0].classList.add("on");
  const tick = () => { if (clock){ clock.onfinish = null; clock.cancel(); clock = null; } if (calm) return;
    clock = S[cur].fill.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: HOLD, fill: "both" });
    if (held || !live) held ? clock.finish() : clock.pause(); else clock.onfinish = () => show((cur + 1) % S.length); };
  function show(n){
    if (n === cur) return; rows[cur].classList.remove("on"); rows[n].classList.add("on"); cur = n; const s = S[n], at = stack.indexOf(s);
    if (at >= 0) stack.splice(at + 1).reverse().forEach(x => { if (!x.run) return x.hide(); x.run.onfinish = () => x.hide(); x.run.reverse(); });         // e încă dedesubt: cele de deasupra se închid la loc
    else {
      if (s.run) s.hide(); stack.push(s); stack.forEach((x, i) => { x.pic.style.zIndex = i; }); s.pic.style.visibility = "visible";
      const r = s.a.getBoundingClientRect(), b = bg.getBoundingClientRect(), settle = () => { const i = stack.indexOf(s); if (i < 0) return; stack.splice(0, i).forEach(x => x.hide()); if (s.run){ s.run.cancel(); s.run = null; } };
      if (calm) settle(); else { s.run = s.pic.animate([{ clipPath: `inset(${r.top - b.top}px 0px ${b.bottom - r.bottom}px 0px)` }, { clipPath: "inset(0px 0px 0px 0px)" }], { duration: 950, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" }); s.run.onfinish = settle; }
    }
    if (live){ s.play(); S[(n + 1) % S.length].load(); } tick();
  }
  if (canHover){ rows.forEach((a, i) => a.addEventListener("pointerenter", () => { held = true; show(i); tick(); })); $(".offer").addEventListener("pointerleave", () => { held = false; tick(); }); }
  rows.forEach((a, i) => { a.addEventListener("focus", () => { if (a.matches(":focus-visible")){ held = true; show(i); tick(); } }); a.addEventListener("blur", () => { held = false; tick(); });
    a.addEventListener("click", e => { if (a.hash){ $("form.brief").tip.value = a.dataset.tip; return; } if (e.metaKey || e.ctrlKey || e.shiftKey || calm) return;
      const st = document.createElement("style"); st.id = "vt"; st.textContent = "@view-transition{navigation:auto}"; document.head.append(st); show(i); S[i].pic.style.viewTransitionName = "lead"; }); });   // clipul din spate devine prima imagine a paginii
  addEventListener("pageshow", e => { if (!e.persisted) return; const st = $("#vt"); if (st) st.remove(); S.forEach(s => { s.pic.style.viewTransitionName = ""; }); });
  addEventListener("pageswap", e => { const v = e.viewTransition; if (v) [v.ready, v.finished].forEach(p => p.catch(() => {})); });
  M.upright.addEventListener("change", () => { S.forEach(s => s.dress()); if (live) S[cur].play(); });
  new IntersectionObserver(es => { live = serviciiMerg = es[es.length - 1].isIntersecting; if (live){ omul(); S[cur].play(); S[(cur + 1) % S.length].load(); } else { S.forEach(s => s.stop()); omul(); } tick(); }, { threshold: .35 }).observe(sec);
}

/* omul din spatele camerei: poza e prezentă de la început, iar bucla se încarcă abia când secțiunea se apropie și merge doar cât e pe ecran */
{
  const pic = $(".om .pic"), tall = matchMedia("(max-aspect-ratio:1/1)"), c = navigator.connection; let v = null, live = false;
  const dress = () => { if (v) v.remove(); v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = `/videos/${tall.matches ? "m/" : ""}om.mp4`; v.addEventListener("playing", e => e.target.classList.add("on")); pic.append(v); omul(); };
  omul = () => { if (v) live && !serviciiMerg ? v.play().catch(() => {}) : v.pause(); };
  if (pic && !matchMedia("(prefers-reduced-motion: reduce)").matches && !(c && c.saveData)){
    new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)){ io.disconnect(); dress(); tall.addEventListener("change", dress); } }, { rootMargin: "60% 0px" }).observe(pic);
    new IntersectionObserver(es => { live = es[es.length - 1].isIntersecting; omul(); }, { threshold: .15 }).observe(pic);
  }
  /* cadrul vine spre tine și umple ecranul; prin mărire, nu prin decupare: o decupare peste un clip ținea toată pagina la 30 de cadre pe secundă */
  if (pic && motion) gsap.fromTo(pic, { scale: () => tall.matches ? .9 : .8, borderRadius: 32, transformOrigin: "50% 0%" }, { scale: 1, borderRadius: 0, ease: "none", scrollTrigger: { trigger: ".om", start: "top 88%", end: "top 10%", scrub: true, invalidateOnRefresh: true } });
}

/* ---------- 3. CULOARE: linia trece peste toate cadrele (M.sweep e în v4.js) ---------- */
$$("[data-sweep]").forEach(sweep => {
  const s = M.sweep(sweep, motion ? 0 : .5);
  if (motion) ScrollTrigger.create({ trigger: ".sweepwrap", start: "top top", end: "bottom bottom", onUpdate: t => { if (!s.busy()) s.set((t.progress - .06) / .8); } });
});

/* ---------- 4. „Reels pentru …”: cuvintele trec ca tăieturile rapide dintr-un montaj și se opresc pe „orice” ---------- */
if (motion) $$("[data-flick]").forEach(el => {
  const end = el.textContent, list = el.dataset.flick.split(","); let run = 0;
  new IntersectionObserver((es, io) => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); clearTimeout(run);
    let i = 0; const next = () => { el.textContent = i < list.length ? list[i] : end; el.classList.toggle("done", i >= list.length); if (i++ < list.length) run = setTimeout(next, i < 5 ? 170 : 170 + (i - 4) * 45); }; next();
  }, { rootMargin: "0px 0px -22% 0px" }).observe(el);
});
if (motion){ addEventListener("load", () => ScrollTrigger.refresh()); document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh()); }
})();
