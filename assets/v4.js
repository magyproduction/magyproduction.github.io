/* Magy Production — prima pagină, reels, feed, pagini de client. Se încarcă după /assets/site.js (folosește window.Magy). */
(() => {
const M = window.Magy; if (!M) return;
const V = M.VIDEOS, adr = M.adr;
const EN = (document.documentElement.lang || "ro").startsWith("en");
const CAT = EN ? { clinici: "Clinics", branduri: "Brands", horeca: "Hospitality", auto: "Automotive", evenimente: "Events", cinematic: "Cinematic", personal: "Personal" }
               : { clinici: "Clinici", branduri: "Branduri", horeca: "HoReCa", auto: "Automotive", evenimente: "Evenimente", cinematic: "Cinematic", personal: "Personal" };
const TX = EN ? { all: "All", want: "I want a video like this →", on: "Sound on", off: "Sound off", close: "Close", sound: "Sound", play: "▶ Play" }
              : { all: "Toate", want: "Vreau un video ca ăsta →", on: "Sunet pornit", off: "Sunet oprit", close: "Închide", sound: "Sunet", play: "▶ Play" };
const refLink = slug => `${EN ? "/en" : ""}/contact/#ref=${encodeURIComponent(slug)}`;
const byId = id => V.find(v => v.slug === id);
const title = v => typeof v.title === "object" ? (EN ? v.title.en : v.title.ro) : v.title;
const tcode = (s, fps = 30) => { const f = Math.floor(s * fps); const ff = f % fps, ss = Math.floor(f / fps);
  return [Math.floor(ss / 3600), Math.floor(ss / 60) % 60, ss % 60, ff].map(n => String(n).padStart(2, "0")).join(":"); };
const dur = s => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches;
/* sirurile folosesc clipuri scurte si mici din /videos/m/; clipul intreg se incarca abia cand il deschizi */
const lean = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData);
const clipNo = v => "A" + String(V.indexOf(v) + 1).padStart(3, "0");

/* ---------- HERO: showreel (fără sunet) + timecode ---------- */
const hv = document.querySelector(".hero video");
if (hv){
  const tc = document.querySelector(".hud .tc");
  const tick = () => { if (tc) tc.textContent = "TC " + tcode(hv.currentTime || 0); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

/* ---------- FEED pe tot ecranul ---------- */
const ico = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SPK = '<path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z" fill="currentColor"/>', I_OFF = ico(SPK + '<path d="M16 9.5l5 5M21 9.5l-5 5"/>'), I_ON = ico(SPK + '<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/>'), I_X = ico('<path d="M6 6l12 12M18 6L6 18"/>');
let feed, feedList, feedObs, feedFrom, soundOn = false, current = null;
function buildFeed(){
  feed = document.createElement("div"); feed.className = "feed"; feed.setAttribute("role", "dialog"); feed.setAttribute("aria-modal", "true"); feed.setAttribute("aria-label", EN ? "Clips" : "Clipuri");
  feed.innerHTML = `<div class="bar"><span class="mono cnt"></span><div style="display:flex;gap:8px"><button class="snd" aria-label="${TX.sound}">${I_OFF}</button><button class="x" aria-label="${TX.close}">${I_X}</button></div></div><div class="list"></div>`;
  document.body.appendChild(feed); feedList = feed.querySelector(".list");
  feed.querySelector(".x").onclick = closeFeed;
  feed.querySelector(".snd").onclick = () => toggleSound();
  addEventListener("keydown", e => {
    if (!feed.classList.contains("open")) return;
    if (e.key === "Escape") closeFeed();
    if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); feedList.scrollBy({ top: (e.key === "ArrowDown" ? 1 : -1) * innerHeight, behavior: "smooth" }); }
    if (e.key === " " && current){ e.preventDefault(); current.paused ? current.play() : current.pause(); }
  });
}
function toggleSound(force){
  soundOn = force === undefined ? !soundOn : force;
  feed.querySelector(".snd").innerHTML = soundOn ? I_ON : I_OFF;
  feed.querySelectorAll("video").forEach(v => v.muted = !soundOn);
  if (current) { const h = current.closest(".item").querySelector(".muted-hint"); h.textContent = soundOn ? TX.on : TX.off; h.classList.add("show"); setTimeout(() => h.classList.remove("show"), 900); }
}
function openFeed(list, start){
  if (!feed) buildFeed();
  feedList.innerHTML = ""; if (feedObs) feedObs.disconnect();
  list.forEach((v, i) => {
    const it = document.createElement("section"); it.className = "item"; it.dataset.i = i;
    it.innerHTML = `<div class="stage9"><div class="progress"><i></i></div><video playsinline loop preload="none" poster="${adr(`/assets/posters/${v.slug}.webp`)}"></video>
      <div class="tap"></div><div class="muted-hint mono"></div>
      <div class="ov"><b></b><span class="mono"></span><a class="btn" href="${refLink(v.slug)}">${TX.want}</a></div></div>`;
    it.querySelector("b").textContent = title(v);
    it.querySelector(".ov .mono").textContent = [...v.cats.map(c => CAT[c]), dur(v.d)].join(" · ");
    const vid = it.querySelector("video"); vid.dataset.src = adr(`/videos/${v.slug}.mp4`); vid.muted = !soundOn;
    vid.addEventListener("timeupdate", () => { if (vid.duration) it.querySelector(".progress i").style.width = (vid.currentTime / vid.duration * 100) + "%"; });
    it.querySelector(".tap").onclick = () => !v.mut ? toggleSound() : vid.paused ? vid.play().catch(() => {}) : vid.pause();                                             // clipul fără sunet: atingerea îl oprește și îl pornește
    feedList.appendChild(it);
  });
  const load = el => { const v = el && el.querySelector("video"); if (v && !v.src) { v.src = v.dataset.src; v.preload = "auto"; } };
  feedObs = new IntersectionObserver(es => es.forEach(e => {
    const vid = e.target.querySelector("video");
    if (e.isIntersecting && e.intersectionRatio > .6){
      load(e.target); load(e.target.nextElementSibling);
      current = vid; vid.muted = !soundOn; vid.play().catch(() => {});
      feed.querySelector(".cnt").textContent = (+e.target.dataset.i + 1) + " / " + list.length; feed.querySelector(".snd").hidden = !!list[e.target.dataset.i].mut;
    } else { vid.pause(); }
  }), { root: feedList, threshold: [0, .6, 1] });
  feedList.querySelectorAll(".item").forEach(el => feedObs.observe(el));
  feedFrom = document.activeElement; feed.classList.add("open"); document.documentElement.style.overflow = "hidden"; feed.querySelector(".x").focus({ preventScroll: true });
  const target = feedList.children[start || 0];
  requestAnimationFrame(() => { feedList.scrollTop = target.offsetTop; });
}
function closeFeed(){
  feed.classList.remove("open"); document.documentElement.style.overflow = "";
  feed.querySelectorAll("video").forEach(v => { v.pause(); v.removeAttribute("src"); v.load(); });
  current = null; if (feedFrom && feedFrom.isConnected) feedFrom.focus({ preventScroll: true });
}

/* ---------- șir de telefoane ---------- */
function phoneCard(v, onOpen){
  const el = document.createElement("div"); el.className = "phone"; el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", title(v));
  el.innerHTML = `<div class="scr"><div class="notch"></div><img loading="lazy" alt="${title(v)}" src="${adr(`/assets/posters/${v.slug}.webp`)}"><div class="lab"><b></b><span class="mono"></span></div></div>
    <div class="meta mono"><span><i>●</i> ${clipNo(v)}</span><span>${dur(v.d)}</span></div>`;
  el.querySelector("b").textContent = title(v);
  el.querySelector(".lab .mono").textContent = v.cats.map(c => CAT[c]).join(" · ");
  let vid = null;
  el.play = () => { if (!vid){ vid = document.createElement("video"); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.src = adr(`/videos/m/${v.slug}.mp4`);
      vid.addEventListener("playing", () => el.classList.add("live")); el.querySelector(".scr").insertBefore(vid, el.querySelector(".lab")); }
    vid.play().catch(() => {}); };
  el.stop = () => { if (vid){ vid.pause(); el.classList.remove("live"); } };
  if (canHover){ el.onmouseenter = el.play; el.onmouseleave = el.stop; }
  el.onclick = onOpen; el.onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); onOpen(); } };
  return el;
}
/* pe telefon în picioare montajele au doar coloana din mijloc: fișiere de 3-4 ori mai mici, în /videos/m/ */
const upright = matchMedia("(max-width:700px) and (max-aspect-ratio:1/1)");
/* camera 3D cere o placă video; desenată din procesor ar îngheța pagina, așa că acolo rămâne varianta fără mișcare */
let placa; const gpu = () => placa ??= (() => { try { const gl = o => document.createElement("canvas").getContext("webgl2", o); let g = gl({ failIfMajorPerformanceCaveat: true });
  if (!g && !navigator.userAgentData) g = gl(); if (!g) return false;                  // Chrome spune singur dacă desenează din procesor; la celelalte mă uit la numele plăcii
  const x = g.getExtension("WEBGL_debug_renderer_info");
  return !/swiftshader|llvmpipe|softpipe|basic render|software/i.test(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ""); } catch { return false; } })();
