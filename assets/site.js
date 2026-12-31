/* ============================================================
   Magy Production — script comun (toate paginile)
   Editezi aici: CONFIG (contact), VIDEOS (portofoliu), TESTIMONIALS.
   ============================================================ */

(() => {
const CONFIG = {
  email: "contact@magyproduction.ro",
  instagram: "bagel.magy",
  // număr WhatsApp în format internațional, doar cifre (ex. "40712345678").
  // Gol = butonul WhatsApp nu apare, formularul trimite pe email.
  whatsapp: "40728072003",
  // fișier showreel (ex. "/videos/showreel.mp4"). Gol = butonul „Showreel” nu apare.
  showreel: "/videos/showreel.mp4",
};

/* categorii: cheie -> etichetă RO / EN */
const CATS = {
  clinici:    { ro: "Clinici",    en: "Clinics" },
  branduri:   { ro: "Branduri",   en: "Brands" },
  horeca:     { ro: "HoReCa",     en: "Hospitality" },
  auto:       { ro: "Automotive", en: "Automotive" },
  evenimente: { ro: "Evenimente", en: "Events" },
  cinematic:  { ro: "Cinematic",  en: "Cinematic" },
  personal:   { ro: "Personal",   en: "Personal" },
};

/* Clipuri și coperți înlocuite sub același nume. Cloudflare ține varianta veche zile întregi, așa că la fiecare înlocuire
   crește numărul de aici și fișierul are altă adresă. pages.py pune același număr în pagini. */
const NOI = { "posters/arbanit-fara-cuvinte": 2, "posters/cueno-lumini": 2, "posters/la-bradeanu-dinamo": 2, "posters/vizia": 2, "posters/trio-dr-smile": 2, "videos/trio-dr-smile": 2 };
const adr = u => { const n = NOI[u.replace(/^\/(assets\/)?|\.\w+$/g, "")]; return n ? `${u}?v=${n}` : u; };

/* ------------------------------------------------------------
   PORTOFOLIU — ordinea de aici e ordinea de pe site.
   slug = numele fișierului din /videos (fără .mp4); coperta e /assets/posters/<slug>.webp
   wide: true = film orizontal pe toată lățimea; d = durata în secunde
   ------------------------------------------------------------ */
const VIDEOS = [
  { slug: "cueno",            title: "Cueno",                                   cats: ["cinematic"],            wide: true, d: 110 },
  { slug: "flanco-detectivi", title: { ro: "Flanco — Detectivii", en: "Flanco — The detectives" }, cats: ["branduri"], d: 47 },
  { slug: "autoklass-s580",   title: "Autoklass — S 580",                       cats: ["auto"],                 d: 62 },
  { slug: "arbanit-fara-cuvinte", title: { ro: "Arbanit — Fără cuvinte", en: "Arbanit — No words" }, cats: ["branduri"], d: 31 },
  { slug: "vitium-asmr",      title: "Vitium — ASMR",                           cats: ["horeca"],               d: 22 },
  { slug: "cueno-fum",        title: { ro: "Cueno — Fum", en: "Cueno — Smoke" }, cats: ["branduri"],         d: 11 },
  { slug: "la-bradeanu-dinamo", title: "La Brădeanu × Dinamo",                  cats: ["horeca", "branduri"],   d: 34 },
  { slug: "mooft",            title: "Mooft Saloon Academy",                    cats: ["branduri"],             d: 49 },
  { slug: "autoklass-g63",    title: "Autoklass — G 63",                        cats: ["auto"],                 d: 38 },
  { slug: "arbanit-regulile", title: { ro: "Arbanit — Regulile jocului", en: "Arbanit — Rules of the game" }, cats: ["branduri"], d: 35 },
  { slug: "vizia",            title: "Vizia",                                   cats: ["branduri"],             d: 28 },
  { slug: "cueno-colectia",   title: { ro: "Cueno — Colecția", en: "Cueno — The collection" }, cats: ["branduri"], d: 14 },
  { slug: "vitium-anatomia",  title: { ro: "Vitium — Anatomia burgerului", en: "Vitium — Anatomy of a burger" }, cats: ["horeca"], d: 12 },
  { slug: "arbanit-meniu",    title: { ro: "Arbanit — Meniu degustare", en: "Arbanit — Tasting menu" }, cats: ["branduri"], d: 40 },
  { slug: "eclipsa-film",     title: { ro: "Eclipsa Snagov — Film", en: "Eclipsa Snagov — Film" }, cats: ["cinematic", "horeca"], wide: true, d: 73 },
  { slug: "feruccio",         title: "Feruccio",                                cats: ["cinematic", "horeca"],  wide: true, d: 30 },
  { slug: "autoklass-1",      title: "Autoklass — Porsche 911",                           cats: ["auto"],                 d: 50 },
  { slug: "dentalite",        title: "Dentalite",                               cats: ["clinici"],              d: 27 },
  { slug: "eclipsa-cocktail", title: "Eclipsa — Cocktail",                      cats: ["horeca"],               d: 29 },
  { slug: "kinetolin",        title: { ro: "Kinetolin — Film de prezentare", en: "Kinetolin — Brand film" }, cats: ["cinematic", "clinici"], wide: true, d: 178 },
  { slug: "dj-dia-best-of",   title: "DJ Dia — Best Of",                        cats: ["evenimente"],           d: 31 },
  { slug: "sephora-clarins",  title: "Sephora × Clarins",                       cats: ["branduri"],             d: 104 },
  { slug: "bcs-vopsitorie",   title: { ro: "BCS Performance — Vopsitorie", en: "BCS Performance — Paint shop" }, cats: ["auto"], d: 28 },
  { slug: "bks-atelier",      title: "BKS — Atelier",                           cats: ["branduri"],             d: 32 },
  { slug: "dr-smile-cas",     title: { ro: "Dr. Smile — Tratamente prin CAS", en: "Dr. Smile — Insured treatments" },                         cats: ["clinici"],              d: 22 },
  { slug: "bks-cine",         title: "BKS — Cinematic",                         cats: ["cinematic"],            wide: true, d: 84 },
  { slug: "osteopat",         title: { ro: "Osteopatie — Hipertonia", en: "Osteopathy — Hypertonia" }, cats: ["clinici"], d: 36 },
  { slug: "eclipsa-burger",   title: "Eclipsa — Burger",                        cats: ["horeca"],               d: 34 },
  { slug: "bcs-z-1",          title: { ro: "BCS Performance — Turul service-ului", en: "BCS Performance — Workshop tour" },                          cats: ["auto"],                 d: 55 },
  { slug: "prive",            title: "Privé",                                   cats: ["evenimente"],           d: 30 },
  { slug: "cueno-lumini",     title: { ro: "Cueno — Lumini", en: "Cueno — Lights" }, cats: ["branduri"],     d: 15 },
  { slug: "flanco-1",         title: { ro: "Flanco — Electrocasnice", en: "Flanco — Home appliances" },                 cats: ["branduri"],             d: 33 },
  { slug: "cueno-o-zi",       title: { ro: "Cueno — O zi întreagă", en: "Cueno — All day long" }, cats: ["branduri"], d: 20 },
  { slug: "flanco-5",         title: "Flanco — Black Friday",                cats: ["branduri"],             d: 41 },
  { slug: "ferma",            title: { ro: "Fermă — Tractor", en: "Farm — Tractor" }, cats: ["branduri"],     d: 14 },
  { slug: "rocca-5",          title: { ro: "La Rocca — Preparatele", en: "La Rocca — The dishes" },                            cats: ["horeca"],               d: 33 },
  { slug: "autoklass-7",      title: "Autoklass — C 300 e",                          cats: ["auto"],                 d: 32 },
  { slug: "dj-dia-crazy",     title: "DJ Dia — Crazy",                          cats: ["evenimente"],           d: 26 },
  { slug: "k-drona",          title: { ro: "Aerial — Dronă", en: "Aerial — Drone" }, cats: ["auto"],          d: 47 },
  { slug: "siri-im-back",     title: "Siri — I'm Back",                         cats: ["personal"],             wide: true, d: 31 },
  { slug: "dr-smile",         title: { ro: "Dr. Smile — Fațetele", en: "Dr. Smile — Veneers" },                               cats: ["clinici"],              d: 41 },
  { slug: "paul",             title: "Paul",                                    cats: ["branduri"],             d: 72 },
  { slug: "rocca-23",         title: { ro: "La Rocca — La masă", en: "La Rocca — At the table" },                           cats: ["horeca"],               d: 23 },
  { slug: "bcs-z-3",          title: { ro: "BCS Performance — Tur cu drona", en: "BCS Performance — Drone tour" },                         cats: ["auto"],                 d: 64 },
  { slug: "said-1",           title: "Said — I",                                cats: ["branduri"],             d: 17 },
  { slug: "dj-dia-brasov",    title: "DJ Dia — Brașov",                         cats: ["evenimente"],           d: 28 },
  { slug: "gradinita",        title: { ro: "Grădiniță — Deschidere", en: "Kindergarten — Opening" }, cats: ["branduri"], d: 82 },
  { slug: "la-rocca",         title: { ro: "La Rocca — Deserturile", en: "La Rocca — Desserts" },                          cats: ["horeca"],               d: 17 },
  { slug: "said-2",           title: "Said — II",                               cats: ["branduri"],             d: 19 },
  { slug: "said-3",           title: "Said — III",                              cats: ["branduri"],             d: 30 },
  { slug: "the-bts",          title: "Behind the Scenes",                       cats: ["personal"],             d: 56 },
];

/* Testimoniale — apar pe site doar dacă lista nu e goală.
   { text: "…", name: "Nume", role: "Firmă / funcție" } */
const TESTIMONIALS = [];

/* ============================================================ */
const LANG = (document.documentElement.lang || "ro").slice(0, 2) === "en" ? "en" : "ro";
const T = {
  ro: { all: "Toate", projects: n => n + (n === 1 ? " proiect" : " proiecte"), showAll: n => `Arată toate (${n})`,
        close: "Închide", want: "Vreau un video ca ăsta →", menu: "Meniu",
        mailSubject: "Cerere ofertă video", hello: "Salut! Aș vrea o ofertă:",
        fName: "Nume", fType: "Tip proiect", fWhen: "Când", fMsg: "Detalii", fRef: "Exemplu de pe site",
        waTitle: "Scrie-mi pe WhatsApp", waScan: "Scanează cu camera telefonului și se deschide conversația cu mine.", waWeb: "Deschide WhatsApp aici", waRetry: "Încearcă din nou WhatsApp",
        waFail: "Nu s-a deschis WhatsApp? Copiază numărul sau sună-mă.", waPick: "Deschide conversația sau copiază numărul.", waOpen: "Deschide WhatsApp", call: "Sună", copyNum: "Copiază numărul",
        mailTitle: "Scrie-mi pe email", mailText: "Alege de unde vrei să trimiți sau copiază adresa.", gmail: "Gmail", outlook: "Outlook", mailApp: "Aplicația de mail", copyMail: "Copiază adresa",
        yourMsg: "Mesajul tău", copyMsg: "Copiază mesajul", copied: "Copiat" },
  en: { all: "All", projects: n => n + (n === 1 ? " project" : " projects"), showAll: n => `Show all (${n})`,
        close: "Close", want: "I want a video like this →", menu: "Menu",
        mailSubject: "Video quote request", hello: "Hi! I'd like a quote:",
        fName: "Name", fType: "Project type", fWhen: "When", fMsg: "Details", fRef: "Example from the site",
        waTitle: "Message me on WhatsApp", waScan: "Scan it with your phone camera and our chat opens.", waWeb: "Open WhatsApp here", waRetry: "Try WhatsApp again",
        waFail: "WhatsApp didn't open? Copy the number or call me.", waPick: "Open the chat or copy the number.", waOpen: "Open WhatsApp", call: "Call", copyNum: "Copy the number",
        mailTitle: "Email me", mailText: "Pick where you want to send it from, or copy the address.", gmail: "Gmail", outlook: "Outlook", mailApp: "Mail app", copyMail: "Copy the address",
        yourMsg: "Your message", copyMsg: "Copy the message", copied: "Copied" },
}[LANG];
const ROOT = LANG === "en" ? "/en/" : "/";
const tr = v => typeof v === "object" ? (v[LANG] || v.ro) : v;
const catName = k => (CATS[k] || { ro: k, en: k })[LANG];
/* reelul anului: nu e în portofoliu, se deschide din „Vezi showreelul” pe telefon și din /personal/. mut = fără sunet (melodia e comercială) */
const REEL = { slug: "reel-2026", title: "Reel 2026", cats: [], d: 28, mut: true };
const SHOW = { slug: "showreel", title: "Showreel 2026", cats: [], wide: true, tip: 0 };       // tip: 0 = formularul lasă omul să aleagă tipul proiectului
const byId = id => [REEL, SHOW, ...VIDEOS].find(v => v.slug === id);
const fmtDur = s => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- NAV + meniu mobil ---------- */
function initNav(){
  const bar = document.querySelector(".topbar");
  if (!bar) return;
  const onScroll = () => bar.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const links = [...bar.querySelectorAll(".navlinks a")];
  const btn = document.createElement("button");
  btn.className = "burger"; btn.setAttribute("aria-label", T.menu); btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = "<span></span><span></span><span></span>";
  bar.appendChild(btn);

  const m = document.createElement("nav");
  m.className = "mnav"; m.setAttribute("aria-label", T.menu);
  const big = links.filter(a => !a.classList.contains("lang"));
  big.forEach(a => { const c = a.cloneNode(true); c.className = a.classList.contains("on") ? "on" : ""; c.querySelectorAll("b").forEach(b => b.remove()); m.appendChild(c); });
  const small = document.createElement("div"); small.className = "small";
  (LANG === "ro" ? NICHES_RO : NICHES_EN).forEach(([href, label]) => {
    const a = document.createElement("a"); a.href = href; a.textContent = label; small.appendChild(a);
  });
  const lang = links.find(a => a.classList.contains("lang"));
  if (lang){ const c = lang.cloneNode(true); c.className = ""; small.appendChild(c); }
  m.appendChild(small);
  document.body.appendChild(m);

  const toggle = open => {
    document.documentElement.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.onclick = () => toggle(!document.documentElement.classList.contains("menu-open"));
  m.addEventListener("click", e => { if (e.target.closest("a")) toggle(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") toggle(false); });
}
const NICHES_RO = [["/video-clinici/", "Video clinici"], ["/video-auto/", "Video auto"], ["/video-restaurante/", "Video restaurante"], ["/video-evenimente/", "Video evenimente"],
                   ["/reels-branduri/", "Reels branduri"], ["/film-prezentare/", "Film de prezentare"], ["/editare-video/", "Editare video"], ["/animatie-3d/", "Animație 3D"]];
const NICHES_EN = [["/en/clinic-video/", "Clinic video"], ["/en/automotive-video/", "Automotive video"], ["/en/restaurant-video/", "Restaurant video"], ["/en/event-video/", "Event video"],
                   ["/en/social-media-reels/", "Reels for brands"], ["/en/brand-film/", "Brand film"], ["/en/video-editing/", "Video editing"], ["/en/3d-animation/", "3D animation"]];

/* ---------- LIGHTBOX ---------- */
let lb;
function ensureLightbox(){
  if (lb) return lb;
  const el = document.createElement("div");
  el.className = "lightbox"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = `<div class="lb-title"></div><button class="close" aria-label="${T.close}">✕</button>
    <div class="player"></div><div class="lb-cta"><a class="btn" href="#">${T.want}</a></div>`;
  document.body.appendChild(el);
  lb = { el, title: el.querySelector(".lb-title"), player: el.querySelector(".player"), cta: el.querySelector(".lb-cta a") };
  const close = () => { el.classList.remove("open"); lb.player.innerHTML = ""; document.body.style.overflow = ""; if (lb.from && lb.from.isConnected) lb.from.focus({ preventScroll: true }); };
  el.querySelector(".close").onclick = close;
  el.onclick = e => { if (e.target === el) close(); };
  addEventListener("keydown", e => { if (e.key === "Escape" && el.classList.contains("open")) close(); });
  return lb;
}
function openVideo(v){
  const L = ensureLightbox();
  L.player.className = "player" + (v.wide || v.horizontal ? "" : " vertical");
  L.player.innerHTML = "";
  const vid = document.createElement("video");
  vid.src = v.file || adr(`/videos/${v.slug}.mp4`); vid.poster = v.poster || adr(`/assets/posters/${v.slug}.webp`);
  vid.controls = true; vid.autoplay = true; vid.playsInline = true;
  L.player.appendChild(vid);
  L.title.textContent = tr(v.title);
  const ref = v.slug ? "#ref=" + encodeURIComponent(v.slug) : "";
  L.cta.href = ROOT + "contact/" + ref;
  L.cta.parentElement.style.display = v.noCta ? "none" : "";
  L.el.setAttribute("aria-label", tr(v.title)); L.from = document.activeElement;
  L.el.classList.add("open"); L.el.querySelector(".close").focus({ preventScroll: true });
  document.body.style.overflow = "hidden";
}

/* ---------- GRID ---------- */
const PLAY_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="#f4ecd8"><path d="M8 5v14l11-7z"/></svg>';
function makeCard(v, i){
  const card = document.createElement("div");
  card.className = "card" + (v.wide ? " wide" : "");
  card.style.transitionDelay = (i % 4) * 60 + "ms";
  card.tabIndex = 0; card.setAttribute("role", "button"); card.setAttribute("aria-label", tr(v.title));
  card.innerHTML = `<img loading="lazy" decoding="async" alt="" src="${adr(`/assets/posters/${v.slug}.webp`)}">
    <div class="veil"></div><div class="dur">${fmtDur(v.d)}</div><div class="play">${PLAY_SVG}</div>
    <div class="info"><div class="title"></div><span class="cat"></span></div>`;
  card.querySelector(".title").textContent = tr(v.title);
  card.querySelector(".cat").textContent = v.cats.map(catName).join(" · ");
  if (canHover && !reduceMotion){
    let vid = null;
    card.onmouseenter = () => {
      if (!vid){
        vid = document.createElement("video");
        vid.src = adr(`/videos/${v.slug}.mp4`); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "auto";
        vid.addEventListener("playing", () => card.classList.add("playing"));
        card.insertBefore(vid, card.children[1]);
      }
      vid.play().catch(() => {});
    };
    card.onmouseleave = () => { if (vid){ vid.pause(); card.classList.remove("playing"); vid.currentTime = 0; } };
  }
  card.onclick = () => openVideo(v);
  card.onkeydown = e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); openVideo(v); } };
  return card;
}
const cardObs = "IntersectionObserver" in window ? new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("in"); cardObs.unobserve(e.target); } });
}, { threshold: 0.08 }) : null;

