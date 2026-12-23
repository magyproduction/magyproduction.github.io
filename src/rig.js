/* Rig-ul lui Magy, modelat din cod: corp mirrorless + cage, zoom 28-75, matte box compact cu flag de carbon, tije 15 mm, mânere și monitor.
   Unități = cm. Obiectivul privește spre +Z, monitorul spre -Z. Umbrele fine vin din assets/rig-ao.bin (bake.html). */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI, LY = -.4;                                   // LY = axa optică
export const AO_BOX = { min: [-13, -11.5, -15], size: [26, 37, 43], cell: .5 };

/* ---------- texturi mici, desenate pe loc ---------- */
function canvasTex(w, h, draw, repeat, srgb){
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (repeat) t.repeat.set(...repeat); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const rng = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const noise = (n, amp, r0) => (g, w, h) => { const rnd = rng();
  g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++){ const v = 128 + (rnd() - .5) * amp; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r0 * (.5 + rnd()), 0, 7); g.fill(); } };
/* piele: celule mici, bombate, cu șanțuri între ele */
const leather = (g, w, h) => { const rnd = rng(11), n = 26, s = w / n; g.fillStyle = "#1c1c1c"; g.fillRect(0, 0, w, h);
  for (let y = -1; y <= n; y++) for (let x = -1; x <= n; x++){ const cx = (x + (y & 1) * .5 + .5 + (rnd() - .5) * .34) * s, cy = (y + .5 + (rnd() - .5) * .34) * s, r = s * (.5 + rnd() * .1);
    const q = g.createRadialGradient(cx, cy, r * .12, cx, cy, r); q.addColorStop(0, "#ededed"); q.addColorStop(.62, "#bcbcbc"); q.addColorStop(1, "rgba(28,28,28,0)"); g.fillStyle = q; g.beginPath(); g.ellipse(cx, cy, r, r * (.82 + rnd() * .2), rnd() * 3, 0, 7); g.fill(); } };
const weave = (g, w, h) => { const n = 8, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){
  const a = (x + y) % 4 < 2, q = g.createLinearGradient(x * s, y * s, a ? (x + 1) * s : x * s, a ? y * s : (y + 1) * s);
  q.addColorStop(0, "#2a2a2a"); q.addColorStop(.5, "#d8d8d8"); q.addColorStop(1, "#2a2a2a"); g.fillStyle = q; g.fillRect(x * s, y * s, s, s); } };
const weaveCol = (g, w, h) => { const n = 8, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ g.fillStyle = (x + y) % 4 < 2 ? "#26272b" : "#101114"; g.fillRect(x * s, y * s, s, s); } };

/* ---------- geometrie ---------- */
const rbox = (w, h, d, r = .25, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001));
const cylZ = (r1, r2, h, seg = 72, open = false) => new THREE.CylinderGeometry(r1, r2, h, seg, 1, open).rotateX(PI / 2);   // r1 = spre +Z
const cylY = (r1, r2, h, seg = 48) => new THREE.CylinderGeometry(r1, r2, h, seg);
const cylX = (r, h, seg = 40) => new THREE.CylinderGeometry(r, r, h, seg).rotateZ(PI / 2);
const ringZ = (R, r, seg = 96, q = 12) => new THREE.TorusGeometry(R, r, q, seg);
/* profil rotit în jurul axei optice, cu muchii vii: fiecare segment are normalele lui */
function latheZ(pts, seg = 112){
  const gs = []; for (let i = 0; i < pts.length - 1; i++) gs.push(new THREE.LatheGeometry([new THREE.Vector2(pts[i][0], pts[i][1]), new THREE.Vector2(pts[i + 1][0], pts[i + 1][1])], seg));
  return mergeGeometries(gs).rotateX(PI / 2);
}
const latheSmooth = (pts, seg = 96) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg).rotateX(PI / 2);
/* inel cu muchii teșite: [z0, z1, raza, teșitura] */
const band = (z0, z1, r, c = .06, seg = 112) => latheZ([[r - c * 2.2, z0], [r - c, z0], [r, z0 + c], [r, z1 - c], [r - c, z1], [r - c * 2.2, z1]], seg);
function rrect(w, h, r, S = THREE.Shape){
  const s = new S(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s;
}
const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, PI * 2, true); return p; };
const slot = (x, y, w, h) => { const p = new THREE.Path(), r = Math.min(w, h) / 2 - .001, a = x - w / 2, b = y - h / 2; p.moveTo(a + r, b); p.lineTo(a + w - r, b); p.absarc(a + w - r, b + r, r, -PI / 2, 0); p.lineTo(a + w, b + h - r); p.absarc(a + w - r, b + h - r, r, 0, PI / 2);
  p.lineTo(a + r, b + h); p.absarc(a + r, b + h - r, r, PI / 2, PI); p.lineTo(a, b + r); p.absarc(a + r, b + r, r, PI, PI * 1.5); return p; };
const extr = (shape, d, b = .12, curve = 20, seg = 3) => { const g = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: seg, curveSegments: curve }); g.translate(0, 0, -d / 2 + b); return g; };
/* element optic: două calote */
function lensElem(r, a, b){   // r raza, a/b = cât se bombează spre +Z / -Z
  const pts = [], n = 18;
  for (let i = 0; i <= n; i++){ const t = i / n; pts.push([Math.max(1e-4, r * t), -b * (1 - t * t)]); }
  for (let i = n; i >= 0; i--){ const t = i / n; pts.push([Math.max(1e-4, r * t), .18 + a * (1 - t * t)]); }
  return latheSmooth(pts, 72);
}