/* filmul mare se descarcă de la primul gest, nu odată cu pagina */
const lazyReel = v => { const go = () => { ["scroll", "pointerdown", "keydown"].forEach(e => removeEventListener(e, go)); v.preload = "auto"; }; ["scroll", "pointerdown", "keydown"].forEach(e => addEventListener(e, go, { passive: true })); };
Object.assign(M, { openFeed, phoneCard, upright, gpu, lazyReel });   // folosite și în v6.js
document.querySelectorAll("[data-phones]").forEach(strip => {
  const only = strip.dataset.phones ? strip.dataset.phones.split(",") : null;
  const chips = strip.dataset.chips ? document.getElementById(strip.dataset.chips) : null;
  const all = only ? only.map(byId).filter(Boolean) : V.filter(v => !v.wide);
  let active = "all";
  let touchObs = null;
  function render(){
    const list = all.filter(v => active === "all" || v.cats.includes(active));
    strip.innerHTML = ""; if (touchObs) touchObs.disconnect();
    list.forEach((v, i) => strip.appendChild(phoneCard(v, () => openFeed(list, i))));
    if (!canHover && !lean){   // pe telefon pornește clipul din mijlocul șirului, doar cât șirul e pe ecran
      touchObs = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.intersectionRatio > .7 ? e.target.play() : e.target.stop()),
        { threshold: [0, .7] });
      strip.querySelectorAll(".phone").forEach(p => touchObs.observe(p));
    }
    strip.scrollLeft = 0;
  }
  if (chips){
    const keys = ["all", ...Object.keys(CAT).filter(k => all.some(v => v.cats.includes(k)))];
    keys.forEach(k => { const b = document.createElement("button"); b.textContent = k === "all" ? TX.all : CAT[k]; if (k === active) b.className = "on";
      b.onclick = () => { active = k; chips.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); render(); }; chips.appendChild(b); });
  }
  const nav = strip.nextElementSibling && strip.nextElementSibling.classList.contains("phones-nav") ? strip.nextElementSibling : null;
  if (nav){ const step = () => strip.querySelector(".phone").offsetWidth + 20;
    nav.querySelector(".prev").onclick = () => strip.scrollBy({ left: -2 * step(), behavior: "smooth" });
    nav.querySelector(".next").onclick = () => strip.scrollBy({ left: 2 * step(), behavior: "smooth" }); }
  render();
});

