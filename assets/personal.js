/* /personal/ — se încarcă după site.js, v4.js și GSAP. Scena 3D (logo-ul) e în cam3d.js, sursa în /src/mark.js. */
(() => {
const M = window.Magy; if (!M) return;
const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => M.VIDEOS.find(v => v.slug === id);
const motion = html.classList.contains("motion") && window.gsap && window.ScrollTrigger && M.gpu();
if (!motion) html.classList.remove("motion");
else { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

const sir = ($("[data-phones]").dataset.phones || "").split(",").map(byId).filter(Boolean);
$$("[data-open]").forEach(b => { b.onclick = () => { const id = b.dataset.open, v = byId(id); id === M.REEL.slug ? M.openFeed([M.REEL, ...sir], 0) : v.wide ? M.openVideo(v) : M.openFeed([v], 0); }; });
$$("video[data-auto]").forEach(v => { v.addEventListener("playing", () => v.classList.add("on"));
  if (motion) new IntersectionObserver(es => { const e = es[es.length - 1]; if (e.isIntersecting && !v.src) v.src = M.upright.matches ? v.dataset.m : v.dataset.auto; e.intersectionRatio > .5 ? v.play().catch(() => {}) : v.pause(); }, { threshold: [0, .5] }).observe(v); });

const wrap = $(".markwrap"), reel = $(".reel"), final = $(".final");
if (!motion) return;                       // fără mișcare: coperta filmului și butonul „Vezi cu sunet”

/* „Vezi filmul” duce la momentul în care filmul umple ecranul */
$$('a[href="#film"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); scrollTo({ top: wrap.offsetTop + (wrap.offsetHeight - innerHeight) * .97, behavior: "smooth" }); }));

const zone = {}, immerse = (k, v) => { zone[k] = v; html.classList.toggle("immersed", Object.values(zone).some(Boolean)); };
const intro = $(".intro"), end = $(".reel-end"), drum = $(".words div"), canvas = $(".rig"), finTxt = [...$(".final-txt").children];
/* textele se schimbă ca tăieturile dintr-un montaj: când scroll-ul trece de prag, nu odată cu el */
let beat = 0;
const fade = (el, show, dir) => { gsap.killTweensOf(el); if (show) gsap.fromTo(el, { autoAlpha: 0, y: 20 * dir }, { autoAlpha: 1, y: 0, duration: .55, delay: .15, ease: "power3.out" }); else gsap.to(el, { autoAlpha: 0, y: -12 * dir, duration: .2, ease: "power2.in" }); };
function setBeat(n){
  if (n === beat) return; const was = beat, dir = n > was ? 1 : -1; beat = n; if (n > 0 && n < 6 && reel.paused) reel.play().catch(() => {});
  if (n === 0) fade(intro, true, dir); else if (was === 0) fade(intro, false, dir);
  if (n === 5) fade(end, true, dir); else if (was === 5) fade(end, false, dir);
  gsap.to(drum, { yPercent: -20 * Math.min(n, 4), duration: .8, ease: "expo.inOut", overwrite: true }); immerse("film", n > 3);
}

M.lazyReel(reel);
const TURN = Math.PI * 2, tall = () => innerHeight > innerWidth;
const pose = {}, last = {}, open = { light: 0, ry: -1.5, dist: 26 }; let api = null, at = "film", tl, fin;
const apply = () => { if (!api) return; Object.assign(api.state, { ry: 0, rx: 0, x: 0, y: 0, split: 0, play: 0, win: 0, dive: 0 }, at === "final" ? last : pose);
  if (at === "film"){ api.state.ry += open.ry; api.state.dist += open.dist; } api.state.light = open.light; api.touch(); };
function build(){
  [tl, fin].forEach(t => { if (t){ t.scrollTrigger.kill(); t.kill(); } });
  const t = tall(), low = innerHeight < 720, D = t ? 130 : 78;
  Object.assign(pose, { ry: -.62, rx: .16, x: t ? 0 : 7.5, y: t ? 3.5 : 1.2, dist: D, split: 0, play: 0, win: 0, dive: 0 });
  tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onUpdate: apply, scrollTrigger: { trigger: wrap, start: "top top", end: "bottom bottom", scrub: .5,
    onUpdate: s => { const p = s.progress; setBeat(p < .07 ? 0 : p < .2 ? 1 : p < .33 ? 2 : p < .47 ? 3 : p < .9 ? 4 : 5); reel.style.opacity = p > .9 ? 1 : 0; } } });
  tl.to(pose, { ry: TURN, duration: .46, ease: "power1.inOut" }, .02).to(pose, { x: t ? 0 : 10, duration: .12 }, .02).to(pose, { x: 0, y: 0, rx: 0, duration: .15 }, .35).to(pose, { dist: D * 1.12, duration: .3 }, .06)
    .to(pose, { split: 1, duration: .16, ease: "power3.in" }, .46).to(pose, { play: 1, duration: .2, ease: "power2.inOut" }, .47).to(pose, { dist: D * .8, duration: .2 }, .48)
    .to(pose, { win: 1, duration: .1, ease: "none" }, .6).to(pose, { dive: 1, duration: .24, ease: "power2.in" }, .655).to({}, { duration: .105 }, .895);
  Object.assign(last, { ry: -2.7, rx: .1, x: 0, y: t ? (low ? 11 : 9.5) : 6.2, dist: t ? (low ? 178 : 150) : 110, split: .8, play: 0, win: 0, dive: 0 });
  fin = gsap.timeline({ defaults: { ease: "power2.out" }, onUpdate: apply, scrollTrigger: { trigger: final, start: "top 80%", end: "bottom bottom", scrub: .5, onUpdate: s => setFinal(s.progress > .5) } });
  fin.to(last, { split: 0, duration: .55, ease: "power3.out" }, .08).to(last, { ry: -.3, duration: .85 }, 0).to({}, { duration: .1 }, .9);
  apply();
}
let said = false;
const setFinal = v => { if (v === said) return; said = v; gsap.killTweensOf(finTxt); if (v) gsap.fromTo(finTxt, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .7, ease: "expo.out", stagger: .07 }); else gsap.to(finTxt, { autoAlpha: 0, y: 14, duration: .2, ease: "power2.in" }); };
gsap.set([finTxt, end], { autoAlpha: 0 });
build();
let mode = tall(); addEventListener("resize", () => { if (tall() !== mode){ mode = tall(); build(); ScrollTrigger.refresh(); } });

const mount = k => { if (at !== k){ at = k; k === "final" ? $(".final-stage").prepend(canvas) : reel.before(canvas); api.resize(); apply(); } api.start(); };
const s = document.createElement("script"); s.src = "/assets/cam3d.js?v=7";
s.onload = async () => {
  api = MagyCam.mark({ canvas, video: reel, lite: Math.min(screen.width, screen.height) < 700 }); await api.ready; M.mark = api; html.classList.add("live"); apply();
  new IntersectionObserver(es => { const vis = es[es.length - 1].isIntersecting; immerse("film", vis && beat > 3); if (vis){ mount("film"); if (beat > 0) reel.play().catch(() => {}); } else { reel.pause(); if (at === "film") api.stop(); } }).observe(wrap);
  new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) mount("final"); else if (at === "final") api.stop(); }, { rootMargin: "12% 0px" }).observe(final);
  ScrollTrigger.create({ trigger: final, start: "top 40%", end: "bottom 60%", onToggle: s => immerse("final", s.isActive) });
  ScrollTrigger.create({ trigger: "#an", start: "top 40%", end: "bottom 60%", onToggle: s => immerse("an", s.isActive) });
  ScrollTrigger.create({ trigger: "#culise", start: "top 40%", end: "bottom 60%", onToggle: s => immerse("bts", s.isActive) });
  ScrollTrigger.create({ trigger: "#an", start: "top 50%", end: "max", onToggle: s => s.isActive ? reel.pause() : at === "film" && reel.play().catch(() => {}) });
  const far = scrollY > innerHeight * .4;
  gsap.to(open, { light: 1, duration: far ? .4 : 1.5, ease: "power2.inOut", onUpdate: apply }); gsap.to(open, { ry: 0, dist: 0, duration: far ? .4 : 2.2, ease: "expo.out", onUpdate: apply });
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) addEventListener("pointermove", e => api.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
};
document.body.appendChild(s);
addEventListener("load", () => ScrollTrigger.refresh()); document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
