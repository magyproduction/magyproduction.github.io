/* Magy Production — scena 3D care se derulează odată cu pagina: cadre randate în Blender, desenate pe un canvas în ritmul scroll-ului.
   Cadrele vin într-un singur fișier: [câte sunt] [(numărul cadrului, lungimea) × câte sunt] [cadrele AVIF, unul după altul]. Le decodează un worker, ca pagina să nu se oprească.
   Fără mișcare (cerută de om, economie de date, browser vechi) rămâne imaginea finală. */
(() => {
const M = window.Magy, box = document.querySelector("[data-scena]"); if (!M || !box) return;
if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData) || !window.Worker || !window.createImageBitmap || !M.gpu()) return;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wide = matchMedia("(min-aspect-ratio:13/10)");

const LUCRU = `let b, h, got = 0, rest = [];
const e = i => h && h[i] && h[i][1] <= got;
const da = async i => { try { const m = await createImageBitmap(new Blob([b.subarray(...h[i])], { type: "image/avif" })); postMessage({ i, m }, [m]); } catch { postMessage({ rau: 1 }); } };
onmessage = async ({ data: d }) => { if (d.i >= 0) return e(d.i) ? da(d.i) : rest.push(d.i);
  try { const f = await fetch(d.url); if (!f.ok) throw 0; const r = f.body.getReader(); let c = new Uint8Array(0);
    for (;;){ const { done, value: v } = await r.read(); if (done) break;
      if (b){ b.set(v, got); got += v.length; }
      else { const x = new Uint8Array(c.length + v.length); x.set(c); x.set(v, c.length); c = x; const w = new DataView(c.buffer), n = c.length > 3 ? w.getUint32(0, true) : 0, s = 4 + 8 * n; if (!n || c.length < s) continue;
        let o = s; h = []; const t = []; for (let i = 0; i < n; i++){ const l = w.getUint32(8 + 8 * i, true); t.push(w.getUint32(4 + 8 * i, true)); h.push([o, o + l]); o += l; } b = new Uint8Array(o); b.set(c); got = c.length; postMessage({ t }); }
      rest = rest.filter(i => !e(i) || (da(i), false)); }
  } catch { postMessage({ rau: 1 }); } };`;