/* ---------- filme orizontale ---------- */
document.querySelectorAll("[data-films]").forEach(box => {
  const list = box.dataset.films ? box.dataset.films.split(",").map(byId).filter(Boolean) : V.filter(v => v.wide);
  box.innerHTML = "";
  list.forEach(v => {
    const el = document.createElement("div"); el.className = "film"; el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", title(v));
    el.innerHTML = `<img loading="lazy" alt="${title(v)}" src="${adr(`/assets/posters/${v.slug}.webp`)}"><div class="top mono"><span>${clipNo(v)}</span><span>2.39:1 · ${dur(v.d)}</span></div>
      <div class="lab"><b></b><span class="mono">${TX.play}</span></div>`;
    el.querySelector("b").textContent = title(v);
    let vid = null;
    if (canHover){
      el.onmouseenter = () => { if (!vid){ vid = document.createElement("video"); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.src = adr(`/videos/film-${v.slug}.mp4`);      // bucla scurtă; filmul întreg se încarcă abia la click
        vid.addEventListener("playing", () => el.classList.add("live")); el.insertBefore(vid, el.children[1]); } vid.play().catch(() => {}); };
      el.onmouseleave = () => { if (vid){ vid.pause(); el.classList.remove("live"); } };
    }
    el.onclick = () => M.openVideo(v); el.onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); M.openVideo(v); } };
    box.appendChild(el);
  });
});

