/* Magy Production — de la brut la postat: același cadru trece prin toți pașii montajului, în ritmul scroll-ului.
   Filmul scenei ține totul într-un singur fișier, mereu sincron: sus cele trei stări ale cadrului (brut | după culoare | publicat), jos peretele cu toate filmările.
   Timeline-ul e cel real: duratele, tăieturile, subtitrările și sunetul clipului Autoklass S 580.
   Fără mișcare (cerută de om, economie de date, fără placă video) rămân pașii cu imagini. */
(() => {
const M = window.Magy, box = document.querySelector("[data-brut]"); if (!M || !box) return;
if (matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData) || !M.gpu()) return;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, f) => a + (b - a) * f, seg = (p, a, b) => clamp((p - a) / (b - a));
const lin = x => x * x * (3 - 2 * x), ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2, out = x => 1 - Math.pow(1 - x, 3);

/* ---------- montajul real ---------- */
const FILMARI = 37, MIN = 134, COL = 20, LUNG = 61.53, BUCLA = 7.1, EROU = 1;                    // MIN = câte miniaturi are fiecare stare în benzi.webp
/* [locul în perete, cât ține filmarea, intrarea, ieșirea, prima miniatură], în secunde */
const PL = [[5,26.93,20.65,24.82,0],[6,11.71,3.44,10.54,27],[10,9.71,2.37,8.34,39],[11,8.91,2.07,7.61,49],[12,8.11,2.1,5.64,58],[16,13.31,5.87,12.31,67],[17,6.01,.83,5,81],[18,7.21,1.17,4.67,88],[34,4.2,1.53,4.2,96],[24,2.3,0,2.3,101],[25,4.1,.03,3.54,104],[29,16.52,2.44,11.28,109],[36,7.11,1.97,5.47,126]];
const TEXT = [0,1.62,3,4.22,5.93,8.29,10.47,11.27,12.78,14.1,15.7,17.26,18.31,20.29,22.73,24.91,26.05,27.69,29.48,30.46,31.78,33.6,35.42,36.92,37.99,38.75,40.33,41.79,43.37,45.01,46.31,47.79,49.2,49.95,51.15,52.99,54.5,55.95,56.55,58.09,59.85,61.53];
const VOCE = "012107664777966498767555472624100176588775676577477789566744286555646753667656565945482450371677756787357374288654568566657447689535776741271796648477954775646653038447642937803983411858574377710688765468658441076778466287762445745657610666556647358686634694563029682997675857598711166776686865586875566977577444465574655600856998758635757363594763697576387875264734785346392746658376644525332168847668867368730469686747656755688782643079454767792677678454575847010466166867656566485554441000", MUZICA = "336697338852687439622874578426965596328834784368643963298447853786449633974487536873487438758897668844975687357842687339632873478458862396438743784568644963586448855788459654875388458873496448766886378734863478758764788648756875689768896496459743885378756964497668845786558643975387557863496239736887567735965697448742686469633864487536653564322123223433443234423473365254321344123423353353223432232122442443225375348444675358544866697857872596559733874578535964487552665453322232965587638986";
const ales = new Map(PL.map((c, i) => [c[0], i])), start = []; PL.reduce((s, c) => (start.push(s), s + c[3] - c[2]), 0);
const rest = [...Array(FILMARI).keys()].filter(i => !ales.has(i)), soarta = i => (Math.sin(i * 91.7) * 43758.5453 % 1 + 1) % 1;        // același „întâmplător” la fiecare desenare

/* ---------- pagina ---------- */
const EN = document.documentElement.lang === "en";
const stage = box.querySelector(".brut-stage"), txt = box.querySelector(".brut-txt"), h2 = box.querySelector("h2"), pasi = [...box.querySelectorAll(".brut-pasi li")], ol = box.querySelector(".brut-pasi");
const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), bar = document.createElement("nav"), timp = document.createElement("span"), play = document.createElement("button");
canvas.setAttribute("aria-hidden", "true"); bar.className = "brut-bar"; bar.setAttribute("aria-label", EN ? "Steps" : "Pașii"); timp.className = "brut-timp"; timp.setAttribute("aria-hidden", "true");
play.type = "button"; play.className = "brut-play"; play.setAttribute("aria-label", EN ? "Watch the Autoklass S 580 clip" : "Vezi clipul Autoklass S 580");
stage.prepend(canvas); stage.append(timp, play); ol.before(bar); box.classList.add("viu");
play.onclick = () => box.querySelector("[data-feed]").click();