/* ---------- umbrele calculate: un volum mic cu cât cer se vede din fiecare punct ---------- */
const ao = { map: { value: null }, mix: { value: 0 } };
const shade = m => { m.onBeforeCompile = s => {
  s.uniforms.aoVol = ao.map; s.uniforms.aoMix = ao.mix;
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRp,vRn,vRv;")
    .replace("#include <project_vertex>", "#include <project_vertex>\nvRp=position;vRn=normal;\n#ifdef USE_INSTANCING\nvRp=(instanceMatrix*vec4(position,1.)).xyz;vRn=mat3(instanceMatrix)*normal;\n#endif\nvRv=vRp+transpose(mat3(modelViewMatrix))*modelViewMatrix[3].xyz;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
    precision highp sampler3D;uniform sampler3D aoVol;uniform float aoMix;varying vec3 vRp,vRn,vRv;`)
    .replace("#include <aomap_fragment>", `if(aoMix>0.){vec3 rn=normalize(vRn)*(gl_FrontFacing?1.:-1.);
      vec3 q=(vRp+rn*.42-vec3(${AO_BOX.min.map(v => v.toFixed(2))}))/vec3(${AO_BOX.size.map(v => v.toFixed(2))});
      vec4 a=texture(aoVol,q);vec3 d=a.gba*2.-1.;vec3 rr=reflect(normalize(vRv),rn);
      float dif=clamp(a.r+dot(d,rn),0.,1.),spe=smoothstep(.08,.82,a.r+1.5*dot(d,rr));
      dif=mix(1.,dif*dif*(1.6-.6*dif),aoMix);spe=mix(1.,spe,aoMix);
      reflectedLight.indirectDiffuse*=dif;reflectedLight.indirectSpecular*=spe;reflectedLight.directDiffuse*=mix(1.,dif,.5);reflectedLight.directSpecular*=mix(1.,dif,.45);
      #if defined(USE_CLEARCOAT)
      clearcoatSpecularIndirect*=spe;
      #endif
      #if defined(USE_SHEEN)
      sheenSpecularIndirect*=dif;
      #endif
    }`); }; return m; };

export function buildRig({ screenMap, lite = false }){
  const K = lite ? .6 : 1, seg = n => Math.max(12, Math.round(n * K));
  const grain = canvasTex(256, 256, noise(9000, 60, .8));
  const skin = canvasTex(512, 512, leather);
  const carbon = canvasTex(128, 128, weave, [2, 14]), carbonC = canvasTex(64, 64, weaveCol, [2, 14], true);
  const flagB = canvasTex(128, 128, weave), flagC = canvasTex(64, 64, weaveCol, null, true);
  const P = (o, k = THREE.MeshPhysicalMaterial) => shade(new k(o));
  const M = {
    body: P({ color: 0x0b0b0c, roughness: .44, ior: 1.6, bumpMap: grain, bumpScale: .7 }),
    rubber: P({ color: 0x09090a, roughness: .58, ior: 1.48, bumpMap: skin, bumpScale: 1.1 }),
    soft: P({ color: 0x0a0a0b, roughness: .72, ior: 1.45 }),
    anod: P({ color: 0x0c0d0f, roughness: .27, ior: 1.82, bumpMap: grain, bumpScale: .12 }),
    satin: P({ color: 0x090a0b, roughness: .25, ior: 1.75 }),
    dark: P({ color: 0x020202, roughness: .95, ior: 1.2 }),
    steel: P({ color: 0x9fa2a8, roughness: .27, metalness: 1 }, THREE.MeshStandardMaterial),
    titan: P({ color: 0x6d6a66, roughness: .34, metalness: 1, bumpMap: grain, bumpScale: .12 }, THREE.MeshStandardMaterial),
    carbon: P({ map: carbonC, roughness: .42, ior: 1.6, bumpMap: carbon, bumpScale: .5, clearcoat: 1, clearcoatRoughness: .08 }),
    flag: P({ map: flagC, roughness: .42, ior: 1.6, bumpMap: flagB, bumpScale: .5, clearcoat: 1, clearcoatRoughness: .1 }),
    red: P({ color: 0xb3100a, roughness: .3, metalness: .55, emissive: 0x200200 }, THREE.MeshStandardMaterial),
    cable: P({ color: 0x0b0b0c, roughness: .5, ior: 1.5 }),
    tally: new THREE.MeshBasicMaterial({ color: 0xff2414, toneMapped: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0, metalness: 0, ior: 1.7, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessMaximum: 400,
      envMapIntensity: 1.15, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    lcd: P({ color: 0x020203, roughness: .06, ior: 1.6 }),
    sensor: P({ color: 0x0a1210, roughness: .12, metalness: .3, iridescence: 1, iridescenceIOR: 2.1, iridescenceThicknessMaximum: 380 }),
    blade: new THREE.MeshStandardMaterial({ color: 0x4a4c52, roughness: .36, metalness: 1, side: THREE.DoubleSide, envMapIntensity: 1.1 }),
  };
  M.coat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } },
    vertexShader: "varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
    fragmentShader: "uniform float k;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));vec3 c=mix(vec3(.10,.03,.22),vec3(.35,.55,1.),f*f)+vec3(.5,.12,.35)*pow(f,5.);gl_FragColor=vec4(c*(.05+.75*pow(f,2.2))*k,1.);}" });

  /* texturile se proiectează pe fiecare față în centimetri, ca să aibă aceeași mărime peste tot */
  const TILE = { rubber: 2.6, body: 3, anod: 3, flag: 2.2 }, tile = (g, k) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, u = g.attributes.uv, a = V(), b = V(), c = V(), n = V();
    for (let i = 0; i < p.count; i += 3){ a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); n.copy(b).sub(a).cross(c.clone().sub(a)); const X = Math.abs(n.x), Y = Math.abs(n.y), Z = Math.abs(n.z);
      [a, b, c].forEach((q, j) => X > Y && X > Z ? u.setXY(i + j, q.z / k, q.y / k) : Y > Z ? u.setXY(i + j, q.x / k, q.z / k) : u.setXY(i + j, q.x / k, q.y / k)); } return g; };
  const parts = {}, buckets = {}, monM = new THREE.Matrix4().compose(V(0, 17.6, 7.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(.1, 0, 0)), V(1, 1, 1));
  const add = (part, mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    let g = geo.clone(); if (TILE[mat]) g = tile(g, TILE[mat]);
    if (!g.index){ const n = g.attributes.position.count, ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
    if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
    g.translate(x, y, z); if (part === "mon") g.applyMatrix4(monM);                       // totul în spațiul rig-ului: așa citește volumul de umbre
    const k = (part === "mon" ? "top" : part) + "|" + mat; (buckets[k] = buckets[k] || []).push(g);
  };
  /* piese repetate */
  const ribsZ = (part, mat, r, z, len, n, w, h, y = LY) => { n = Math.round(n * (lite ? .7 : 1)); for (let i = 0; i < n; i++){ const a = i / n * PI * 2; add(part, mat, new THREE.BoxGeometry(h, w, len), Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, a); } };
  const knurlY = (part, mat, r, h, x, y, z, n = 44) => { add(part, mat, cylY(r, r, h, seg(56)), x, y, z); add(part, mat, cylY(r - .1, r, .1, seg(56)), x, y + h / 2 + .05, z);
    for (let i = 0; i < n; i++){ const a = i / n * PI * 2; add(part, mat, new THREE.BoxGeometry(.07, h * .8, .1), x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0, -a); } };
  const knurlX = (part, mat, r, h, x, y, z, n = 32) => { add(part, mat, cylX(r, h, seg(48)), x, y, z); for (let i = 0; i < n; i++){ const a = i / n * PI * 2; add(part, mat, new THREE.BoxGeometry(h * .82, .1, .1), x, y + Math.cos(a) * r, z + Math.sin(a) * r, a); } };
  const screwZ = (part, x, y, z, r = .34, dir = 1) => { add(part, "steel", dir > 0 ? cylZ(r - .07, r, .14, 28) : cylZ(r, r - .07, .14, 28), x, y, z + .05 * dir); add(part, "dark", cylZ(r * .52, r * .52, .02, 6), x, y, z + .125 * dir); };
  const screwX = (part, x, y, z, r = .34, dir = 1) => { add(part, "steel", new THREE.CylinderGeometry(r - .07, r, .14, 28).rotateZ(-PI / 2 * dir), x + .05 * dir, y, z); add(part, "dark", cylX(r * .52, .02, 6), x + .125 * dir, y, z); };
  const threadZ = (part, x, y, z, r = .3, dir = 1) => { add(part, "steel", ringZ(r, .035, 28, 8), x, y, z); add(part, "dark", cylZ(r - .02, r - .02, .02, 24), x, y, z + .004 * dir); };
  const threadX = (part, x, y, z, r = .3) => { add(part, "steel", ringZ(r, .035, 28, 8).rotateY(PI / 2), x, y, z); add(part, "dark", cylX(r - .02, .02, 24), x, y, z); };
  const threadY = (part, x, y, z, r = .3) => { add(part, "steel", ringZ(r, .035, 28, 8).rotateX(PI / 2), x, y, z); add(part, "dark", cylY(r - .02, r - .02, .02, 24), x, y, z); };
  /* inscripții gravate, vopsite alb */
  const decal = (name, w, h, px, draw, part, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const map = canvasTex(Math.round(w * px), Math.round(h * px), (g, W, H) => { g.fillStyle = "#e8e8ea"; g.strokeStyle = "#e8e8ea"; g.textBaseline = "middle"; g.textAlign = "center"; draw(g, W, H, px); });
    M[name] = shade(new THREE.MeshStandardMaterial({ map, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, depthWrite: false })); add(part, name, new THREE.PlaneGeometry(w, h), x, y, z, rx, ry, rz); };
  const font = (px, w = 600) => `${w} ${px}px "Instrument Sans",Helvetica,Arial,sans-serif`;

  /* ===== CORP ===== */
  {
    const s = new THREE.Shape();                                   // silueta din față, cu prisma vizorului
    s.moveTo(-6.2, -4.9); s.lineTo(6.2, -4.9); s.quadraticCurveTo(6.8, -4.9, 6.8, -4.3); s.lineTo(6.8, 2.5); s.quadraticCurveTo(6.8, 3.25, 6.1, 3.3);
    s.lineTo(3.4, 3.45); s.quadraticCurveTo(2.95, 3.5, 2.75, 3.95); s.lineTo(2.1, 5.2); s.quadraticCurveTo(1.9, 5.6, 1.4, 5.62); s.lineTo(-1.4, 5.62); s.quadraticCurveTo(-1.9, 5.6, -2.1, 5.2);
    s.lineTo(-2.75, 3.95); s.quadraticCurveTo(-2.95, 3.5, -3.4, 3.45); s.lineTo(-6.1, 3.3); s.quadraticCurveTo(-6.8, 3.25, -6.8, 2.5); s.lineTo(-6.8, -4.3); s.quadraticCurveTo(-6.8, -4.9, -6.2, -4.9);
    add("body", "body", extr(s, 4.2, .34, 16, 4));
    // fața prismei, teșită
    const pr = new THREE.Shape(); pr.moveTo(-2.1, 0); pr.lineTo(2.1, 0); pr.lineTo(1.6, 1.75); pr.quadraticCurveTo(1.5, 2, 1.2, 2); pr.lineTo(-1.2, 2); pr.quadraticCurveTo(-1.5, 2, -1.6, 1.75); pr.closePath();
    add("body", "body", extr(pr, .8, .2, 10, 3), 0, 3.35, 2.2, -.16);
    decal("tMagy", 2.7, .72, 220, (g, W, H, p) => { g.font = font(p * .62, 700); g.fillText("MAGY", W / 2, H * .54); }, "body", 0, 4.36, 2.55, -.16);
    // grip + piele
    const g = new THREE.Shape(); g.moveTo(-1.6, -1.5); g.lineTo(1.5, -1.5); g.lineTo(1.5, .2); g.quadraticCurveTo(1.3, 1.9, -.1, 2); g.quadraticCurveTo(-1.6, 2, -1.7, .4); g.closePath();
    add("body", "rubber", extr(g, 7.4, .5, 18, 5).rotateX(-PI / 2).rotateY(PI), -5.05, -1.05, 3.1, 0, PI, 0);
    add("body", "rubber", rbox(3.3, 6.4, .28, .13), 4.95, -1.05, 2.1);
    // puntea de sus a gripului, declanșatorul și comutatorul
    add("body", "body", rbox(3.5, 1, 4.4, .42, 4), -5.05, 3, 2.1, -.1);
    add("body", "steel", cylY(.98, 1.02, .16, seg(56)), -5.05, 3.62, 3.05, -.12); add("body", "anod", cylY(.9, .98, .3, seg(56)), -5.05, 3.74, 3.06, -.12); add("body", "steel", cylY(.5, .56, .26, 40), -5.05, 3.96, 3.08, -.12);
    add("body", "anod", rbox(.34, .16, .7, .07), -4.35, 3.78, 3.75, -.12, .5);
    add("body", "red", rbox(1.5, .09, .1, .04), -5.05, 2.18, 4.92);                       // linia roșie de sub declanșator
    add("body", "red", cylY(.24, .26, .16, 28), -3.72, 3.52, 1.5); add("body", "anod", cylY(.3, .32, .14, 28), -4.7, 3.52, 1.2);
    // rotițe
    knurlY("body", "anod", 1.08, .78, -5.4, 3.75, -.7); knurlY("body", "anod", 1.2, .62, 5.1, 3.66, -.1, 50); add("body", "steel", cylY(.42, .46, .1, 32), 5.1, 4.1, -.1);
    knurlX("body", "anod", .7, .5, -5.2, 2.3, 4.05, 26);
    decal("tDial", 2.1, 2.1, 160, (g, W) => { g.translate(W / 2, W / 2); g.font = font(30, 700); ["M", "A", "S", "P", "U1", "U2", "U3", "AUTO"].forEach((t, i) => { g.save(); g.rotate(i / 8 * PI * 2); g.fillText(t, 0, -W * .37); g.restore(); }); }, "body", 5.1, 4.03, -.1, -PI / 2);
    // montura, contactele, butonul de blocare
    add("body", "anod", latheZ([[4.05, 2], [4.05, 2.35], [3.85, 2.55], [3.5, 2.6]]), 0, LY, 0); add("body", "steel", latheZ([[3.5, 2.6], [3.42, 2.8], [3.02, 2.8], [3.0, 2.5]]), 0, LY, 0);
    for (let i = 0; i < 4; i++) add("body", "steel", cylZ(.13, .13, .06, 16), Math.cos(i * PI / 2 + .6) * 3.22, LY + Math.sin(i * PI / 2 + .6) * 3.22, 2.8);
    for (let i = 0; i < 11; i++){ const a = -PI / 2 + (i - 5) * .1; add("body", "red", cylZ(.05, .05, .1, 8), Math.cos(a) * 2.72, LY + Math.sin(a) * 2.72, 2.5); }
    add("body", "anod", rbox(.75, 1.5, .5, .2), 4.45, -.6, 2.35); add("body", "dark", cylZ(3.0, 2.6, .8, 64, true), 0, LY, 2.1);
    add("body", "anod", rbox(5.2, 3.9, .12, .3), 0, LY, 1.72); add("body", "sensor", rbox(3.6, 2.4, .1, .04), 0, LY, 1.8);
    for (const [y, r] of [[1.3, .34], [.3, .34]]) add("body", "anod", cylZ(r, r, .2, 28), -3.62, y, 2.2);
    // patina de sus
    add("body", "steel", rbox(2, .1, 1.9, .04), 0, 5.66, -.1); for (const x of [-.95, .95]) add("body", "steel", rbox(.2, .24, 1.9, .06), x, 5.78, -.1);
    // urechile de curea, îmbinarea carcasei
    for (const x of [-6.95, 6.95]){ add("body", "steel", ringZ(.36, .09, 28, 8).rotateY(PI / 2), x, 2.5, .3); }
    // spatele: ecran, vizor, butoane
    add("body", "anod", rbox(8.3, 5.7, .6, .28), .65, -1.3, -2.3); add("body", "lcd", rbox(7.6, 5, .06, .02), .65, -1.3, -2.62); add("body", "soft", rbox(.5, 4.4, .5, .2), 5.1, -1.3, -2.3);
    add("body", "soft", rbox(3.8, 2.5, 1.2, .55, 4), 0, 3.7, -2.6); add("body", "lcd", rbox(2.2, 1.4, .1, .04), 0, 3.7, -3.21); add("body", "anod", ringZ(.95, .06, 48, 8).scale(1.35, .86, 1), 0, 3.7, -3.18);
    for (const [x, y, r] of [[-4.6, 2, .36], [-5.7, 2, .36], [-4.5, -2.7, .3], [-5.7, -2.7, .3], [-5.1, -3.7, .3], [3.6, 2.35, .3], [4.6, 2.35, .3]]) add("body", "anod", cylZ(r, r - .06, .24, 28), x, y, -2.22);
    knurlX("body", "anod", .62, .5, -5.4, 2.95, -2.05, 24); add("body", "anod", cylZ(1, 1.05, .28, 40), -5.15, -.7, -2.2); add("body", "satin", cylZ(.45, .5, .36, 32), -5.15, -.7, -2.24);
  }

  /* ===== CAGE ===== */
  {
    const o = rrect(16.4, 12.6, 1.1), win = rrect(14.1, 10.3, .8, THREE.Path); o.holes.push(win);
    for (let i = 0; i < 9; i++) o.holes.push(hole(-5.9 + i * 1.55, 5.72, .2));
    add("cage", "anod", extr(o, 1.9, .2, 14, 3), .2, LY + .8, -.4);
    const Y = LY + .8; for (let i = 0; i < 10; i++){ threadY("cage", -6.4 + i * 1.48, Y + 6.31, -.4, i % 3 ? .23 : .34); threadY("cage", -6.4 + i * 1.48, Y - 6.31, -.4, .23); }
    for (let i = 0; i < 6; i++){ threadX("cage", -8.01, -3.6 + i * 1.5, -.4, i % 2 ? .23 : .34); }
    for (const x of [-7.35, 7.75]) for (const y of [-5.35, 6.15]) screwZ("cage", x, y, .55, .32);
    // șina NATO și mânerul lateral, cu rozetă
    add("cage", "anod", extr((() => { const s = new THREE.Shape(); s.moveTo(-.9, 0); s.lineTo(.9, 0); s.lineTo(.62, .32); s.lineTo(.9, .64); s.lineTo(-.9, .64); s.lineTo(-.62, .32); s.closePath(); return s; })(), 6.4, .05).rotateX(PI / 2), 8.4, .6, -.4, 0, 0, -PI / 2);
    for (const y of [-1.8, 3]) screwX("cage", 9.0, y, -.4, .3);
    add("side", "anod", rbox(1.5, 2.4, 2.6, .3), 9.9, .6, -.4); knurlX("side", "red", .62, .5, 10.9, 1.1, -.4, 26);
    add("side", "anod", cylX(1.35, .5, seg(56)), 10.9, -.6 - .4, -.4); for (let i = 0; i < 40; i++){ const a = i / 40 * PI * 2; add("side", "steel", new THREE.BoxGeometry(.08, .07, .5), 11.18, -1 + Math.cos(a) * 1.02, -.4 + Math.sin(a) * 1.02, a + PI / 2); }
    const gp = new THREE.Shape(); gp.moveTo(-1.35, 0); gp.quadraticCurveTo(-1.6, -1.5, -1.25, -3); gp.quadraticCurveTo(-1, -4.6, -1.35, -6.4); gp.quadraticCurveTo(-1.5, -7.4, -.9, -7.6); gp.lineTo(1.2, -7.6); gp.quadraticCurveTo(1.75, -7.4, 1.6, -6.2); gp.quadraticCurveTo(1.2, -4, 1.45, -2.4); gp.quadraticCurveTo(1.7, -1, 1.35, 0); gp.quadraticCurveTo(0, .9, -1.35, 0);
    add("side", "rubber", extr(gp, 2.5, .8, 20, 6).rotateY(PI / 2), 12, -.6, -.4, 0, 0, .05);
    add("side", "anod", rbox(3, .5, 2.7, .2), 12, -.25, -.4, 0, 0, .05); add("side", "anod", rbox(3, .45, 2.7, .2), 12.42, -8.35, -.4, 0, 0, .05); add("side", "steel", cylY(.42, .42, .1, 32), 12.45, -8.6, -.4); add("side", "red", cylX(.3, .06, 28), 11.18, -1, -.4);
    // talpa + clema de tije
    add("rods", "anod", rbox(9.6, 1.1, 7.4, .3), 0, -6.6, .2); add("rods", "titan", rbox(9.2, .16, 6.9, .05), 0, -7.2, .2); add("rods", "anod", rbox(9, 2.2, 2.4, .5, 4), 0, -8.1, 3.4);
    for (const z of [-2.2, 2.4]) for (const x of [-3.9, 3.9]) screwZ("rods", x, -6.6, 3.92, .2);
    screwX("rods", -4.85, -6.6, 1.4, .3, -1); screwX("rods", -4.85, -6.6, -1.6, .3, -1);
    knurlX("rods", "anod", .72, .9, -5.4, -8.1, 3.4, 30); add("rods", "red", cylX(.36, .08, 32), -5.88, -8.1, 3.4); add("rods", "anod", rbox(.5, .5, 1.9, .2), 5.1, -8.1, 4, .5); add("rods", "steel", cylX(.42, .9, 32), 4.8, -8.1, 3.4);
    for (const x of [-3, 3]){ add("rods", "carbon", cylZ(.75, .75, 26, seg(48)), x, -8.1, 4.8); for (const z of [17.8, -8.2]){ add("rods", "satin", cylZ(.77, .77, .5, 48), x, -8.1, z); add("rods", "steel", ringZ(.6, .05, 40, 8), x, -8.1, z + (z > 0 ? .25 : -.25)); add("rods", "dark", cylZ(.52, .52, .02, 40), x, -8.1, z + (z > 0 ? .255 : -.255)); } }
  }

  /* ===== OBIECTIV: 28-75 mm ===== */
  const R = [3.55, 3.9, 3.98];
  add("lensA", "steel", latheZ([[2.85, 2.72], [3.32, 2.72], [3.36, 2.95], [3.3, 3.0]]), 0, LY, 0);
  add("lensA", "satin", latheZ([[3.3, 2.98], [3.42, 3.0], [3.55, 3.2], [3.86, 3.75], [3.9, 3.9], [3.9, 5.5], [3.84, 5.56]]), 0, LY, 0);
  add("lensA", "dark", band(5.52, 5.68, 3.8, .02), 0, LY, 0);
  add("lensA", "satin", band(5.66, 8.2, 3.86, .08), 0, LY, 0); ribsZ("lensA", "soft", 3.9, 6.93, 2.02, 96, .15, .16);
  add("lensA", "steel", ringZ(3.88, .028, seg(120), 8), 0, LY, 3.93);
  add("lensA", "anod", rbox(.5, 1.05, .3, .12), 3.82, LY + .5, 4.75, 0, PI / 2 - .12); add("lensA", "anod", cylX(.34, .22, 32), -3.86, LY + .6, 4.7);     // butonul și comutatorul
  add("lensB", "dark", band(8.16, 8.34, 3.8, .02), 0, LY, 0);
  add("lensB", "satin", band(8.32, 9.5, R[1], .07), 0, LY, 0); add("lensB", "titan", latheZ([[3.88, 9.5], [3.98, 9.56], [3.98, 9.72], [3.88, 9.78]]), 0, LY, 0);
  add("lensB", "dark", band(9.76, 9.9, 3.8, .02), 0, LY, 0);
  add("lensB", "satin", band(9.88, 12.1, 3.92, .08), 0, LY, 0);
  for (let i = 0; i < 9; i++) add("lensB", "soft", band(10.02 + i * .22, 10.02 + i * .22 + .15, 3.99, .04, seg(96)), 0, LY, 0);                             // inelul de focus: caneluri fine
  add("lensB", "satin", latheZ([[3.84, 12.12], [3.98, 12.2], [4.06, 12.36], [4.06, 13.2], [3.98, 13.3], [3.66, 13.32], [3.6, 13.24]]), 0, LY, 0);
  for (let i = 0; i < 6; i++) add("lensB", "satin", latheZ([[3.6 - i * .02, 13.24 - i * .12], [3.52 - i * .02, 13.2 - i * .12], [3.58 - i * .02, 13.12 - i * .12]], seg(112)), 0, LY, 0);   // filetul de filtru
  add("lensB", "satin", latheZ([[3.46, 12.52], [3.3, 12.5], [3.2, 12.3], [3.1, 12.28]]), 0, LY, 0);
  // interiorul: tub cu inele mate, tot mai mic
  for (const [r, z] of [[3.12, 12.05], [2.92, 11.4], [2.72, 10.7], [2.5, 10]]) add("lensB", "satin", latheZ([[r + .1, z], [r, z - .04], [r - .06, z - .12], [r - .04, z - .5]], seg(112)), 0, LY, 0);
  add("lensB", "dark", cylZ(3.14, 2.44, 3, 72, true), 0, LY, 10.7); { const c = cylZ(3.1, 2.4, 2.9, 72, true); c.index.array.reverse(); c.attributes.normal.array.forEach((v, i, a) => a[i] = -v); add("lensB", "dark", c, 0, LY, 10.7); }
  add("lensA", "dark", cylZ(2.5, 2.5, .1), 0, LY, 3.4); add("lensA", "dark", cylZ(3.6, 3.6, .1, 64), 0, LY, 7.85);
  // diafragma: 9 lamele care se închid
  add("iris", "satin", latheZ([[2.6, 8.5], [3.3, 8.5], [3.38, 8.58], [3.38, 9.3], [3.3, 9.38], [2.52, 9.38], [2.42, 9.28], [2.4, 9.16]]), 0, LY, 0); add("iris", "steel", ringZ(2.95, .03, 96, 8), 0, LY, 9.385); for (let i = 0; i < 9; i++) screwZ("iris", Math.cos(i / 9 * PI * 2) * 3.12, LY + Math.sin(i / 9 * PI * 2) * 3.12, 9.3, .1);
  const bl = new THREE.Shape(); bl.absarc(0, 0, 3.22, -.16, 2.3, false); bl.absarc(0, 0, 1.8, 2.3, -.16, true); bl.closePath();
  const iris = new THREE.InstancedMesh(new THREE.ShapeGeometry(bl, 28), M.blade, 9), im = new THREE.Matrix4(), ia = new THREE.Matrix4(); iris.frustumCulled = false;
  const setIris = v => { for (let i = 0; i < 9; i++){                                  // v: 0 deschisă … 1 închisă
    im.makeTranslation(0, LY, 8.95).multiply(ia.makeRotationZ(i / 9 * PI * 2)).multiply(ia.makeTranslation(2.85, 0, 0)).multiply(ia.makeRotationZ(.68 * v)).multiply(ia.makeTranslation(-2.85, 0, 0)).multiply(ia.makeRotationX(.05)); iris.setMatrixAt(i, im); } iris.instanceMatrix.needsUpdate = true; };
  setIris(0);
  // gradațiile
  { const W = 4096, H = 160, circ = 2 * PI * 3.905, u = W / circ;
    const map = canvasTex(W, H, g => { g.fillStyle = "#ececee"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = font(78);
      [["28", 0], ["35", 1.7], ["50", 3.9], ["70", 5.9], ["75", 7]].forEach(([t, x]) => { g.fillText(t, 1500 + x * u, 74); g.fillRect(1498 + x * u, 128, 5, 28); }); g.font = font(52, 500); g.fillText("mm", 1500 + 8.6 * u, 78); });
    M.mark = shade(new THREE.MeshStandardMaterial({ map, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }));
    add("lensB", "mark", new THREE.CylinderGeometry(3.905, 3.905, .95, 112, 1, true).rotateX(PI / 2), 0, LY, 8.88, 0, 0, 2.2);
    const map2 = canvasTex(1024, 1024, g => { g.translate(512, 512); g.fillStyle = "#d9d9dc"; g.font = font(29, 600); g.textAlign = "center"; g.textBaseline = "middle"; const T = "MAGY PRODUCTION   28–75mm   1:2.8   Ø67   ", n = T.length * 2;
      for (let i = 0; i < n; i++){ g.save(); g.rotate(i / n * PI * 2); g.fillText(T[i % T.length], 0, -489); g.restore(); } });
    M.mark2 = shade(new THREE.MeshStandardMaterial({ map: map2, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }));
    add("lensB", "mark2", new THREE.RingGeometry(3.1, 3.42, 112), 0, LY, 12.53); }
  // elementele optice, desfăcute în vederea explodată
  const glassSpec = [[3.1, .62, .1, 11.75], [2.75, .55, .35, 10.9], [2.4, .15, .6, 9.7], [2.1, .6, .5, 8.1], [2.2, .4, .1, 6.4], [2.5, .2, .55, 4.4]];
  glassSpec.forEach(([r, a, b, z], i) => { add("g" + i, "glass", lensElem(r, a, b), 0, LY, z); add("g" + i, "coat", lensElem(r, a, b), 0, LY, z);
    if (i) { add("g" + i, "anod", latheZ([[r, -.25], [r + .22, -.25], [r + .28, -.19], [r + .28, .36], [r + .22, .42], [r, .42]]), 0, LY, z); add("g" + i, "steel", ringZ(r + .02, .035, seg(96), 8), 0, LY, z + .42); } });

  /* ===== MATTE BOX: compact, cu trepte mate în interior și flag de carbon ===== */
  {
    const z0 = 13.1, back = rrect(12.2, 10, 1.1); back.holes.push(hole(0, 0, 4.16)); add("matte", "anod", extr(back, .9, .18, 40, 3), 0, LY, z0 + .45);
    add("matte", "titan", latheZ([[4.16, z0 + .88], [4.28, z0 + .96], [4.42, z0 + .92]], 128), 0, LY, 0);
    // carcasa: ramă goală, cu trepte care se strâng spre obiectiv
    const shell = rrect(12.6, 10.4, 1.25); shell.holes.push(rrect(11.7, 9.5, .85, THREE.Path)); add("matte", "anod", extr(shell, 3.3, .14, 16, 3), 0, LY, z0 + 2.7);
    for (let i = 0; i < 6; i++){ const k = i / 5, f = rrect(11.8, 9.6, .85); f.holes.push(rrect(11.1 - (1 - k) * 2.2, 8.9 - (1 - k) * .75, 1 + (1 - k) * 1.4, THREE.Path)); add("matte", "soft", extr(f, .16, .04, 14, 1), 0, LY, z0 + 1.25 + i * .5); }
    // sertarul de filtru, cu clapete
    for (const s of [-1, 1]){ add("matte", "anod", rbox(.9, 2.7, 1.5, .25), s * 6.55, LY, z0 + 2.3); add("matte", "red", rbox(.12, 1.7, .5, .05), s * 7.01, LY, z0 + 2.3); screwX("matte", s * 6.28, LY + 3.4, z0 + 2.7, .26, s); screwX("matte", s * 6.28, LY - 3.4, z0 + 2.7, .26, s); }
    add("matte", "titan", rbox(3.6, .5, .5, .16), 0, LY + 5.3, z0 + 1.3); for (let i = 0; i < 9; i++) add("matte", "titan", rbox(.12, .16, .5, .03), -1.4 + i * .35, LY + 5.58, z0 + 1.3);
    // flagul
    const hy = LY + 5.75, hz = z0 + 3.9; add("matte", "anod", cylX(.27, 11.6, 24), 0, hy, hz); for (const s of [-1, 1]){ add("matte", "anod", rbox(.7, 1.2, 1.2, .2), s * 5.4, hy - .25, hz); knurlX("matte", "anod", .62, .55, s * 6.25, hy, hz, 26); }
    const fl = rrect(13.4, 6.6, .7); add("matte", "flag", extr(fl, .16, .05, 10, 2).rotateX(PI / 2), 0, hy + 1.02, hz + 3.35, -.24); add("matte", "titan", rbox(12.6, .2, .3, .06), 0, hy + 1.79, hz + 6.45, -.24);
    for (const s of [-1, 1]) add("matte", "anod", rbox(1.1, .22, 1.8, .08), s * 4.4, hy + .42, hz + .6, -.24);
    // brațul spre tije
    add("matte", "anod", rbox(3.4, 3, .9, .25), 0, -6.4, z0 + .5); add("matte", "anod", rbox(8.6, 1.9, 1, .45, 4), 0, -8.1, z0 + .5); knurlX("matte", "anod", .5, .6, -4.7, -8.1, z0 + .5, 24);
    for (const x of [-1.1, 1.1]) screwZ("matte", x, -6.3, z0 + .95, .24);
    add("matte", "soft", cylZ(4.2, 4.12, .5, 72, true), 0, LY, z0 - .1);
    decal("tMatte", 4.4, .5, 200, (g, W, H, p) => { g.font = font(p * .27, 600); g.fillText("M A G Y   P R O D U C T I O N", W / 2, H / 2); }, "matte", 0, LY - 4.98, z0 + 4.36);
  }

  /* ===== MÂNERUL DE SUS ===== */
  {
    const s = new THREE.Shape(); s.moveTo(-6, .3); s.lineTo(8.4, .3); s.quadraticCurveTo(9.6, .3, 9.6, 1.3); s.quadraticCurveTo(9.6, 2.3, 8.4, 2.3); s.lineTo(6, 2.3); s.quadraticCurveTo(5.4, 2.3, 5, 2.6); s.quadraticCurveTo(1, 3.4, -4.4, 2.6); s.quadraticCurveTo(-6.6, 2.4, -6.6, 1.2); s.quadraticCurveTo(-6.6, .3, -6, .3);
    s.holes.push(slot(-3.6, 1.3, 3.2, .8), slot(.6, 1.3, 3.2, .8)); s.holes.push(hole(7.3, 1.3, .3));
    add("top", "anod", extr(s, 1.9, .24, 18, 3).rotateY(-PI / 2), 0, 9.2, 0);
    const gr = new THREE.Shape(); gr.moveTo(-4.3, 2.35); gr.quadraticCurveTo(1, 3.2, 4.9, 2.45); gr.quadraticCurveTo(5.3, 2.5, 5.2, 2.85); gr.quadraticCurveTo(1, 3.95, -4.4, 3.1); gr.quadraticCurveTo(-4.8, 2.6, -4.3, 2.35);
    add("top", "rubber", extr(gr, 2.7, .3, 18, 4).rotateY(-PI / 2), 0, 9.2, 0);
    for (const z of [-2.6, 1.6]){ const l = new THREE.Shape(); l.moveTo(-1.1, 0); l.lineTo(1.1, 0); l.lineTo(.7, 2.9); l.lineTo(-.7, 2.9); l.closePath(); add("top", "anod", extr(l, 1.7, .16, 6, 2).rotateY(-PI / 2), 0, 6.75, z); screwX("top", -.86, 7.5, z, .28, -1); screwX("top", .86, 7.5, z, .28, 1); }
    threadX("top", -.96, 10.5, 7.3, .3); threadX("top", .96, 10.5, 7.3, .3); threadZ("top", 0, 10.5, 9.62, .34); knurlX("top", "red", .5, .45, -1.35, 7.4, -.5, 24); add("top", "anod", cylX(.3, 1.4, 24), -.8, 7.4, -.5);
    // microfonul: tub metalic cu fante
    const mx = 3.2, my = 11.1, mz = 1.6; add("top", "satin", cylZ(.86, .86, 11, seg(56)), mx, my, mz + 2.4); for (let r = 0; r < 14; r++) for (const a of [0, PI / 2, PI, -PI / 2]) add("top", "dark", rbox(.36, .16, .3, .05), mx + Math.cos(a) * .8, my + Math.sin(a) * .8, mz + .4 + r * .5, 0, 0, a);
    add("top", "titan", band(0, .3, .9, .05, 56), mx, my, mz - 1); add("top", "red", band(0, .1, .885, .02, 56), mx, my, mz - .55); add("top", "satin", latheZ([[.86, 0], [.82, .12], [.7, .2]], 56), mx, my, mz + 7.9); add("top", "dark", cylZ(.72, .72, .06, 40), mx, my, mz + 8.06);
    for (const z of [mz - 1.8, mz + 1.4]){ add("top", "soft", ringZ(1.1, .17, 48, 10), mx, my, z); add("top", "anod", rbox(.5, 1.3, .5, .12), mx - .1, my - 1.55, z); } add("top", "anod", rbox(.9, .45, 4.4, .16), mx - .3, my - 2.1, mz - .2); add("top", "anod", rbox(2.6, .5, 1.3, .18), 1.7, my - 2.1, mz - .2);
  }

  /* ===== MONITORUL ===== */
  const SW = 13.2, SH = SW * 9 / 16, mon = new THREE.Group(); monM.decompose(mon.position, mon.quaternion, mon.scale);
  {
    add("mon", "anod", extr(rrect(15.2, 9.5, .95), 1.5, .26, 16, 4), 0, 0, -.35); add("mon", "lcd", extr(rrect(14.5, 8.8, .6), .08, .02, 12, 1), 0, 0, -1.09);
    add("mon", "anod", extr(rrect(13.6, 7.9, .7), 1, .22, 14, 3), 0, 0, .7);
    for (let i = 0; i < 22; i++) for (const y of [2.95, -2.95]) add("mon", "dark", rbox(.2, .95, .06, .02), -5.25 + i * .5, y, 1.19);
    // acumulatorul, pe placa lui
    add("mon", "body", rbox(8.2, 4.4, .4, .16), 0, 0, 1.32); add("mon", "body", rbox(7.1, 3.8, 1.9, .28, 4), 0, 0, 2.35); add("mon", "satin", rbox(6.5, 3.2, .06, .02), 0, 0, 3.3);
    for (let i = 0; i < 5; i++) add("mon", "dark", rbox(.9, .05, .5, .02), 2.7, -1.2 + i * .6, 3.12); add("mon", "red", rbox(.5, .3, .3, .08), -3.75, 1.55, 1.6);
    decal("tBat", 3.4, 1.5, 180, (g, W, H, p) => { g.textAlign = "left"; g.font = font(p * .42, 700); g.fillText("MAGY", 8, H * .28); g.font = font(p * .2, 500); g.fillText("Li-ion  7.4 V  7800 mAh", 8, H * .72); }, "mon", -1.1, .2, 3.34);
    for (const x of [-6.2, 6.2]) for (const y of [3.35, -3.35]) screwZ("mon", x, y, 1.18, .26);
    add("mon", "tally", rbox(1.1, .12, .06, .03), 5.35, 0, 1.2);
    for (let i = 0; i < 4; i++) add("mon", "soft", rbox(.12, .9, .7, .05), 7.6, 2.6 - i * 1.5, -.3); for (let i = 0; i < 4; i++) add("mon", "satin", cylY(.26, .28, .16, 28), -4.6 + i * 1.1, 4.78, -.3); knurlY("mon", "anod", .4, .24, 5.4, 4.82, -.3, 24);
    // brațul cu bilă
    add("top", "satin", new THREE.SphereGeometry(.92, seg(40), seg(24)), 0, 12.35, 7.3); add("top", "anod", cylY(1.05, 1.15, .8, seg(56)), 0, 11.75, 7.3); add("top", "steel", cylY(.42, .42, 1, 32), 0, 12.9, 7.25); add("top", "anod", rbox(2.4, .5, 1.9, .2), 0, 13, 7.1); knurlX("top", "anod", .52, 1, -1.5, 11.85, 7.3, 26); add("top", "red", cylX(.26, .05, 28), -2.03, 11.85, 7.3);
  }
  /* cabluri, cu mufe și protecții la capete */
  const cable = (pts, r = .17) => { const c = new THREE.CatmullRomCurve3(pts); add("top", "cable", new THREE.TubeGeometry(c, seg(90), r, 12));
    for (const t of [0, 1]){ const p = c.getPointAt(t), d = c.getTangentAt(t).multiplyScalar(t ? -1 : 1), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); [["satin", r * 2.1, 1.1, .3], ["soft", r * 1.55, 1, 1.2], ["steel", r * 2.2, .1, .85]].forEach(([m, R0, h, o]) => { const g = new THREE.CylinderGeometry(m === "soft" ? r * 1.1 : R0, R0, h, 24).applyQuaternion(q), at = p.clone().addScaledVector(d, o); add("top", m, g, at.x, at.y, at.z); }); } };
  cable([V(7.75, 15.3, 7), V(9.3, 14.9, 6.6), V(10.1, 12, 4.2), V(9.6, 7.6, 1.6), V(8.7, 3.4, .5), V(7.1, 2.2, .3)]); cable([V(3.2, 11.1, -1.4), V(3.3, 10.8, -3.4), V(5.6, 8.9, -3.6), V(8.2, 5.2, -2.2), V(7.1, .6, -.6)], .11);

  /* ---------- asamblare: o singură plasă pe material și piesă ---------- */
  const root = new THREE.Group(), clearMat = new Set(["glass", "coat", "mark", "mark2", "tMagy", "tDial", "tMatte", "tBat"]);
  for (const k in buckets){
    const [p, m] = k.split("|"); if (!parts[p]) root.add(parts[p] = new THREE.Group());
    const mesh = new THREE.Mesh(mergeGeometries(buckets[k]), M[m]), clear = clearMat.has(m); mesh.castShadow = !clear; mesh.receiveShadow = !clear && m !== "tally"; mesh.userData.solid = !clear;
    if (clear) mesh.renderOrder = m === "glass" || m === "coat" ? 5 : 4; parts[p].add(mesh);
  }
  parts.iris.add(iris); parts.top.add(mon);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH).rotateY(PI), new THREE.MeshBasicMaterial({ map: screenMap, toneMapped: false })); screen.position.z = -1.14; mon.add(screen);
  root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
  return { root, parts, screen, SW, SH, materials: M, setIris, ao };
}

/* studioul: softbox-uri cu margini moi, pe negru. Muchiile lucioase vin de aici. */
export function studioEnv(renderer){
  const s = new THREE.Scene(); s.background = new THREE.Color(0x020203);
  const box = (w, h, I, p, col = 0xffffff, soft = .5, dir = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(col).multiplyScalar(I) }, e: { value: soft }, d: { value: dir } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 u;uniform vec3 c;uniform float e,d;void main(){vec2 q=1.-abs(u*2.-1.);float k=smoothstep(0.,e,q.x)*smoothstep(0.,e,q.y);k*=mix(1.,u.y*u.y,d);gl_FragColor=vec4(c*k,1.);}" })); m.position.copy(p); m.lookAt(0, 0, 0); s.add(m); };
  box(13, 5, 7, V(0, 9, 1), 0xffffff, .7);                         // tavan mare, moale
  box(1.6, 15, 26, V(-9, 1.5, .4), 0xf3f7ff, .6);                  // bandă verticală stânga: prinde muchiile, nu fețele
  box(1, 12, 16, V(-4.6, 1.5, 9), 0xffffff, .6);
  box(7, 14, .9, V(-9, 0, 5), 0xdfe9ff, 1, 1);                     // umplere slabă, în degrade
  box(1.3, 14, 24, V(9, 2.5, 1.6), 0xfff1e0, .6);                  // bandă caldă dreapta
  box(5, 10, .8, V(8.5, 1, -5), 0xffffff, 1, 1);
  box(1.4, 9, 8, V(5.5, 1.5, 9), 0xffffff, .8);
  box(11, 1.4, 18, V(-1, 4.5, -10), 0xffffff, .6); box(1.1, 10, 8, V(-7, 1, -8.5), 0xdfe9ff, .5); box(1.2, 10, 12, V(5, .5, -9.5), 0xffffff, .5);
  box(18, 5, .4, V(0, -9, 1), 0xffffff, 1);
  const p = new THREE.PMREMGenerator(renderer), rt = p.fromScene(s, .008); p.dispose(); return rt.texture;
}