/* ---------- culoare: linia trece peste toate cadrele. În stânga ei e imaginea din cameră, în dreapta cea colorată,
   ca în titlu; v = cât din cadru e colorat ---------- */
M.sweep = (sweep, start) => {
  const cells = [...sweep.querySelectorAll(".sw")], graded = cells.map(c => c.querySelector(".g")), line = sweep.querySelector(".sweepline");
  let rects = [], W = 1, p = .5;
  const measure = () => { W = sweep.clientWidth; rects = cells.map(c => [c.offsetLeft, c.offsetWidth]); };
  const set = v => {
    p = Math.max(0, Math.min(1, v)); const x = (1 - p) * W;
    graded.forEach((g, i) => { const out = Math.max(0, Math.min(100, (x - rects[i][0]) / rects[i][1] * 100));
      g.style.transform = `translateX(${out}%)`; [...g.children].forEach(k => k.style.transform = `translateX(${-out}%)`); });
    line.style.transform = `translateX(${x}px)`; line.setAttribute("aria-valuenow", Math.round(p * 100));
  };
  measure(); set(start);
  new ResizeObserver(() => { measure(); set(p); }).observe(sweep);
  let drag = false;
  const at = e => set(1 - (e.clientX - sweep.getBoundingClientRect().left) / W);
  sweep.addEventListener("pointerdown", e => { drag = true; sweep.setPointerCapture(e.pointerId); at(e); });
  sweep.addEventListener("pointermove", e => { if (drag) at(e); });
  ["pointerup", "pointercancel"].forEach(ev => sweep.addEventListener(ev, () => drag = false));
  line.addEventListener("keydown", e => { const d = { ArrowLeft: .05, ArrowUp: .05, ArrowRight: -.05, ArrowDown: -.05 }[e.key]; if (d){ e.preventDefault(); set(p + d); } });
  /* raw și graded sunt jumătățile aceluiași fișier: mereu sincron. Cu două clipuri de 30 fps pornite deodată,
     Chrome coboară toată pagina la 30 fps. */
  const api = { set, busy: () => drag }, big = sweep.querySelector("[data-pair]"); if (!big) return api;
  const cv = [...big.querySelectorAll("canvas")], cx = cv.map(c => c.getContext("2d", { alpha: false }));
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
  if (lean) return api;      // mișcare redusă sau economie de date: rămân pozele
  new IntersectionObserver((es, io) => { if (!es.some(e => e.isIntersecting)) return; io.disconnect();
    v = document.createElement("video"); v.className = "pairvid"; v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = big.dataset.pair; big.prepend(v);
    new IntersectionObserver(es => { const vis = es[es.length - 1].intersectionRatio >= .5;      // se încarcă din timp, dar merge doar cât se vede cel puțin jumătate
      if (vis && !on){ on = true; v.play().catch(() => {}); requestAnimationFrame(draw); } else if (!vis && on){ on = false; v.pause(); } }, { threshold: .5 }).observe(sweep);
  }, { rootMargin: "200px" }).observe(sweep);
  return api;
};

/* ---------- color grading pe video ---------- */
document.querySelectorAll(".vba").forEach(box => {
  const [raw, gr] = box.querySelectorAll("video"), line = box.querySelector(".line");
  const set = x => { const r = box.getBoundingClientRect(); const p = Math.max(2, Math.min(98, (x - r.left) / r.width * 100));
    gr.style.clipPath = `inset(0 0 0 ${p}%)`; line.style.left = p + "%"; };
  let drag = false;
  box.addEventListener("pointerdown", e => { drag = true; box.setPointerCapture(e.pointerId); set(e.clientX); });
  box.addEventListener("pointermove", e => { if (drag) set(e.clientX); });
  ["pointerup", "pointercancel"].forEach(ev => box.addEventListener(ev, () => drag = false));
  gr.addEventListener("timeupdate", () => { if (Math.abs(raw.currentTime - gr.currentTime) > .06) raw.currentTime = gr.currentTime; });
  const io = new IntersectionObserver(es => es.forEach(e => { [raw, gr].forEach(v => e.isIntersecting ? v.play().catch(() => {}) : v.pause()); }), { threshold: .3 });
  io.observe(box);
});
})();