/* pragurile: când se schimbă textul, unde te duce un pas dacă îl apeși */
const PRAG = [0, .165, .475, .645, .815], LOC = [.06, .43, .625, .785, .97];
const sari = i => scrollTo({ top: scrollY + box.getBoundingClientRect().top + (box.offsetHeight - innerHeight) * LOC[i], behavior: "smooth" });
const nume = pasi.map((li, i) => { const t = li.querySelector("b"), b = document.createElement("button"); b.type = "button"; b.innerHTML = t.innerHTML; b.onclick = () => sari(i); t.replaceChildren(b); return t; });
const fill = pasi.map((li, i) => { const b = document.createElement("button"), f = document.createElement("i"); b.type = "button"; b.setAttribute("aria-label", nume[i].textContent); b.append(f); b.onclick = () => sari(i); bar.append(b); return f; });
let pas = -1;
const arata = n => { if (n === pas) return; pas = n; box.dataset.pas = n + 1; pasi.forEach((li, i) => { li.classList.toggle("on", i === n); i === n ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); }); aseaza(); };
const aseaza = () => { let y = 0, z = 0; pasi.forEach((li, i) => { const h = li.querySelector(".zi").offsetHeight; li.style.setProperty("--y", y + "px"); y += nume[i].offsetHeight + (i === pas ? h : 0); z = Math.max(z, h); }); ol.style.setProperty("--h", nume.reduce((s, b) => s + b.offsetHeight, z) + "px"); };

/* ---------- unde stă fiecare lucru pe ecran ---------- */
let W = 0, H = 0, inalt = false, G = null; const meniu = document.querySelector(".topbar");
function masoara(){
  W = stage.clientWidth; H = stage.clientHeight; inalt = W < H; const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(7e6 / (W * H))); canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
  const s = stage.getBoundingClientRect(), L = h2.getBoundingClientRect().left - s.left, R = W - L, cap = Math.max(52, meniu ? meniu.offsetHeight : 0) + 4;
  const sus = inalt ? h2.getBoundingClientRect().bottom - s.top + clamp(H * .022, 10, 26) : clamp(H * .1, cap, 104), jos = inalt ? bar.getBoundingClientRect().top - s.top - clamp(H * .018, 8, 24) : H - clamp(H * .045, 16, 46);
  const bh = clamp(H * (inalt ? .05 : .074), 30, 70), au = clamp(H * (inalt ? .02 : .03), 10, 30), g = inalt ? 5 : 8, yM = jos - au, yV = yM - 3 - au, y1 = yV - g - bh, yT = y1 - g - 6;
  const x0 = inalt ? L : txt.getBoundingClientRect().right - s.left + clamp(W * .035, 24, 70), mijloc = inalt ? W / 2 : (x0 + R) / 2;
  const cadru = (y, h) => { const w = Math.min(h * 9 / 16, R - x0); h = w * 16 / 9; return { x: mijloc - w / 2, y, w, h, r: clamp(w * .065, 12, 26) }; };
  const mic = cadru(sus, yT - clamp(H * .03, 12, 30) - sus), mare = inalt ? cadru(sus, jos - sus) : cadru(clamp(H * .09, cap, 84), H - 2 * clamp(H * .09, cap, 84)); mare.r = clamp(mare.w * .1, 18, 40); if (inalt) mare.y += (jos - sus - mare.h) / 2;
  /* peretele: coloanele se aleg așa încât filmările să iasă cât mai mari */
  const zy = inalt ? sus : clamp(H * .1, cap, 104), zh = (inalt ? jos : H - clamp(H * .07, 30, 70)) - zy, gol = inalt ? 5 : 8; let best = { w: 0 };
  for (let c = 4; c <= 13; c++){ const r = Math.ceil(FILMARI / c), w = Math.min((R - x0 - (c - 1) * gol) / c, (zh - (r - 1) * gol) / r * 9 / 16); if (w > best.w) best = { w, c, r }; }
  const tw = best.w, th = tw * 16 / 9, gx = mijloc - (best.c * tw + (best.c - 1) * gol) / 2, gy = zy + (zh - best.r * th - (best.r - 1) * gol) / 2;
  const zid = [...Array(FILMARI).keys()].map(i => ({ x: gx + i % best.c * (tw + gol), y: gy + Math.floor(i / best.c) * (th + gol), w: tw, h: th, r: clamp(tw * .09, 4, 9) }));
  G = { L, R, bh, au, yM, yV, y1, yT, jos, mic, mare, zid }; timp.style.transform = `translate(${R}px,${yT - 10}px) translate(-100%,-100%)`;
  aseaza(); if (inalt) txt.style.removeProperty("top"); else { const h = txt.offsetHeight; txt.style.top = Math.max(cap, Math.min((H - h) / 2, yT - 22 - h)) + "px"; }                  // textul stă la mijloc, dar niciodată peste timeline
  Object.assign(play.style, { left: mare.x + "px", top: mare.y + "px", width: mare.w + "px", height: mare.h + "px", borderRadius: mare.r + "px" });
}

