/* Magy Production — „2026” pe /personal/: vin spre cameră, cu anul scris pe cer în spatele meu; camera intră prin obiectiv, iar înăuntru rulează reelul anului.
   Cadrele (filmarea + obiectivul randat în Blender) vin într-un singur fișier, ca la in3d.js: [câte sunt] [(numărul cadrului, lungimea) × câte sunt] [cadrele AVIF].
   Aici ordinea din fișier e din gros în fin (întâi tot al 8-lea cadru): pe internet slab scena se mișcă după prima zecime descărcată și se rafinează din mers.
   În a doua parte sticla obiectivului e transparentă, iar sub ea se desenează primul cadru al reelului. De la capăt preia elementul video.
   Fără mișcare (cerută de om, economie de date, browser vechi) rămân poza, textul și butonul. */
(() => {
const M = window.Magy, box = document.querySelector("[data-an]"); if (!M || !box) return;
if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData) || !window.Worker || !window.createImageBitmap || !M.gpu()) return;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, net = a => a * a * (3 - 2 * a), wide = matchMedia("(min-aspect-ratio:13/10)");

const LUCRU = `let b, h = [], ord = [], got = 0, gata = 0;
const da = async i => { try { const m = await createImageBitmap(new Blob([b.subarray(...h[i])], { type: "image/avif" })); postMessage({ i, m }, [m]); } catch { postMessage({ rau: 1 }); } };
onmessage = async ({ data: d }) => { if (d.i >= 0) return da(d.i);
  try { const f = await fetch(d.url); if (!f.ok) throw 0; const r = f.body.getReader(); let c = new Uint8Array(0);
    for (;;){ const { done, value: v } = await r.read(); if (done) break;
      if (b){ b.set(v, got); got += v.length; }
      else { const x = new Uint8Array(c.length + v.length); x.set(c); x.set(v, c.length); c = x; const w = new DataView(c.buffer), n = c.length > 3 ? w.getUint32(0, true) : 0, s = 4 + 8 * n; if (!n || c.length < s) continue;
        let o = s; for (let i = 0; i < n; i++){ const nr = w.getUint32(4 + 8 * i, true), l = w.getUint32(8 + 8 * i, true); ord.push(nr); h[nr] = [o, o + l]; o += l; } b = new Uint8Array(o); b.set(c); got = c.length; postMessage({ n }); }
      const nou = []; while (gata < ord.length && h[ord[gata]][1] <= got) nou.push(ord[gata++]); if (nou.length) postMessage({ nou }); }
  } catch { if (gata < 24) postMessage({ rau: 1 }); } };`;                      // dacă pică netul pe la jumătate, scena merge cu cadrele venite până atunci

/* din omul.py: câte cadre are mersul și câte intrarea; raza sticlei și centrul ei în cadru, la începutul și la capătul intrării (raza crește geometric, ca la o apropiere adevărată).
   de / mers / intra / strans / tot = momentele scenei, în ecrane derulate de când s-a lipit de marginea de sus */
const FEL = { inalt: { W: 864, H: 1536, mers: 77, intra: 46, r: [28.97, 1046.4], a: [438.2, 793.8], b: [449.3, 852.5], t: { de: -.45, mers: 1.15, intra: 2.05, tot: 2.8 } },
  lat: { W: 1920, H: 1080, mers: 77, intra: 38, r: [61.64, 1236], a: [973.3, 791.9], b: [998.4, 540], t: { de: -.45, mers: 1.15, intra: 1.95, strans: [2, 2.6], tot: 3.25 } } };
const OCHI = "/assets/posters/reel-2026.webp", IRIS = [.52, .555];                                                      // unde e irisul în primul cadru al reelului