/* initPortfolio(gridEl, { filtersEl, cats: ["clinici"], limit: 16 }) */
function initPortfolio(grid, opts = {}){
  if (!grid) return;
  const base = opts.cats ? VIDEOS.filter(v => v.cats.some(c => opts.cats.includes(c))) : VIDEOS;
  let active = "all", expanded = !opts.limit;
  const moreWrap = document.createElement("div"); moreWrap.className = "more";
  grid.after(moreWrap);

  function renderFilters(){
    const f = opts.filtersEl; if (!f) return;
    const keys = ["all", ...Object.keys(CATS).filter(k => base.some(v => v.cats.includes(k)))];
    f.innerHTML = "";
    keys.forEach(k => {
      const b = document.createElement("button");
      b.textContent = k === "all" ? T.all : catName(k);
      b.className = k === active ? "active" : "";
      b.onclick = () => { active = k; expanded = k !== "all" || !opts.limit; renderFilters(); renderGrid(); };
      f.appendChild(b);
    });
    const c = document.createElement("span"); c.className = "count";
    c.textContent = T.projects(list().length); f.appendChild(c);
  }
  const list = () => base.filter(v => active === "all" || v.cats.includes(active));
  function renderGrid(){
    grid.innerHTML = "";
    const all = list(), shown = expanded ? all : all.slice(0, opts.limit);
    shown.forEach((v, i) => { const c = makeCard(v, i); grid.appendChild(c); cardObs ? cardObs.observe(c) : c.classList.add("in"); });
    moreWrap.innerHTML = "";
    if (shown.length < all.length){
      const b = document.createElement("button"); b.className = "btn"; b.textContent = T.showAll(all.length);
      b.onclick = () => { expanded = true; renderGrid(); };
      moreWrap.appendChild(b);
    }
  }
  renderFilters(); renderGrid();
}