/* ---------- filmul și miniaturile ---------- */
const buf = document.createElement("canvas"), bx = buf.getContext("2d", { alpha: false }), benzi = new Image(), poza = new Image(); let v = null, gata = 0, ultim = 0;
function porneste(){
  if (v) return; poza.src = "/assets/brut/cadru.webp"; benzi.src = "/assets/brut/benzi.webp"; v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.src = `/videos/${Math.min(screen.width, screen.height) < 700 ? "m/" : ""}brut.mp4`; v.onerror = renunta;
}
const renunta = () => { cancelAnimationFrame(raf); raf = 0; live = false; vede.disconnect(); if (v) v.pause(); canvas.remove(); bar.remove(); timp.remove(); play.remove(); box.classList.remove("viu"); document.documentElement.classList.remove("inbrut"); };
/* până vine filmul (sau dacă telefonul nu-l lasă să pornească) scena merge cu prima imagine */
const cadruNou = now => { const film = v.readyState > 1 && v.currentTime > 0, x = film ? v : !gata && poza.complete && poza.naturalWidth ? poza : 0; if (!x || film && v.currentTime === ultim) return; const w = film ? v.videoWidth : poza.naturalWidth;
  if (buf.width !== w){ buf.width = w; buf.height = film ? v.videoHeight : poza.naturalHeight; } bx.drawImage(x, 0, 0); if (film) ultim = v.currentTime; gata = gata || now; };

