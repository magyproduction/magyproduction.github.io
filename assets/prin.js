/* Magy Production — tranziția de sticlă condusă de scroll: triunghiul din logo trece peste un film și îl aduce pe următorul.
   Razele le face sticla.js, ca între filmele de pe prima pagină; aici momentul îl dă derularea, așa că omul o poate opri, privi și întoarce.
   Fără mișcare (cerută de om, economie de date) sau dacă placa video nu duce rămâne o imagine din mijlocul trecerii. */
(() => {
const M = window.Magy, box = document.querySelector("[data-prin]"); if (!M || !box) return;
if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData) || !M.gpu()) return;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), root = document.documentElement, LAST = .975, adr = M.adr;
const stage = box.querySelector(".prin-stage"), poza = stage.querySelector("picture"), glass = document.createElement("canvas"), txt = stage.querySelector(".prin-txt"), gata = txt.querySelector("span"), fin = document.createElement("div"), m = () => M.upright.matches ? "m/" : "";
let gl = null, at = 0, before = 0, raf = 0, live = false, pornit = false, scris = "", vorba = "", greu = 0;

const films = box.dataset.prin.split(",").map(slug => {
  const pic = document.createElement("div"), img = new Image(), f = { pic, img, vid: null, merge: false }; pic.className = "prin-film"; img.alt = ""; pic.append(img);
  f.dress = () => { img.src = adr(`/assets/posters/${m()}film-${slug}.webp`); if (f.vid){ f.vid.remove(); f.vid = null; } f.merge = false; };
  f.load = () => { if (f.vid) return; const v = f.vid = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = adr(`/videos/${m()}film-${slug}.mp4`); v.addEventListener("playing", () => v.classList.add("on")); pic.append(v); };
  f.run = on => { if (on === f.merge) return; f.merge = on; if (on){ f.load(); f.vid.play().catch(() => {}); } else if (f.vid) f.vid.pause(); };
  f.sursa = () => f.vid && f.vid.classList.contains("on") && f.vid.readyState > 1 ? f.vid : img.complete && img.naturalWidth ? img : null;            // coperta e chiar primul cadru al filmului
  return f;
});
const [A, B] = films; glass.className = "sticla"; glass.setAttribute("aria-hidden", "true"); poza.remove(); stage.prepend(A.pic, B.pic, glass); const loc = gata.parentNode; fin.className = "prin-txt fin"; fin.append(document.createElement("p")); fin.firstChild.append(gata); stage.append(fin); fin.style.opacity = 0; box.classList.add("viu"); B.pic.style.visibility = "hidden";

function renunta(){ gl = null; live = false; cancelAnimationFrame(raf); raf = 0; [ochi, vede].forEach(o => o.disconnect()); films.forEach(f => { f.run(false); f.pic.remove(); }); glass.remove(); fin.remove(); loc.append(gata); stage.prepend(poza); stage.style.clipPath = ""; stage.style.removeProperty("--v"); txt.style.opacity = txt.style.transform = ""; box.classList.remove("viu"); root.classList.remove("inprin"); }
function start(){ pornit = true; films.forEach(f => f.dress()); A.load(); B.load();
  const s = document.createElement("script"); s.src = "/assets/sticla.js?v=2"; s.onerror = renunta; s.onload = () => (window.requestIdleCallback || setTimeout)(async () => { gl = await M.sticla(glass); if (!gl) return renunta(); gl.masoara(); scris = ""; }); document.head.append(s); }
glass.addEventListener("webglcontextlost", () => { gl = null; });

function arata(p, misc){
  const b = B.sursa(); let sticla = !!(gl && b && p > 0 && p < 1);
  if (sticla){ const id = `${p.toFixed(5)} ${misc.toFixed(2)} ${b.currentTime || 0} ${glass.width}`; if (id !== scris){ sticla = gl.deseneaza(p, 1, b, 1 - clamp((p - LAST) / (1 - LAST)), misc); scris = id; } }        // pe loc și fără cadru nou în film: nimic de redesenat
  glass.style.visibility = sticla ? "visible" : "hidden"; const trecut = p > (sticla ? LAST : .5); A.pic.style.visibility = trecut ? "hidden" : "visible"; B.pic.style.visibility = trecut ? "visible" : "hidden";
}
function tick(now){
  raf = 0; if (!live) return; const r = box.getBoundingClientRect(), H = innerHeight, dt = now - before, t = clamp((-r.top / (r.height - H) - .11) / .75), was = at; before = now;
  at += (t - at) * (1 - Math.exp(-Math.min(64, dt || 16) / 85)); if (Math.abs(t - at) < .0004) at = t;
  const intra = clamp(r.top / (H * .88)), lat = innerWidth < H ? 7 : 15; stage.style.clipPath = intra ? `inset(0 ${(lat * intra).toFixed(2)}% round ${(32 * intra).toFixed(1)}px)` : "";                                    // ca filmele de pe prima pagină: se deschide până umple ecranul
  const a = 1 - clamp((at - .06) / .13), z = clamp((at - .9) / .1), v = `${a.toFixed(3)} ${z.toFixed(3)}`;                                    // textul pleacă înaintea sticlei, iar la capăt vine urmarea lui
  if (v !== vorba){ vorba = v; txt.style.opacity = a; txt.style.transform = `translateY(${(-22 * (1 - a)).toFixed(1)}px)`; fin.style.opacity = z; fin.style.transform = `translateY(${(22 * (1 - z)).toFixed(1)}px)`; stage.style.setProperty("--v", Math.max(a, z).toFixed(3)); }
  A.run(at < LAST); B.run(at > .02); arata(at, clamp(Math.abs(at - was) * 60));
  if (gl && at > .1 && at < .9 && dt > 24 && dt < 200){ if (++greu > 40 && gl.coboara()){ greu = 0; gl.masoara(); scris = ""; } } else if (greu) greu -= .25;                                                              // merge greu: mai puține probe
  root.classList.toggle("inprin", r.top < H * .4 && r.bottom > H * .6); raf = requestAnimationFrame(tick);
}
const ochi = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting && !pornit) start(); }, { rootMargin: "150% 0px" }); ochi.observe(box);
const vede = new IntersectionObserver(es => { live = es[es.length - 1].isIntersecting; if (live && !raf){ before = performance.now(); raf = requestAnimationFrame(tick); } else if (!live){ films.forEach(f => f.run(false)); root.classList.remove("inprin"); } }); vede.observe(box);
M.upright.addEventListener("change", () => { if (pornit){ films.forEach(f => f.dress()); A.load(); B.load(); } });
addEventListener("resize", () => { if (gl){ gl.masoara(); scris = ""; } });
})();