/* ---------- butoane data-play="slug" (studii de caz); showreelul de pe prima pagină îl deschide v6.js ---------- */
function initPlayButtons(){
  document.querySelectorAll('[data-play]:not([data-play="showreel"])').forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      const v = byId(el.dataset.play); if (v) openVideo(v);
    });
  });
  document.querySelectorAll("[data-showreel]").forEach(el => { el.hidden = !CONFIG.showreel; });
}

/* ---------- TESTIMONIALE ---------- */
function initQuotes(){
  const sec = document.querySelector("[data-quotes]");
  if (!sec) return;
  if (!TESTIMONIALS.length){ sec.hidden = true; return; }
  const box = sec.querySelector(".quotes");
  TESTIMONIALS.forEach(q => {
    const d = document.createElement("div"); d.className = "quote";
    d.innerHTML = "<p></p><span></span>";
    d.querySelector("p").textContent = tr(q.text);
    d.querySelector("span").textContent = q.name + (q.role ? " — " + tr(q.role) : "");
    box.appendChild(d);
  });
}

/* ---------- WHATSAPP + linkuri contact ---------- */
const WA_SVG = '<svg viewBox="0 0 32 32" fill="#fff" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.2 1.2-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.3 9.8 10.1 5 16 5s10.7 4.8 10.7 10.6S21.9 26.2 16 26.2zm5.9-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.6.2 2.2.1.7-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';
const waLink = text => `https://wa.me/${CONFIG.whatsapp}` + (text ? "?text=" + encodeURIComponent(text) : "");
/* butonul se dă la o parte când ai deja contactul în față (formular, final, subsol), iar pe telefon și cât cobori prin pagină */
function hideWa(a){
  const why = new Set(), put = (k, on) => { on ? why.add(k) : why.delete(k); a.classList.toggle("off", why.size > 0); };
  const io = new IntersectionObserver(es => es.forEach(e => put(e.target, e.isIntersecting)), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("#contact, .ask6, footer.site").forEach(el => io.observe(el));
  const jos = new IntersectionObserver(es => es.forEach(e => put(e.target, e.isIntersecting)), { rootMargin: "-86% 0px 0px 0px" });      // săgețile șirului: butonul se dă la o parte doar cât trec pe sub el
  document.querySelectorAll(".phones-nav").forEach(el => jos.observe(el));
  const narrow = matchMedia("(max-width:820px)"); let y = scrollY;
  addEventListener("scroll", () => { const d = scrollY - y; if (Math.abs(d) < 10) return; y = scrollY; put("down", narrow.matches && d > 0 && y > innerHeight * .3); }, { passive: true });
}
/* sfârșitul paginii: triunghiul de play se întoarce, vin barele de pauză și se face M-ul. Filmul se încarcă abia când te apropii și
   pornește când se vede; dacă nu poate porni (economisire de baterie, de date, mișcare redusă), rămâne poza cu M-ul gata făcut */
function initScene(){
  const foot = document.querySelector("footer.lit"), box = foot && foot.querySelector(".scene");
  if (!box || reduceMotion || (navigator.connection && navigator.connection.saveData)) return;
  const tall = matchMedia("(orientation:portrait)"); let v = null, seen = false;
  const still = () => { box.classList.remove("viu"); if (v){ v.remove(); v = null; } };
  const play = () => { if (v && seen && v.paused && !v.ended) v.play().catch(e => { if (e.name === "NotAllowedError") still(); }); };
  const load = () => {
    still(); v = document.createElement("video");
    v.muted = v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; v.tabIndex = -1; v.disableRemotePlayback = true;
    v.addEventListener("error", still); v.addEventListener("canplay", play);
    v.src = tall.matches ? "/videos/m-inalt.mp4" : "/videos/m-lat.mp4"; box.classList.add("viu"); box.appendChild(v);
  };
  const near = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting){ near.disconnect(); load(); } }, { rootMargin: "90% 0px" }); near.observe(foot);
  /* pornește când partea cu M-ul e aproape toată pe ecran; după ce ai plecat de tot de la el, o ia de la capăt */
  new IntersectionObserver(es => { const r = es[es.length - 1].intersectionRatio; seen = r >= .55; if (seen) play(); else if (v && !r){ v.pause(); v.currentTime = 0; } }, { threshold: [0, .55] }).observe(box);
  tall.addEventListener("change", () => { if (v) load(); });
}
function initContactBits(){
  if (CONFIG.whatsapp && !document.querySelector(".wa")){
    const a = document.createElement("a");
    a.className = "wa"; a.dataset.wa = LANG === "en" ? "Hi Magy! " : "Salut Magy! ";
    a.setAttribute("aria-label", "WhatsApp"); a.innerHTML = WA_SVG;
    document.body.appendChild(a); hideWa(a);
  }
  document.querySelectorAll("[data-wa]").forEach(el => {
    if (!CONFIG.whatsapp){ el.hidden = true; return; }
    if (el.tagName === "A") el.href = waLink(el.dataset.wa || "");
  });
  document.querySelectorAll("[data-wa-number]").forEach(el => {
    const n = CONFIG.whatsapp;
    el.textContent = n.startsWith("40") ? "0" + n.slice(2).replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : "+" + n;
  });
}