/* scroll → momentul din film: șurubul intră, bontul coboară, coroana se așază, apoi lumina se ridică */
const PAS = [0, .05, .43, .61, .78, 1], FILM = [1, 8, 73, 103, 121, 180];
const moment = p => { let k = 0; while (k < PAS.length - 2 && p > PAS[k + 1]) k++; return FILM[k] + (FILM[k + 1] - FILM[k]) * clamp((p - PAS[k]) / (PAS[k + 1] - PAS[k])); };
/* etichetele: pe ce cadre stau aprinse și unde e marginea piesei pe fiecare al zecelea cadru (calculat în Blender) */
const ETICHETE = {
  implant: { de: 5, la: 56, lat: [[.754,.31],[.753,.303],[.751,.298],[.747,.288],[.741,.354],[.734,.484],[.728,.589],[.721,.632],[.717,.598],[.713,.551],[.711,.526],[.709,.515],[.708,.511],[.708,.508],[.708,.507],[.709,.505],[.709,.504],[.709,.504],[.709,.504]], inalt: [[.639,.398],[.638,.395],[.635,.392],[.628,.387],[.617,.422],[.607,.489],[.595,.545],[.585,.567],[.578,.549],[.572,.525],[.567,.512],[.564,.506],[.563,.504],[.563,.502],[.564,.502],[.564,.501],[.565,.5],[.565,.5],[.565,.5]] },
  bont: { de: 88, la: 103, lat: [[.754,-1.037],[.753,-1.029],[.75,-1.014],[.746,-1.006],[.741,-1.003],[.735,-.99],[.73,-.959],[.724,-.91],[.717,-.523],[.711,.316],[.708,.369],[.706,.364],[.705,.362],[.705,.359],[.705,.357],[.706,.354],[.706,.352],[.706,.351],[.706,.351]], inalt: [[.64,-.309],[.638,-.304],[.633,-.296],[.626,-.292],[.618,-.291],[.608,-.284],[.599,-.268],[.589,-.242],[.578,-.039],[.567,.402],[.563,.429],[.559,.427],[.558,.426],[.558,.424],[.559,.423],[.559,.421],[.56,.42],[.56,.42],[.56,.42]] },
  coroana: { de: 117, la: 181, lat: [[.888,-1.806],[.884,-1.78],[.875,-1.724],[.864,-1.674],[.851,-1.631],[.837,-1.574],[.822,-1.495],[.807,-1.395],[.794,-1.279],[.782,-1.146],[.764,-.595],[.758,.208],[.759,.27],[.759,.267],[.759,.263],[.76,.26],[.76,.258],[.759,.256],[.759,.256]], inalt: [[.862,-.712],[.856,-.698],[.841,-.669],[.822,-.643],[.8,-.621],[.776,-.591],[.752,-.549],[.728,-.496],[.706,-.436],[.686,-.366],[.656,-.077],[.646,.345],[.647,.377],[.648,.376],[.648,.374],[.649,.372],[.649,.371],[.648,.37],[.648,.37]] },
  final: { de: 130, la: 181, linie: .155, lat: [[.749,.457],[.749,.45],[.747,.441],[.741,.423],[.736,.478],[.729,.594],[.724,.688],[.718,.721],[.714,.679],[.711,.626],[.708,.597],[.707,.582],[.706,.576],[.706,.574],[.706,.573],[.707,.572],[.707,.572],[.707,.572],[.707,.572]] } };

