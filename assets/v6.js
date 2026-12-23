/* Magy Production v6 — prima pagină. Se încarcă după site.js, v4.js și GSAP. Scena 3D vine separat (cam3d.js, sursa în /src). */
(() => {
const M = window.Magy; if (!M) return;
const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => M.VIDEOS.find(v => v.slug === id);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EN = (html.lang || "ro").startsWith("en");
const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches;
const webgl = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
const motion = html.classList.contains("motion") && window.gsap && window.ScrollTrigger && webgl();
if (!motion) html.classList.remove("motion");
else { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

/* ---------- 1. RIG-UL ---------- */
const film = $(".rigwrap"), reel = $(".reel"), zone = { film: false, acts: false, final: false };
const immerse = (k, v) => { zone[k] = v; html.classList.toggle("immersed", zone.film || zone.acts || zone.final); };
$("[data-play]").onclick = () => M.openVideo({ slug: "showreel", title: "Showreel 2026", cats: [], wide: true });

if (motion){
  const says = $$(".says p"), intro = $(".intro"), end = $(".reel-end");
  const drum = $(".words div"), words = 3;                                         // cuvintele stau pe un tambur: nu se pot suprapune

  /* textele se schimbă ca tăieturile într-un montaj: când scroll-ul trece de prag, nu odată cu el */
  let beat = 0;
  const fade = (el, show, dir) => { gsap.killTweensOf(el);
    if (show) gsap.fromTo(el, { autoAlpha: 0, y: 20 * dir }, { autoAlpha: 1, y: 0, duration: .55, delay: .3, ease: "power3.out" });
    else gsap.to(el, { autoAlpha: 0, y: -12 * dir, duration: .2, ease: "power2.in" }); };
  function setBeat(n){
    if (n === beat) return; const was = beat, dir = n > was ? 1 : -1; beat = n;
    [intro, ...says, end].forEach((el, i) => { if (i === n) fade(el, true, dir); else if (i === was) fade(el, false, dir); else { gsap.killTweensOf(el); gsap.set(el, { autoAlpha: 0 }); } });
    gsap.to(drum, { yPercent: -100 * n / (words + 2), duration: .8, delay: was === 0 ? .25 : 0, ease: "expo.inOut", overwrite: true });
    immerse("film", n > 0);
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
  let tl, fin; const final = $(".final"), finTxt = [...$(".final-txt").children], canvas = $(".rig");
  const build = () => {
    if (tl){ tl.scrollTrigger.kill(); tl.kill(); }
    const Q = { ...POSES[tall() ? "tall" : "wide"] }, wide = innerWidth / innerHeight - .46;
    if (tall()) Q.hero = { ...Q.hero, dist: 162 - wide * 60 };                                       // ecrane mai late (tabletă)
    if (tall() && innerHeight < 720) Q.hero = { ...Q.hero, dist: 178, y: 5 };                      // telefoane scunde, browserul din Instagram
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
  let mode = tall(); build();
  addEventListener("resize", () => { if (tall() !== mode){ mode = tall(); build(); ScrollTrigger.refresh(); } });

  /* aceeași cameră în două locuri: planșa se mută unde e nevoie de ea */
  const mount = k => { if (at !== k){ at = k; k === "final" ? $(".final-stage").prepend(canvas) : $(".rig-still").after(canvas); api.resize(); apply(); } api.start(); };
  const s = document.createElement("script"); s.src = "/assets/cam3d.js?v=6";
  s.onload = () => {
    const small = Math.min(screen.width, screen.height) < 700;
    const frames = ["flanco-detectivi", "autoklass-g63", "cueno-colectia", "vitium-asmr", "la-bradeanu-dinamo", "bcs-vopsitorie", "arbanit-meniu", "eclipsa-cocktail", "mooft"];
    api = MagyCam.init({ canvas, video: reel, lite: small, frames: frames.map(f => ({ src: `/assets/posters/${f}.webp`, a: 9 / 16 })) });
    M.cam = api; html.classList.add("live"); apply();
    new IntersectionObserver(es => { const vis = es[es.length - 1].isIntersecting; immerse("film", vis && beat > 0);
      vis ? (mount("film"), reel.play().catch(() => {})) : reel.pause(); if (!vis && at === "film") api.stop(); }).observe(film);
    new IntersectionObserver(es => { const vis = es[es.length - 1].isIntersecting; if (vis) mount("final"); else if (at === "final") api.stop(); }, { rootMargin: "12% 0px" }).observe(final);
    ScrollTrigger.create({ trigger: final, start: "top 40%", end: "bottom 60%", onToggle: s => immerse("final", s.isActive) });
    const far = scrollY > innerHeight * .4;
    gsap.to(open, { light: 1, duration: far ? .4 : 1.5, ease: "power2.inOut", onUpdate: apply });
    gsap.to(open, { ry: 0, dist: 0, duration: far ? .4 : 2.1, ease: "expo.out", onUpdate: apply }); gsap.to(open, { iris: 0, duration: far ? .4 : 1.5, delay: far ? 0 : .5, ease: "power3.inOut", onUpdate: apply });
    if (canHover) film.addEventListener("pointermove", e => api.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
  };
  document.body.appendChild(s);
}

/* ---------- 2. CLIENȚII ---------- */
const acts = $$(".act"), stage = $(".acts-stage");
acts.forEach((a, i) => {
  const h = $("h3", a), p = $("p", a), pic = document.createElement("div"), cap = document.createElement("div"), row = document.createElement("div"), b = document.createElement("button");
  const clips = a.dataset.clips.split(",").map(byId).filter(Boolean);
  h.innerHTML = `<span>${h.textContent}</span>`; pic.className = "pic"; cap.className = "cap"; row.className = "row";
  pic.innerHTML = `<img alt="" ${i ? 'loading="lazy"' : ""} src="/assets/posters/trio-${a.dataset.trio}.webp">`;
  b.className = "btn"; b.type = "button"; b.textContent = EN ? (clips.length > 1 ? "Watch the clips" : "Watch the clip") : clips.length > 1 ? "Vezi clipurile" : "Vezi clipul"; b.setAttribute("aria-label", `${b.textContent} ${h.textContent}`);
  b.onclick = () => M.openFeed(clips, 0);
  row.append(p, b); cap.append(h, row); a.append(pic, cap);
  a.load = () => { if (a.vid) return; const v = a.vid = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = `/videos/trio-${a.dataset.trio}.mp4`;
    v.addEventListener("playing", () => v.classList.add("on")); pic.append(v); };
  a.play = () => { a.load(); a.vid.play().catch(() => {}); };
  a.stop = () => { if (a.vid) a.vid.pause(); };
});

if (motion){
  const wrap = $(".acts"), N = acts.length, flash = document.createElement("div"), tray = document.createElement("div");
  flash.className = "flash"; tray.className = "tray"; tray.innerHTML = `<div class="track"></div><i class="head"></i>`; stage.append(flash, tray);
  const track = $(".track", tray), head = $(".head", tray);
  const blocks = acts.map((a, i) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = `<span>${$("h3", a).textContent}</span>`; track.append(b);
    b.onclick = () => { const r = wrap.getBoundingClientRect(), y = scrollY + r.top + (wrap.offsetHeight - innerHeight) * (i + .5) / N; scrollTo({ top: y, behavior: "instant" }); }; return b; });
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
  ScrollTrigger.create({ trigger: wrap, start: "top top", end: "bottom bottom", onUpdate: s => { prog = s.progress; place(); go(Math.min(N - 1, Math.floor(prog * N))); } });
  new ResizeObserver(measure).observe(tray);
  new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; acts[cur].load(); acts[Math.min(cur + 1, N - 1)].load(); blocks.forEach((b, i) => { b.style.backgroundImage = `url(/assets/posters/trio-${acts[i].dataset.trio}.webp)`; }); }, { rootMargin: "120% 0px" }).observe(wrap);
  new IntersectionObserver(es => { live = es[es.length - 1].isIntersecting; live ? acts[cur].play() : acts[cur].stop(); }).observe(stage);
  ScrollTrigger.create({ trigger: wrap, start: "top 40%", end: "bottom 60%", onToggle: s => immerse("acts", s.isActive) });
}

/* serviciile: pe desktop apare un clip lângă cursor; click-ul alege tipul de proiect în formular */
{
  const box = document.createElement("div"); box.className = "peek"; box.innerHTML = `<img alt=""><video muted loop playsinline></video>`; document.body.append(box);
  const img = $("img", box), vid = $("video", box);
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0, t = 0;
  const move = () => { x += (tx - x) * .2; y += (ty - y) * .2; box.style.transform = `translate3d(${x}px,${y}px,0)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(move) : 0; };
  const aim = e => { const w = box.offsetWidth, h = box.offsetHeight; tx = e.clientX + 26 + w > innerWidth ? e.clientX - w - 26 : e.clientX + 26; ty = clamp(e.clientY - h * .5, 12, innerHeight - h - 12); if (!raf) raf = requestAnimationFrame(move); };
  $$(".offer a").forEach(a => {
    const v = byId(a.dataset.clip); if (!v) return;
    if (canHover){
      a.addEventListener("pointerenter", e => { const was = box.classList.contains("on"); aim(e); if (!was){ x = tx; y = ty; } img.src = `/assets/posters/${v.slug}.webp`; vid.style.opacity = 0; box.classList.add("on");
        clearTimeout(t); t = setTimeout(() => { vid.src = `/videos/${v.slug}.mp4`; vid.onplaying = () => { vid.style.opacity = 1; }; vid.play().catch(() => {}); }, 130); });
      a.addEventListener("pointermove", aim, { passive: true });
      a.addEventListener("pointerleave", () => { clearTimeout(t); box.classList.remove("on"); vid.pause(); });
    }
    a.addEventListener("click", () => { $("form.brief").tip.value = a.dataset.tip; box.classList.remove("on"); vid.pause(); });
  });
}

/* ---------- 3. CULOARE: linia trece peste toate cadrele ---------- */
$$("[data-sweep]").forEach(sweep => {
  const cells = $$(".sw", sweep), graded = cells.map(c => $(".g", c)), line = $(".sweepline", sweep);
  let rects = [], W = 1, p = .5;
  const measure = () => { W = sweep.clientWidth; rects = cells.map(c => [c.offsetLeft, c.offsetWidth]); };
  const set = v => {
    p = Math.max(0, Math.min(1, v)); const x = p * W;
    graded.forEach((g, i) => { const out = 100 - Math.max(0, Math.min(100, (x - rects[i][0]) / rects[i][1] * 100));
      g.style.transform = `translateX(${-out}%)`; [...g.children].forEach(k => k.style.transform = `translateX(${out}%)`); });
    line.style.transform = `translateX(${x}px)`; line.setAttribute("aria-valuenow", Math.round(p * 100));
  };
  measure(); set(motion ? 0 : .5);
  new ResizeObserver(() => { measure(); set(p); }).observe(sweep);
  let drag = false;
  const at = e => set((e.clientX - sweep.getBoundingClientRect().left) / W);
  sweep.addEventListener("pointerdown", e => { drag = true; sweep.setPointerCapture(e.pointerId); at(e); });
  sweep.addEventListener("pointermove", e => { if (drag) at(e); });
  ["pointerup", "pointercancel"].forEach(ev => sweep.addEventListener(ev, () => drag = false));
  line.addEventListener("keydown", e => { const d = { ArrowLeft: -.05, ArrowRight: .05 }[e.key]; if (d){ e.preventDefault(); set(p + d); } });
  if (motion) ScrollTrigger.create({ trigger: ".sweepwrap", start: "top top", end: "bottom bottom",
    onUpdate: s => { if (!drag) set((s.progress - .06) / .8); } });
  /* raw și graded sunt jumătățile aceluiași fișier: mereu sincron. Cu două clipuri de 30 fps pornite deodată,
     Chrome coboară toată pagina la 30 fps. */
  const big = $("[data-pair]", sweep); if (!big) return;
  const cv = $$("canvas", big), cx = cv.map(c => c.getContext("2d", { alpha: false }));
  cv.forEach(c => { c.style.visibility = "hidden"; });
  let v = null, on = false, lastT = -1;
  const draw = () => {
    if (!on) return;
    if (v.readyState >= 2 && v.currentTime !== lastT){
      lastT = v.currentTime;
      const w = v.videoWidth / 2, h = v.videoHeight;
      cv.forEach((c, i) => {
        if (c.width !== w){ c.width = w; c.height = h; }
        cx[i].drawImage(v, i * w, 0, w, h, 0, 0, w, h); c.style.visibility = "visible";
      });
    }
    requestAnimationFrame(draw);
  };
  new IntersectionObserver(es => {
    const vis = es[es.length - 1].isIntersecting;
    if (vis && !v){ v = document.createElement("video"); v.className = "pairvid"; v.muted = v.loop = v.playsInline = true; v.src = big.dataset.pair; big.prepend(v); }
    if (vis && !on){ on = true; v.play().catch(() => {}); requestAnimationFrame(draw); }
    else if (!vis && on){ on = false; v.pause(); }
  }, { rootMargin: "200px" }).observe(sweep);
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