/* ---------- PANOU DE CONTACT ----------
   Linkurile directe nu merg la toată lumea: „mailto:” pornește programul de mail al calculatorului (la mulți Gmail în browser,
   cu ecran de logare), iar wa.me cere WhatsApp Web pe desktop. Aici omul alege, iar numărul și adresa sunt mereu la vedere. */
const touch = matchMedia("(hover:none) and (pointer:coarse)").matches;
/* browserele din Instagram, Facebook și TikTok nu știu mereu linkurile whatsapp:// — acolo panoul apare direct */
const inApp = /Instagram|FBA[NV]|FB_IAB|TikTok|musical_ly|Bytedance|Line\//i.test(navigator.userAgent);
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const prettyTel = () => { const n = CONFIG.whatsapp; return n.startsWith("40") ? "0" + n.slice(2).replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3") : "+" + n; };
let sheet, sheetFrom;
function closeSheet(){ if (sheet && sheet.open) sheet.close(); }
function copyBtn(b, value){
  b.addEventListener("click", async () => {
    const old = b.textContent;
    try { await navigator.clipboard.writeText(value); }
    catch { const t = document.createElement("textarea"); t.value = value; sheet.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    b.textContent = T.copied; setTimeout(() => { b.textContent = old; }, 1600);
  });
}
function openSheet(kind, text, failed){
  if (!sheet){
    sheet = document.createElement("dialog"); sheet.className = "csheet"; document.body.appendChild(sheet);
    sheet.addEventListener("click", e => { if (e.target === sheet) closeSheet(); });
    sheet.addEventListener("close", () => { document.documentElement.style.overflow = ""; if (sheetFrom && sheetFrom.isConnected) sheetFrom.focus({ preventScroll: true }); });
  }
  const wa = kind === "wa", msg = (text || "").trim(), body = msg.includes("\n") ? msg : "";
  const subj = T.mailSubject, q = o => Object.entries(o).filter(([, v]) => v).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
  sheet.innerHTML = `<div class="cs"><button class="cs-x" type="button" aria-label="${T.close}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>
    <h2></h2><p class="cs-p"></p>${wa && !touch ? '<div class="cs-qr"></div>' : ""}<p class="cs-big"></p><div class="cs-act"></div>${body ? `<details class="cs-msg"${wa ? "" : " open"}><summary>${T.yourMsg}</summary><pre></pre><button type="button" class="btn">${T.copyMsg}</button></details>` : ""}</div>`;
  const $ = s => sheet.querySelector(s), act = $(".cs-act");
  const add = (label, href, primary, blank) => { const a = document.createElement(href ? "a" : "button"); a.className = "btn" + (primary ? " primary" : ""); a.textContent = label;
    if (href){ a.href = href; a.dataset.direct = ""; if (blank){ a.target = "_blank"; a.rel = "noopener"; } } else a.type = "button"; act.appendChild(a); return a; };
  $("h2").textContent = wa ? T.waTitle : T.mailTitle;
  $(".cs-p").textContent = wa ? (failed ? T.waFail : touch ? T.waPick : T.waScan) : T.mailText;
  $(".cs-big").textContent = wa ? prettyTel() : CONFIG.email;
  if (wa){
    add(failed ? T.waRetry : touch ? T.waOpen : T.waWeb, waLink(msg), true, !touch);
    if (touch) add(T.call, "tel:+" + CONFIG.whatsapp);
    copyBtn(add(T.copyNum), "+" + CONFIG.whatsapp);
    if (!touch) drawQR($(".cs-qr"), waLink(msg.length < 420 ? msg : ""));
  } else {
    const app = `mailto:${CONFIG.email}?` + q({ subject: subj, body }), gm = "https://mail.google.com/mail/?" + q({ view: "cm", fs: "1", to: CONFIG.email, su: subj, body }),
          ol = "https://outlook.live.com/mail/0/deeplink/compose?" + q({ to: CONFIG.email, subject: subj, body });
    if (touch){ add(T.mailApp, app, true); if (iOS) add(T.gmail, "googlegmail:///co?" + q({ to: CONFIG.email, subject: subj, body })); } else { add(T.gmail, gm, true, true); add(T.outlook, ol, false, true); add(T.mailApp, app); }
    copyBtn(add(T.copyMail), CONFIG.email);
  }
  if (body){ $("pre").textContent = body; copyBtn($(".cs-msg .btn"), body); }
  $(".cs-x").onclick = closeSheet;
  if (!sheet.open){ sheetFrom = document.activeElement; sheet.showModal(); document.documentElement.style.overflow = "hidden"; }
}
function drawQR(box, url){
  const go = () => { const c = window.qrcode(0, "M"); c.addData(url); c.make(); const n = c.getModuleCount(); let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (c.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    box.innerHTML = `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR WhatsApp" shape-rendering="crispEdges"><path d="${d}"/></svg>`; };
  if (window.qrcode) return go();
  const s = document.createElement("script"); s.src = "/assets/vendor/qrcode.min.js"; s.onload = go; s.onerror = () => { box.hidden = true; }; document.head.appendChild(s);
}
/* ---------- MĂSURARE (fără cookie-uri) ----------
   La prima apăsare pe WhatsApp, email sau telefon și la trimiterea formularului se încarcă ascuns o pagină goală din /masurare/.
   Cloudflare o numără ca pe orice altă pagină, deci în Web Analytics apare câte un rând pentru fiecare fel de contact. */
const counted = new Set();
function count(what){
  if (counted.has(what)) return; counted.add(what);
  const f = document.createElement("iframe");
  f.src = `/masurare/${what}/`; f.title = ""; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
  f.style.cssText = "position:fixed;left:0;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
  document.body.appendChild(f);
}
/* WhatsApp: pe telefon pornește direct aplicația; dacă după o clipă pagina e tot aici, apare panoul */
function goWhatsApp(text){
  if (!touch || inApp) return openSheet("wa", text);
  let left = false; const gone = () => { left = true; };
  addEventListener("pagehide", gone, { once: true }); addEventListener("blur", gone, { once: true });
  document.addEventListener("visibilitychange", gone, { once: true });
  window.Magy.launch(`whatsapp://send?phone=${CONFIG.whatsapp}` + (text ? "&text=" + encodeURIComponent(text) : ""));
  setTimeout(() => { removeEventListener("pagehide", gone); removeEventListener("blur", gone); document.removeEventListener("visibilitychange", gone);
    if (!left && document.visibilityState === "visible") openSheet("wa", text, true); }, 1600);
}
document.addEventListener("click", e => {
  const a = e.target.closest("a"); if (!a) return;
  if (a.protocol === "tel:") return count("telefon");
  if ("direct" in a.dataset || e.metaKey || e.ctrlKey) return;
  if ("wa" in a.dataset || /^https:\/\/wa\.me\//.test(a.href)){ e.preventDefault(); count("whatsapp"); goWhatsApp(a.dataset.wa || ""); }
  else if (a.protocol === "mailto:"){ e.preventDefault(); count("email"); openSheet("mail"); }
});

/* ---------- FORMULAR BRIEF (fără server: compune mesaj WhatsApp / email) ---------- */
function initBrief(){
  const form = document.querySelector("form.brief");
  if (!form) return;
  const q = new URLSearchParams(location.search.slice(1) + "&" + location.hash.slice(1));   // după #, ca Google să nu vadă câte o adresă de fiecare link
  const ref = q.get("ref"), tip = q.get("tip");
  const clip = ref && byId(ref);
  /* „Vreau un video ca ăsta” alege și tipul proiectului, după clip. Ordinea opțiunilor e aceeași în română și engleză. */
  if (clip && form.tip) form.tip.selectedIndex = clip.tip ?? (clip.wide ? 2 : { evenimente: 3, clinici: 4, auto: 5, horeca: 6 }[clip.cats[0]] || 1);
  if (tip && form.tip){ [...form.tip.options].forEach(o => { if (o.value === tip) form.tip.value = tip; }); }
  if (clip && form.ref){ form.ref.value = tr(clip.title); form.ref.closest("label").hidden = false; }
  const compose = () => {
    const f = form.elements, lines = [T.hello, ""];
    const add = (k, v) => { if (v && v.trim()) lines.push(`${k}: ${v.trim()}`); };
    add(T.fName, f.nume.value); add(T.fType, f.tip.value); add(T.fWhen, f.cand.value);
    if (f.ref && !f.ref.closest("label").hidden) add(T.fRef, f.ref.value);
    if (f.mesaj.value.trim()) lines.push("", f.mesaj.value.trim());
    return lines.join("\n");
  };
  form.querySelectorAll("[data-send]").forEach(b => {
    if (b.dataset.send === "wa" && !CONFIG.whatsapp){ b.hidden = true; return; }
    b.addEventListener("click", e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const text = compose(); count("formular");
      if (b.dataset.send === "wa") goWhatsApp(text); else openSheet("mail", text);
    });
  });
}

/* butoane data-tip: dacă formularul e pe aceeași pagină, alege tipul și sari la el */
function initTipLinks(){
  const form = document.querySelector("form.brief");
  if (!form) return;
  document.querySelectorAll('a[href^="#"][data-tip], button[data-tip]').forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    [...form.tip.options].forEach(o => { if (o.value === a.dataset.tip) form.tip.value = o.value; });
    const box = form.closest("section") || form;
    if (window.__lenis) window.__lenis.scrollTo(box, { offset: -40 }); else box.scrollIntoView({ behavior: "smooth" });
  }));
}

/* ---------- lenis (scroll lin) — doar unde e cerut ---------- */
function initLenis(){
  if (reduceMotion || !document.documentElement.hasAttribute("data-lenis")) return;
  const s = document.createElement("script");
  s.src = "https://unpkg.com/lenis@1/dist/lenis.min.js";
  s.onload = () => {
    if (!window.Lenis) return;
    const lenis = new Lenis({ lerp: 0.09 });
    window.__lenis = lenis;
    document.documentElement.classList.add("lenis", "lenis-smooth");
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  };
  document.head.appendChild(s);
}

initNav();
initPlayButtons();
initQuotes();
initContactBits();
initScene();
initBrief();
initTipLinks();
initLenis();
document.querySelectorAll("[data-portfolio]").forEach(g => {
  const cats = g.dataset.portfolio ? g.dataset.portfolio.split(",") : null;
  initPortfolio(g, { cats, filtersEl: g.dataset.filters ? document.getElementById(g.dataset.filters) : null,
                     limit: g.dataset.limit ? +g.dataset.limit : 0 });
});

window.Magy = { openVideo, byId, adr, VIDEOS, REEL, SHOW, CONFIG, launch: url => { location.href = url; } };
})();
