/* Scena din primul ecran. v6.js mișcă `state` după scroll; aici doar se desenează. */
import * as THREE from "three";
import { buildRig, studioEnv, AO_BOX } from "./rig.js";
import { mark } from "./mark.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);

export function init({ canvas, video, frames = [], lite = false }){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = !lite; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 1, 900);
  scene.environment = studioEnv(renderer);

  const tex = new THREE.VideoTexture(video); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter;
  const rig = buildRig({ screenMap: tex, lite }), pivot = new THREE.Group(); pivot.add(rig.root); scene.add(pivot);
  rig.root.position.set(0, -4.2, -4);              // centrul de greutate al rig-ului în origine
  const P = rig.parts;

  /* umbrele calculate dinainte (src/bake.js) */
  fetch(new URL("/assets/rig-ao.gz?v=2", location.href)).then(r => { if (!r.ok) throw 0; return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); }).then(b => {
    const [x, y, z] = AO_BOX.size.map(v => v / AO_BOX.cell), q = new Uint8Array(b), n = x * y * z, o = new Uint8Array(n * 4); for (let k = 0; k < 4; k++) for (let i = 0, v = 0; i < n; i++){ v = (v + q[k * n + i]) & 255; o[i * 4 + k] = Math.min(255, v * 4); }
    const t = new THREE.Data3DTexture(o, x, y, z); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    rig.ao.map.value = t; aoOn = 1; dirty = true; }).catch(() => {});
  let aoOn = 0;

  const key = new THREE.SpotLight(0xffffff, 9000, 0, .42, .7, 1.7); key.position.set(-26, 46, 40); key.target = pivot; scene.add(key);
  if (!lite){ key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 25; key.shadow.camera.far = 110; key.shadow.bias = -.0006; key.shadow.normalBias = .04; key.shadow.radius = 5; }
  const rim = new THREE.SpotLight(0xdfe8ff, 5200, 0, .5, .8, 1.7); rim.position.set(38, 20, -34); rim.target = pivot; scene.add(rim);

  /* ---------- cadrele care ies din cameră ---------- */
  const strip = new THREE.Group(); scene.add(strip);
  const FH = 17, loader = new THREE.TextureLoader();
  const items = frames.map(f => {
    const w = FH * f.a, r = .7, s = new THREE.Shape(), x = -w / 2, y = -FH / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.absarc(x + w - r, y + FH - r, r, 0, Math.PI / 2); s.absarc(x + r, y + FH - r, r, Math.PI / 2, Math.PI); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    const g = new THREE.ShapeGeometry(s, 10), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / FH + .5);
    const m = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false, transparent: true, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m); mesh.visible = false; strip.add(mesh); return { mesh, m, w, src: f.src };
  });
  let loaded = false;
  const loadFrames = () => { if (loaded) return; loaded = true; items.forEach(it => loader.load(it.src, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; it.m.map = t; it.m.needsUpdate = true; dirty = true; })); };

  /* ---------- starea, animată din afară ---------- */
  const state = { ry: -.62, rx: .1, rz: 0, x: 0, y: 0, dist: 118, roll: 0, explode: 0, strip: 0, stripOut: 0, dive: 0, light: 0, iris: 0, shine: 1, px: 0, py: 0 };
  let W = 1, H = 1, dirty = true, on = false, raf = 0, lastT = -1, ptx = 0, pty = 0;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.75 : 2)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = true; };
  const EX = { matte: [0, 0, 16], lensB: [0, 0, 9], g0: [0, 0, 12.4], g1: [0, 0, 5.4], g2: [0, 0, 5], iris: [0, 0, 4.2], g3: [0, 0, 3.4], g4: [0, 0, 3.3], g5: [0, 0, 2.1], top: [0, 5.2, 0], rods: [0, -4.2, 0], side: [6, 0, 0], body: [0, 0, -5] };
  const c0 = V(0, 0, 0), n = V(0, 0, 0), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), m4 = new THREE.Matrix4(), up = V(0, 1, 0);

  function pose(){
    const s = state, e = s.explode;
    for (const k in EX) if (P[k]) P[k].position.set(EX[k][0] * e, EX[k][1] * e, EX[k][2] * e);
    rig.setIris(s.iris); rig.materials.glass.opacity = s.shine; rig.materials.coat.uniforms.k.value = s.shine; rig.ao.mix.value = aoOn * (1 - .6 * e);
    for (let i = 0; i < 6; i++) P["g" + i].visible = i === 0 || e > .02;
    pivot.rotation.set(s.rx + s.py * .05 * (1 - s.dive), s.ry + s.px * .09 * (1 - s.dive), s.rz); pivot.position.set(s.x, s.y, 0);
    scene.environmentIntensity = s.light; key.intensity = 9000 * s.light; rim.intensity = 5200 * s.light;
    // camera: poziția liberă -> lipită de monitor, exact cât să umple ecranul
    cam.position.set(0, 0, s.dist); cam.up.copy(up); cam.lookAt(0, 0, 0); cam.rotateZ(s.roll * (1 - s.dive));
    if (s.dive > 0){
      pivot.updateMatrixWorld(true); rig.screen.getWorldPosition(c0); n.set(0, 0, -1).transformDirection(rig.screen.matrixWorld);
      const tan = Math.tan(cam.fov * Math.PI / 360), a = W / H, d = a > 16 / 9 ? rig.SW / (2 * tan * a) : rig.SH / (2 * tan);
      const t = s.dive, start = cam.position.clone().sub(c0), D0 = start.length(), dist = Math.exp(mix(Math.log(D0), Math.log(d * .997), t));   // zoom constant perceput
      const dir = start.normalize().lerp(n, smooth(clamp(t * 1.5))).normalize();
      q0.copy(cam.quaternion); cam.position.copy(c0).addScaledVector(dir, dist);
      m4.lookAt(cam.position, c0, V(0, 1, 0).applyQuaternion(rig.screen.getWorldQuaternion(q1)).lerp(up, 1 - t)); q1.setFromRotationMatrix(m4);
      cam.quaternion.copy(q0).slerp(q1, smooth(clamp(t * 1.6)));
    }
    // banda de cadre: ies din spatele camerei și se așază ca pe timeline
    const total = items.reduce((k, it) => k + it.w + 1.1, 0); strip.visible = s.strip > .001 && s.stripOut < .999;
    if (strip.visible){
      const tall = W < H, vis = 2 * Math.tan(cam.fov * Math.PI / 360) * s.dist, halfW = vis * W / H / 2;
      const ox = tall ? s.x + 8 : s.x + 7, oy = s.y + (tall ? -2 : -1), ty = tall ? -vis * .2 : -4.5, head = s.strip * (total + halfW * (tall ? .1 : .9)); let acc = 0;
      items.forEach((it, i) => {
        const u = head - acc - it.w / 2; acc += it.w + 1.1;                       // distanța parcursă de la ieșire
        const g = clamp(u / 16), k = smooth(g), x = tall ? ox + 14 * k * (1 - g) - u * k : ox + u;     // pe telefon ocolesc pe sub cameră, spre stânga
        it.mesh.visible = u > 0 && Math.abs(x) < halfW + it.w; if (!it.mesh.visible) return;
        it.mesh.position.set(x, mix(oy, ty, k), mix(-14, 8, k)); it.mesh.rotation.set(0, mix(-1.2, -.1, k), 0); it.mesh.scale.setScalar(mix(.12, 1, k));
        const lit = it.m.map ? smooth(clamp(u / 9)) * (1 - s.stripOut) : 0; it.m.color.setScalar(lit ? 1 : 0); it.m.opacity = lit;
      });
    }
  }
  function frame(){
    raf = on ? requestAnimationFrame(frame) : 0;
    state.px += (ptx - state.px) * .06; state.py += (pty - state.py) * .06;
    if (Math.abs(ptx - state.px) + Math.abs(pty - state.py) > .002) dirty = true;
    const back = Math.cos(state.ry) < .1 || state.dive > 0;                     // monitorul se vede doar din spate
    if (back && video.currentTime !== lastT){ lastT = video.currentTime; dirty = true; }
    if (!dirty) return; dirty = false; pose(); renderer.render(scene, cam);
  }
  resize(); new ResizeObserver(resize).observe(canvas);
  /* materialele se compilează înainte de primul cadru, fără să blocheze pagina */
  const ready = Promise.race([renderer.compileAsync(scene, cam).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
  return { state, ready, touch(){ dirty = true; }, loadFrames, resize, renderer, scene, rig, cam,
    pointer(x, y){ ptx = x; pty = y; }, start(){ if (!on){ on = true; dirty = true; raf = requestAnimationFrame(frame); } }, stop(){ on = false; cancelAnimationFrame(raf); },
    snap(){ pose(); renderer.render(scene, cam); } };
}
window.MagyCam = { init, mark };