/* ---------- desenul: totul depinde doar de p (cât s-a derulat) și de secunda din film ---------- */
const cale = (x, y, w, h, r) => { ctx.beginPath(); r = Math.min(r, w / 2, h / 2); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
const stare = (n, d) => ctx.drawImage(buf, n * buf.width / 3 + .5, .5, buf.width / 3 - 1, buf.height / 2 - 1, d.x, d.y, d.w, d.h);
const piesa = (i, d) => { const w = buf.width / 12, h = buf.height / 8; ctx.drawImage(buf, i % 12 * w + .5, buf.height / 2 + Math.floor(i / 12) * h + .5, w - 1, h - 1, d.x, d.y, d.w, d.h); };
const intre = (a, b, f) => ({ x: mix(a.x, b.x, f), y: mix(a.y, b.y, f), w: mix(a.w, b.w, f), h: mix(a.h, b.h, f), r: mix(a.r, b.r, f) });
function blocuri(tq){                                                                          // cât din capete mai e netăiat: 0 = toată filmarea, 1 = doar ce rămâne
  const gol = inalt ? 2 : 3, tot = PL.reduce((s, c) => s + mix(c[1], c[3] - c[2], tq), 0), k = (G.R - G.L - gol * (PL.length - 1)) / tot; let x = G.L;
  return { k, tot, b: PL.map(c => { const cap = c[2] * (1 - tq) * k, w = (c[3] - c[2]) * k, coada = (c[1] - c[3]) * (1 - tq) * k, r = { x, w: cap + w + coada, u: x + cap, uw: w, t: c[2] - cap / k }; x += r.w + gol; return r; }) };
}
function deseneaza(p, intra){
  ctx.clearRect(0, 0, W, H); if (!gata || !G) return; const t = ultim;
  const tq = ease(seg(p, .335, .43)), cul = lin(seg(p, .495, .615)), sun = lin(seg(p, .665, .78)), fin = ease(seg(p, .825, .92)), T = blocuri(tq), jy = fin * G.bh * 1.6;
  const zbor = i => ease(seg(p, .235 + .0045 * i, .33 + .0045 * i));

  /* 1. peretele: tot ce s-a filmat */
  for (const i of rest){ const q = lin(seg(p, .165 + .05 * soarta(i), .215 + .05 * soarta(i))), a = (1 - q) * out(seg(intra, .5 * soarta(i + 9), .5 * soarta(i + 9) + .5)); if (a <= 0) continue; const z = G.zid[i], s = 1 - .12 * q - .06 * (1 - a) * (q ? 0 : 1);
    ctx.save(); ctx.globalAlpha = a; cale(z.x + z.w * (1 - s) / 2, z.y + z.h * (1 - s) / 2 + 26 * q, z.w * s, z.h * s, z.r); ctx.clip(); piesa(i, { x: z.x, y: z.y + 26 * q, w: z.w, h: z.h }); ctx.restore(); }

  /* 2. timeline-ul */
  const ap = i => i === EROU ? seg(zbor(EROU), .55, .95) : seg(zbor(i), .72, 1);
  if (p > .24 && fin < 1){
    const tw = G.bh * 9 / 16, X = mix(G.L, G.R, cul), mic = (n, x) => ctx.drawImage(benzi, n % COL * 72 + .5, Math.floor(n / COL) * 128 + .5, 71, 127, x, G.y1 + jy, tw, G.bh);
    T.b.forEach((b, i) => { const a = ap(i) * (1 - fin); if (a <= 0) return; const c = PL[i], n = Math.ceil(c[1]);
      ctx.save(); ctx.globalAlpha = a; cale(b.x, G.y1 + jy, b.w, G.bh, inalt ? 4 : 7); ctx.clip();
      for (const col of [0, 1]){ if (col && X <= b.x) break; if (col){ ctx.beginPath(); ctx.rect(b.x, G.y1 + jy, X - b.x, G.bh); ctx.clip(); }
        for (let x = b.x, j = 0; x < b.x + b.w; x += tw, j++) mic(c[4] + clamp(Math.floor(b.t + (j * tw + Math.min(tw, b.x + b.w - x) / 2) / T.k), 0, n - 1) + col * MIN, x); }
      ctx.restore();
      if (tq < 1){ ctx.save(); ctx.globalAlpha = a * .74; ctx.fillStyle = "#000"; ctx.fillRect(b.x, G.y1 + jy, b.u - b.x, G.bh); ctx.fillRect(b.u + b.uw, G.y1 + jy, b.x + b.w - b.u - b.uw, G.bh); ctx.restore(); } });
    const la = s => { let i = PL.length - 1; while (i && start[i] > s + .001) i--; return T.b[i].u + (s - start[i]) * T.k; };                    // secunda din clip → locul de pe timeline
    const e = T.b[EROU], ch = e.u + t / BUCLA * e.uw, ea = ap(EROU) * (1 - fin);
    if (ea > 0){ ctx.save(); ctx.globalAlpha = ea; ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; cale(e.u + 1, G.y1 + jy + 1, e.uw - 2, G.bh - 2, inalt ? 3 : 6); ctx.stroke(); ctx.restore(); }

    /* 4. subtitrările și sunetul, de la stânga la dreapta */
    if (sun > 0 && fin < 1){ const S = mix(G.L, G.R, sun), acum = start[EROU] + t; ctx.save(); ctx.globalAlpha = 1 - fin; ctx.beginPath(); ctx.rect(G.L, G.yT - 4 + jy, S - G.L, H); ctx.clip();
      for (let i = 0; i < TEXT.length - 1; i++){ const a = la(TEXT[i]), b = la(TEXT[i + 1]) - 2; ctx.fillStyle = acum >= TEXT[i] && acum < TEXT[i + 1] ? "#fff" : "rgba(255,255,255,.42)"; cale(a, G.yT + jy, Math.max(1.5, b - a), 6, 2); ctx.fill(); }
      const px = T.k / 8, din = Math.max(1, Math.ceil(2.5 / px));
      for (const [u, y, c] of [[VOCE, G.yV, "rgba(255,255,255,.78)"], [MUZICA, G.yM, "rgba(255,255,255,.34)"]]){ ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < u.length; i += din){ let m = 0; for (let j = i; j < Math.min(u.length, i + din); j++) m = Math.max(m, +u[j]); const h = Math.max(1.5, m / 9 * G.au * (y === G.yM ? .62 : 1)); ctx.rect(la(Math.min(LUNG, i / 8)), y + jy + (G.au - h) / 2, Math.max(1, px * din - 1.1), h); } ctx.fill(); }
      ctx.restore(); }
    if (cul > 0 && cul < 1){ ctx.fillStyle = "#fff"; ctx.fillRect(X - 1, G.y1 - 6, 2, G.bh + 12); }
    if (ea > 0){ const jo = mix(G.y1 + G.bh + 5, G.jos + 3, seg(sun, 0, .3)), su = mix(G.y1 - 9, G.yT - 9, seg(sun, 0, .3)); ctx.save(); ctx.globalAlpha = ea; ctx.translate(ch, jy); ctx.fillStyle = "#ff453a"; ctx.fillRect(-1, su, 2, jo - su); ctx.beginPath(); ctx.moveTo(-6, su - 3); ctx.lineTo(6, su - 3); ctx.lineTo(6, su + 3); ctx.lineTo(0, su + 8); ctx.lineTo(-6, su + 3); ctx.fill(); ctx.restore(); }
  }

  /* cele alese zboară din perete la locul lor de pe timeline */
  PL.forEach((c, i) => { if (i === EROU) return; const q = zbor(i), a = (1 - seg(q, .8, 1)) * out(seg(intra, .5 * soarta(c[0] + 9), .5 * soarta(c[0] + 9) + .5)); if (a <= 0) return; const b = T.b[i], tw = G.bh * 9 / 16, z = intre(G.zid[c[0]], { x: b.x, y: G.y1, w: tw, h: G.bh, r: 6 }, q); z.y -= Math.sin(q * Math.PI) * H * .05;
    ctx.save(); ctx.globalAlpha = a; cale(z.x, z.y, z.w, z.h, z.r); ctx.clip(); piesa(c[0], z); ctx.restore(); });

  /* 3. cadrul: crește din perete, primește culoare, apoi text, apoi iese din timeline */
  const z = intre(intre(G.zid[PL[EROU][0]], G.mic, zbor(EROU)), G.mare, fin), a = out(seg(intra, .2, .7)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; cale(z.x, z.y, z.w, z.h, z.r); ctx.clip();
  if (cul < 1) stare(0, z); const X = z.x + z.w * cul, c = lin(seg(sun, .04, .16));
  if (cul > 0){ ctx.save(); ctx.beginPath(); ctx.rect(z.x, z.y, X - z.x, z.h); ctx.clip(); if (c < 1) stare(1, z); if (c > 0){ ctx.globalAlpha = a * c; stare(2, z); } ctx.restore(); }
  if (cul > 0 && cul < 1){ ctx.fillStyle = "#fff"; ctx.fillRect(X - 1, z.y, 2, z.h); }
  if (fin > 0){                                                                                 // ca într-o aplicație: butoanele din dreapta și cât a mers din clip
    const u = z.w / 100; ctx.globalAlpha = fin; const gr = ctx.createLinearGradient(0, z.y + z.h * .7, 0, z.y + z.h); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = gr; ctx.fillRect(z.x, z.y + z.h * .7, z.w, z.h * .3);
    const x1 = z.x + 7 * u, w1 = z.w - 14 * u, y1 = z.y + z.h - 8 * u, f = (start[EROU] + t) / LUNG; ctx.fillStyle = "rgba(255,255,255,.34)"; cale(x1, y1, w1, Math.max(2, .8 * u), 2); ctx.fill(); ctx.fillStyle = "#fff"; cale(x1, y1, w1 * f, Math.max(2, .8 * u), 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = .62; ctx.lineCap = ctx.lineJoin = "round"; ICO.forEach((d, i) => { ctx.save(); ctx.translate(z.x + z.w - 14.5 * u, z.y + z.h - (54 - i * 14) * u); ctx.scale(u, u); ctx.lineWidth = .75; ctx.stroke(d); ctx.restore(); }); }
  ctx.restore();
  if (fin > 0){ ctx.save(); ctx.globalAlpha = fin; ctx.strokeStyle = "rgba(255,255,255,.24)"; ctx.lineWidth = 1; cale(z.x + .5, z.y + .5, z.w - 1, z.h - 1, z.r); ctx.stroke(); ctx.restore(); }
}
const ICO = ["M4 7.6C1.6 5.7 0 4.3 0 2.4 0 1 1 0 2.2 0 3 0 3.6.4 4 1.1 4.4.4 5 0 5.8 0 7 0 8 1 8 2.4 8 4.3 6.4 5.7 4 7.6z", "M4 .2C1.8.2 0 1.8 0 3.8 0 4.9.5 5.8 1.3 6.5L1 8l1.6-.8c.4.1.9.2 1.4.2 2.2 0 4-1.6 4-3.6S6.200.2 4 .2z", "M7.800.3L.3 3l3.200 1.500M7.800.3L5 7.700 3.500 4.500M7.800.3L3.500 4.500"].map(d => new Path2D(d));

/* ---------- ceasul ---------- */
const min = s => Math.floor(Math.round(s) / 60) + ":" + String(Math.round(s) % 60).padStart(2, "0");
let raf = 0, at = 0, inainte = 0, live = false, oprit = false;
const unde = r => clamp(-r.top / (r.height - innerHeight)), intrare = r => clamp((innerHeight * .92 - r.top) / (innerHeight * .8));
function tick(now){
  raf = 0; if (!live) return; const sus = !!document.querySelector(".feed.open"); if (sus !== oprit){ oprit = sus; sus ? v.pause() : v.play().catch(() => {}); } if (sus) return raf = requestAnimationFrame(tick);       // clipul e deschis pe tot ecranul: scena se oprește
  const r = box.getBoundingClientRect(), t = unde(r), dt = Math.min(64, now - inainte || 16); inainte = now;
  at += (t - at) * (1 - Math.exp(-dt / 85)); if (Math.abs(t - at) < .0002) at = t;
  let n = 0; while (n < 4 && at >= PRAG[n + 1]) n++; arata(n); fill.forEach((f, i) => { f.style.transform = `scaleX(${seg(at, PRAG[i], PRAG[i + 1] || 1).toFixed(3)})`; });
  const tq = ease(seg(at, .335, .43)), da = at > .3 && at < .84; timp.classList.toggle("on", da); if (da){ const s = min(PL.reduce((a, c) => a + mix(c[1], c[3] - c[2], tq), 0)); if (timp.textContent !== s) timp.textContent = s; }
  play.classList.toggle("on", at > .9); document.documentElement.classList.toggle("inbrut", r.top < innerHeight * .4 && r.bottom > innerHeight * .6);
  cadruNou(now); deseneaza(at, Math.min(intrare(r), (now - gata) / 700)); raf = requestAnimationFrame(tick);
}
const vede = new IntersectionObserver(es => { live = es[es.length - 1].isIntersecting; if (live){ porneste(); v.play().catch(() => {}); if (!raf){ inainte = 0; at = unde(box.getBoundingClientRect()); raf = requestAnimationFrame(tick); } } else { if (v) v.pause(); document.documentElement.classList.remove("inbrut"); } }, { rootMargin: "-1px 0px" }); vede.observe(stage);                // se încarcă la primul scroll, nu odată cu pagina
new ResizeObserver(() => { if (canvas.isConnected) masoara(); }).observe(stage); masoara(); arata(0); document.fonts && document.fonts.ready.then(() => canvas.isConnected && masoara());
})();