const canvas = document.createElement("canvas"), pic = box.querySelector(".d3-pic"), ctx = canvas.getContext("2d", { alpha: false }), tags = [...box.querySelectorAll(".d3-tag")]; canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", pic.querySelector("img").alt); pic.append(canvas); box.classList.add("viu");
let kind, w = null, T = null, bmp = new Map(), sent = new Set(), at = 1, dir = 1, near = false, live = false, drawn = "", raf = 0, before = 0;
const stop = () => { if (w) w.terminate(); w = null; T = null; bmp.forEach(m => m.close()); bmp.clear(); sent.clear(); drawn = ""; canvas.classList.remove("on"); };
const fail = () => { stop(); cancelAnimationFrame(raf); near = live = false; ochi.disconnect(); box.classList.remove("viu"); if (window.ScrollTrigger) ScrollTrigger.refresh(); };      // rămâne imaginea finală
function start(){
  kind = wide.matches ? "lat" : "inalt"; w = new Worker(URL.createObjectURL(new Blob([LUCRU], { type: "text/javascript" })));
  w.onerror = fail; w.onmessage = ({ data: d }) => { if (d.rau) return fail(); if (d.t){ T = d.t; return cere(); } sent.delete(d.i); bmp.set(d.i, d.m); drawn = ""; cere(); if (!raf && live) raf = requestAnimationFrame(tick); };
  w.postMessage({ url: new URL(`${box.dataset.scena}-${kind}.bin?v=1`, location.href).href });
}
const loc = t => { let i = 0; while (i < T.length - 2 && T[i + 1] <= t) i++; return i + clamp((t - T[i]) / (T[i + 1] - T[i])); };
/* ține decodate doar cadrele din jurul momentului: mai multe în direcția în care se derulează */
function cere(){
  if (!T || !w) return; const i = Math.round(loc(at)), far = live ? (kind === "lat" ? 8 : 7) : 1, want = [i];
  for (let k = 1; k <= far; k++){ want.push(i + k * dir); if (k < 4) want.push(i - k * dir); }
  bmp.forEach((m, k) => { if ((k - i) * dir > far + 1 || (i - k) * dir > 4){ m.close(); bmp.delete(k); } });
  for (const k of want){ if (sent.size > 2) break; if (k < 0 || k >= T.length || bmp.has(k) || sent.has(k)) continue; sent.add(k); w.postMessage({ i: k }); }
}
function deseneaza(){
  if (!T || !bmp.size) return; const x = loc(at); let a = Math.floor(x), f = x - a;
  if (!bmp.has(a)){ a = [...bmp.keys()].reduce((p, k) => Math.abs(k - x) < Math.abs(p - x) ? k : p); f = 0; }                                // încă se decodează: cel mai apropiat
  const b = f > .03 && bmp.get(a + 1), id = a + (b ? "/" + f.toFixed(2) : ""); if (id === drawn) return; drawn = id;
  const m = bmp.get(a); if (canvas.width !== m.width){ canvas.width = m.width; canvas.height = m.height; }
  ctx.globalAlpha = 1; ctx.drawImage(m, 0, 0); if (b){ ctx.globalAlpha = f; ctx.drawImage(b, 0, 0); } canvas.classList.add("on");             // între două cadre: amestecul lor, ca mișcarea să nu sacadeze
}
function eticheta(sta){
  const W = pic.clientWidth, H = pic.clientHeight, left = pic.getBoundingClientRect().left - box.getBoundingClientRect().left, iw = canvas.width, ih = canvas.height, s = Math.max(W / iw, H / ih), ox = (W - iw * s) * (kind === "lat" ? .7 : .5) + left, oy = kind === "lat" ? (H - ih * s) / 2 : 0, on = canvas.classList.contains("on");
  tags.forEach(el => { const e = ETICHETE[el.dataset.piesa], l = e && e[kind]; const da = !!l && on && at >= e.de && at <= e.la; el.classList.toggle("on", da); if (!da) return;
    const k = clamp((at - 1) / 10, 0, l.length - 1.001), i = Math.floor(k), f = k - i, x = l[i][0] + (l[i + 1][0] - l[i][0]) * f, y = l[i][1] + (l[i + 1][1] - l[i][1]) * f;
    const px = ox + x * iw * s, py = oy + y * ih * s, r = sta ? Math.round : v => +v.toFixed(1);                                               // pe loc: pixeli întregi, textul rămâne clar
    el.style.transform = `translate(${r(px)}px,${r(py)}px)`; if (e.linie) el.style.setProperty("--l", Math.round(Math.min(e.linie * iw * s, box.clientWidth - px - 100)) + "px"); });
}
function tick(now){
  raf = 0; if (!live) return; const r = box.getBoundingClientRect(), t = moment(clamp(-r.top / (r.height - innerHeight))), dt = Math.min(64, now - before || 16); before = now;
  const was = at; at += (t - at) * (1 - Math.exp(-dt / 85)); if (Math.abs(t - at) < .02) at = t; if (at !== was) dir = at > was ? 1 : -1;
  document.documentElement.classList.toggle("in3d", r.top < innerHeight * .4 && r.bottom > innerHeight * .6); cere(); deseneaza(); eticheta(at === t); raf = requestAnimationFrame(tick);
}
const ochi = new IntersectionObserver(es => { near = es[es.length - 1].isIntersecting; if (near && !w) start(); }, { rootMargin: "160% 0px" }); ochi.observe(box);
new IntersectionObserver(es => { if (!box.classList.contains("viu")) return; live = es[es.length - 1].isIntersecting; if (live && !raf){ before = 0; if (!drawn){ const r = box.getBoundingClientRect(); at = moment(clamp(-r.top / (r.height - innerHeight))); } raf = requestAnimationFrame(tick); } else if (!live){ document.documentElement.classList.remove("in3d"); cere(); } }, { rootMargin: "20% 0px" }).observe(box);
wide.addEventListener("change", () => { if (w){ stop(); start(); } });
if (window.ScrollTrigger) ScrollTrigger.refresh();
})();