const stage = box.querySelector(".an-stage"), pic = box.querySelector(".an-pic"), panou = box.querySelector(".an-reel"), vid = panou.querySelector("video");
const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { alpha: false }), lum = document.createElement("canvas"), lctx = lum.getContext("2d", { alpha: false }), poza = new Image();
canvas.className = "an-c"; canvas.setAttribute("aria-hidden", "true"); pic.after(canvas); lum.className = "an-lum"; lum.width = 18; lum.height = 32; lum.setAttribute("aria-hidden", "true"); stage.prepend(lum); poza.alt = ""; panou.append(poza); box.classList.add("viu"); vid.preload = "none";

let F, kind, ochi = null, acoperit = false, w = null, N = 0, cate = 0, ok = [], bmp = new Map(), sent = new Set(), at = 0, dir = 1, u = 0, live = false, desen = "", asezat = "", raf = 0, before = 0, merge = false, gata = false, inauntru = false, S = null, ultim = 0;
const stop = () => { if (w) w.terminate(); w = null; N = cate = 0; ok = []; bmp.forEach(m => m.close()); bmp.clear(); sent.clear(); desen = asezat = ""; canvas.classList.remove("on"); };
const fail = () => { stop(); cancelAnimationFrame(raf); live = false; aproape.disconnect(); vede.disconnect(); reel(false); [canvas, lum].forEach(e => e.remove()); stage.style.clipPath = ""; panou.removeAttribute("style"); box.classList.remove("viu", "gata", "lat", "ajuns"); if (window.ScrollTrigger) ScrollTrigger.refresh(); };      // rămân poza și butonul
const fel = () => { kind = wide.matches ? "lat" : "inalt"; F = FEL[kind]; box.classList.toggle("lat", kind === "lat"); masoara(); };                           // înălțimea scenei se știe de la început, ca restul paginii să nu se mute
function start(){
  if (!poza.src){ poza.src = OCHI; fetch(OCHI).then(r => r.blob()).then(b => createImageBitmap(b)).then(m => { ochi = m; desen = ""; }).catch(fail); }        // decodat din timp, nu la primul desen
  w = new Worker(URL.createObjectURL(new Blob([LUCRU], { type: "text/javascript" })));
  w.onerror = fail; w.onmessage = ({ data: d }) => { if (d.rau) return fail(); if (d.n){ N = d.n; return; } if (d.nou){ d.nou.forEach(i => { ok[i] = 1; }); cate += d.nou.length; return cere(); } sent.delete(d.i); bmp.set(d.i, d.m); desen = ""; cere(); if (!raf && live) raf = requestAnimationFrame(tick); };
  w.postMessage({ url: new URL(`${box.dataset.an}-${kind}.bin?v=1`, location.href).href });
}
/* mărimile: scena acoperă ecranul, ca object-fit:cover; pe lat panoul final e un ecran de telefon la mijloc */
function masoara(){
  const W = stage.clientWidth, H = stage.clientHeight, d = Math.min(devicePixelRatio || 1, 2, (kind === "lat" ? 2400 : 1200) / W), s = Math.max(W / F.W, H / F.H);
  const ph = Math.min(H * .8, W * .5, H - 128), pw = ph * 9 / 16; S = { W, H, d, s, pw, ph, ecran: (box.offsetHeight - H) / F.t.tot || H }; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); box.style.setProperty("--pw", pw.toFixed(1) + "px"); desen = asezat = "";
}
/* derularea → cadrul: întâi mersul, apoi intrarea, care pornește și se oprește lin */
const cadru = u => { const t = F.t, x = clamp((u - t.mers) / (t.intra - t.mers)); return u < t.mers ? (F.mers - 1) * clamp((u - t.de) / (t.mers - t.de)) : F.mers - 1 + F.intra * mix(x, net(x), .7); };
const intrat = a => clamp((a - F.mers + 1) / F.intra), raza = t => F.r[0] * (F.r[1] / F.r[0]) ** t, centru = t => { const k = net(Math.min(1, t / .8)); return [mix(F.a[0], F.b[0], k), mix(F.a[1], F.b[1], k)]; };
const latime = t => F.W * (1 - Math.exp(-((3.2 * raza(t) / F.W) ** 4))) ** .25;                                                      // cât de lat e reelul sub sticlă
/* unde cade pe ecran (px) centrul sticlei, când intrarea e la t */
const punct = t => { const [x, y] = centru(t), k = kind === "lat" ? mix(.3, .5, net(t)) : .5; return [(S.W - F.W * S.s) / 2 + x * S.s, (S.H - F.H * S.s) * k + y * S.s, x, y]; };
/* ține decodate doar cadrele venite din jurul momentului: mai multe în direcția în care se derulează */
function cere(){
  if (!cate || !w) return; const i = Math.round(at), cost = k => (k - i) * dir >= 0 ? Math.abs(k - i) : 1.9 * Math.abs(k - i), ia = (k, pas, cat) => { const l = []; for (; k >= 0 && k < N && l.length < cat; k += pas) if (ok[k]) l.push(k); return l; };
  const want = [...ia(i, dir, live ? 9 : 1), ...ia(i - dir, -dir, live ? 3 : 1)].sort((a, b) => cost(a) - cost(b)), p = alege();
  bmp.forEach((m, k) => { if (k !== p && !want.includes(k)){ m.close(); bmp.delete(k); } });
  for (const k of want){ if (sent.size > 2) break; if (bmp.has(k) || sent.has(k)) continue; sent.add(k); w.postMessage({ i: k }); }
}
/* cadrul decodat cel mai potrivit: la mers cel mai apropiat, la intrare cel de dinainte, care se mărește până ajunge din urmă */
function alege(){
  const intra = at > F.mers - 1, i = intra ? Math.floor(at + 1e-4) : Math.round(at), cost = k => intra && k > at ? 3 * (k - at) : Math.abs(k - at); if (bmp.has(i)) return i;
  return [...bmp.keys()].reduce((p, k) => p < 0 || cost(k) < cost(p) ? k : p, -1);
}
function deseneaza(t){
  const i = alege(); if (i < 0) return;
  const ti = intrat(i), id = i + "/" + (t > 0 ? t.toFixed(4) : 0); if (id === desen) return; desen = id;
  const m = bmp.get(i), { d, s } = S, [X, Y] = punct(t), [, , x, y] = punct(ti), k = s * Math.max(1, raza(t) / raza(ti));                          // între două cadre: același cadru, mărit din centrul sticlei, deci intrarea curge fără trepte
  ctx.imageSmoothingQuality = "high";
  if (i >= F.mers){ const l = latime(t) * s; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, canvas.width, canvas.height); if (ochi) ctx.drawImage(ochi, (X - IRIS[0] * l) * d, (Y - IRIS[1] * l * 16 / 9) * d, l * d, l * 16 / 9 * d); }
  ctx.drawImage(m, (X - x * k) * d, (Y - y * k) * d, F.W * k * d, F.H * k * d);
  canvas.classList.add("on");
}
/* reelul: exact peste ochiul din canvas; pe lat se strânge apoi într-un ecran de telefon, iar „20” și „26” apar pe margini */
function aseaza(z){
  const l1 = latime(1) * S.s, [X, Y] = punct(1), b = kind === "lat" ? S.pw : l1, l = kind === "lat" ? l1 * (S.pw / l1) ** net(z) : l1, q = kind === "lat" ? (l1 - l) / (l1 - S.pw) : 0;
  const x = mix(X - IRIS[0] * l1 + l1 / 2, S.W / 2, q), y = mix(Y - IRIS[1] * l1 * 16 / 9 + l1 * 8 / 9, S.H / 2, q), k = l / b, id = `${x.toFixed(1)} ${y.toFixed(1)} ${k.toFixed(4)} ${b}`; if (id === asezat) return; asezat = id;
  panou.style.width = b + "px"; panou.style.height = b * 16 / 9 + "px"; panou.style.transform = `translate(${(x - b / 2).toFixed(2)}px,${(y - b * 8 / 9).toFixed(2)}px) scale(${k.toFixed(5)})`; panou.style.borderRadius = kind === "lat" ? (26 / k).toFixed(1) + "px" : "0";
}
/* deasupra clipului stă poza primului cadru, până când browserul chiar afișează un cadru nou (Safari păstrează altfel pe ecran ultimul cadru văzut, chiar dacă l-ai dat la început) */
function reel(on){
  if (on === merge) return; merge = on; if (!on){ vid.pause(); if (vid.readyState) vid.currentTime = 0; return panou.classList.remove("ruleaza"); }
  const vazut = () => { if (merge) panou.classList.add("ruleaza"); }; pregateste(); vid.requestVideoFrameCallback ? vid.requestVideoFrameCallback(vazut) : vid.addEventListener("timeupdate", vazut, { once: true }); vid.play().catch(() => {});
}
const pregateste = () => { if (vid.src) return; vid.preload = "auto"; vid.src = M.upright.matches ? vid.dataset.m : vid.dataset.src; };
function tick(now){
  raf = 0; if (!live) return; const r = box.getBoundingClientRect(), T = F.t, v = -r.top / S.ecran, dt = Math.min(64, now - before || 16); before = now;
  const was = at; u += (v - u) * (1 - Math.exp(-dt / 85)); if (Math.abs(v - u) < .0004) u = v; at = cadru(u); if (at !== was) dir = at > was ? 1 : -1;
  const intra = clamp(r.top / (S.H * .88)), lat = S.W < S.H ? 7 : 15; stage.style.clipPath = intra ? `inset(0 ${(lat * intra).toFixed(2)}% round ${(32 * intra).toFixed(1)}px)` : "";                   // ca filmele de pe site: se deschide până umple ecranul
  const t = intrat(at), z = T.strans ? clamp((u - T.strans[0]) / (T.strans[1] - T.strans[0])) : 0, ajuns = t >= 1;
  if (t > .5 || (t > 0 && cate === N)) pregateste(); cere();                                                                                                                 // pe internet slab, întâi cadrele și abia apoi clipul
  if (ajuns !== inauntru){ inauntru = ajuns; box.classList.toggle("ajuns", ajuns); }
  if (ajuns) aseaza(z); else deseneaza(t);
  const joaca = ajuns && (T.strans ? z > (merge ? .3 : .55) : true), g = ajuns && (T.strans ? z > .8 : u > T.intra + .06); reel(joaca);
  const peste = document.documentElement.style.overflow === "hidden"; if (peste !== acoperit){ acoperit = peste; if (merge) peste ? vid.pause() : vid.play().catch(() => {}); }                     // cât timp un clip e deschis pe tot ecranul, cel din pagină stă
  if (g !== gata){ gata = g; box.classList.toggle("gata", g); }
  if (kind === "lat"){ lum.style.opacity = (.5 * net(z)).toFixed(3); if (merge && now - ultim > 110 && vid.readyState > 1){ ultim = now; lctx.drawImage(vid, 0, 0, 18, 32); } }          // lumina reelului, pe peretele din spate
  raf = requestAnimationFrame(tick);
}
const aproape = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting && !w) start(); }, { rootMargin: "250% 0px" }); aproape.observe(box);
const vede = new IntersectionObserver(es => { live = es[es.length - 1].isIntersecting; if (live && !raf){ before = 0; if (!canvas.classList.contains("on")){ masoara(); u = -box.getBoundingClientRect().top / S.ecran; at = cadru(u); } raf = requestAnimationFrame(tick); } else if (!live){ reel(false); cere(); } }, { rootMargin: "20% 0px" }); vede.observe(box);
wide.addEventListener("change", () => { const era = !!w; stop(); fel(); if (era) start(); });
let lung = innerWidth; addEventListener("resize", () => { if (innerWidth !== lung || kind === "lat"){ lung = innerWidth; masoara(); } });               // pe telefon bara browserului schimbă doar înălțimea, iar scena are deja înălțimea mare
panou.addEventListener("click", () => box.querySelector("[data-open]").click());
fel(); if (window.ScrollTrigger) ScrollTrigger.refresh();
})();
