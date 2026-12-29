/* Magy Production — paginile din interior (branduri, servicii, contact). Se încarcă după site.js și v4.js. */
(() => {
const M = window.Magy; if (!M) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, EN = document.documentElement.lang === "en";
const byId = id => M.VIDEOS.find(v => v.slug === id);

/* montajul din spate: poza stă pe loc până pornește clipul, iar clipul merge doar cât e pe ecran */
if (!calm) $$(".pic[data-src]").forEach(pic => {
  let v = null;
  M.upright.addEventListener("change", () => { if (v){ const on = !v.paused; v.classList.remove("on"); v.src = M.upright.matches ? pic.dataset.m : pic.dataset.src; if (on) v.play().catch(() => {}); } });
  new IntersectionObserver(es => {
    if (es[es.length - 1].isIntersecting){
      if (!v){ v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = M.upright.matches ? pic.dataset.m : pic.dataset.src;
        v.addEventListener("playing", () => v.classList.add("on")); $("picture", pic).after(v); }
      v.play().catch(() => {});
    } else if (v) v.pause();
  }, { threshold: .15 }).observe(pic);
});

/* cât timp prima imagine ocupă ecranul, butonul de WhatsApp stă ascuns (altfel acoperă „Cere ofertă”) */
const hero = $(".lead");
if (hero) new IntersectionObserver(es => document.documentElement.classList.toggle("immersed", es[es.length - 1].intersectionRatio > .45), { threshold: [.45] }).observe(hero);

/* butoanele „Vezi clipurile” deschid clipurile paginii pe tot ecranul */
$$("[data-feed]").forEach(b => b.addEventListener("click", () => M.openFeed(b.dataset.feed.split(",").map(byId).filter(Boolean), 0)));
/* numele scurte de pe cartonașe: pagina spune deja despre ce brand e vorba */
$$("[data-caps]").forEach(s => { const c = s.dataset.caps.split("|"); $$(".phone .lab b", s).forEach((b, i) => { if (c[i]) b.textContent = c[i]; }); });

/* culoarea: linia trece singură o dată, când ajunge pe ecran, apoi o mută omul */
$$("[data-sweep]").forEach(el => {
  const s = M.sweep(el, calm ? .5 : 0); if (calm) return;
  new IntersectionObserver((es, io) => { if (!es.some(e => e.isIntersecting)) return; io.disconnect(); const t0 = performance.now(), D = 2600;
    (function step(t){ const k = Math.min(1, Math.max(0, (t - t0) / D)); if (s.busy()) return; s.set(.6 * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); })(t0);
  }, { threshold: .45 }).observe(el);
});

/* următorul brand: imaginea lui devine prima imagine a paginii următoare */
const next = $(".next6"), lead = $(".lead .pic");
if (next && lead) next.addEventListener("click", e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; lead.style.viewTransitionName = "none"; $(".pic", next).style.viewTransitionName = "lead"; });
addEventListener("pageswap", e => { const v = e.viewTransition; if (v) [v.ready, v.finished].forEach(p => p.catch(() => {})); });   // trecerea întreruptă nu e o eroare
addEventListener("pageshow", e => { if (e.persisted && next && lead){ lead.style.viewTransitionName = ""; $(".pic", next).style.viewTransitionName = ""; } });

/* contact: dacă omul vine de la un clip, îl vede lângă formular */
const form = $("form.brief"), ref = new URLSearchParams(location.search.slice(1) + "&" + location.hash.slice(1)).get("ref"), clip = ref && byId(ref);
if (form && clip){
  const d = document.createElement("div"); d.className = "refclip" + (clip.wide ? " wide" : "");
  d.innerHTML = `<img alt="" src="/assets/posters/${clip.slug}.webp"><div><span>${EN ? "You want something like" : "Vrei ceva asemănător cu"}</span><b></b></div>`;
  $("b", d).textContent = typeof clip.title === "object" ? clip.title[EN ? "en" : "ro"] : clip.title;
  form.prepend(d); form.ref.closest("label").classList.add("sr-only");
}
})();
