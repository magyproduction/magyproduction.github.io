/* Logo-ul din metal de pe /personal/. personal.js mișcă `state` după scroll; aici doar se desenează.
   Trei piese: două bare de pauză și un triunghi de play. Întors, triunghiul devine fereastra prin care se vede filmul. */
import * as THREE from "three";
import { studioEnv } from "./rig.js";

const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = t => t * t * (3 - 2 * t);
const V2 = (x, y) => new THREE.Vector2(x, y);
/* poligon cu colțurile rotunjite */
function poly(pts, r){
  const s = new THREE.Shape(), n = pts.length;
  pts.forEach((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], u = a.clone().sub(p).normalize(), v = b.clone().sub(p).normalize(), k = r / Math.tan(Math.acos(clamp(u.dot(v), -1, 1)) / 2);
    const A = p.clone().addScaledVector(u, k), B = p.clone().addScaledVector(v, k), c = p.clone().addScaledVector(u.clone().add(v).normalize(), Math.hypot(k, r));
    const a0 = Math.atan2(A.y - c.y, A.x - c.x), a1 = Math.atan2(B.y - c.y, B.x - c.x); i ? s.lineTo(A.x, A.y) : s.moveTo(A.x, A.y); s.absarc(c.x, c.y, r, a0, a1, u.x * v.y - u.y * v.x > 0); });
  s.closePath(); return s;
}
/* desenul din logo: 110 x 90, aceleași cote ca în assets/logo.svg */
const K = .2, P = (x, y) => V2((x - 55) * K, (45 - y) * K), D = 4.6, B = .26, R = .5;
const BAR = x => [P(x, 0), P(x, 90), P(x + 23, 90), P(x + 23, 0)];
const TRI = [P(27.1, 0), P(55, 62.1), P(82.9, 0)];

export function mark({ canvas, video, lite = false }){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, .05, 400), root = new THREE.Group(); scene.add(root);
  scene.environment = studioEnv(renderer);
  /* metal șlefuit: linii fine pe verticală, doar în rugozitate */
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d"); g.fillStyle = "#a6a6a6"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++){ const v = 128 + Math.random() * 84 | 0, x = Math.random() * 512, y = Math.random() * 512, h = 80 + Math.random() * 300, w = .6 + Math.random() * 1.2; g.fillStyle = `rgba(${v},${v},${v},.2)`; g.fillRect(x, y, w, h); g.fillRect(x, y - 512, w, h); }   // se repetă fără îmbinare
  const rough = new THREE.CanvasTexture(c); rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(.14, .06); rough.anisotropy = 8;
  const metal = new THREE.MeshPhysicalMaterial({ color: 0xa9acb4, metalness: 1, roughness: .46, roughnessMap: rough, anisotropy: .55, anisotropyRotation: 0, clearcoat: .35, clearcoatRoughness: .16 });
  const solid = pts => { const e = new THREE.ExtrudeGeometry(poly(pts, R), { depth: D - 2 * B, bevelEnabled: true, bevelThickness: B, bevelSize: B, bevelOffset: -B, bevelSegments: lite ? 4 : 7, curveSegments: lite ? 8 : 16 }); e.translate(0, 0, -D / 2 + B); return e; };
  const barL = new THREE.Mesh(solid(BAR(0)), metal), barR = new THREE.Mesh(solid(BAR(87)), metal), tri = new THREE.Group(); root.add(barL, barR, tri);
  /* centrul cercului înscris: punctul prin care intrăm în film */
  const [a, b, d] = TRI, la = b.distanceTo(d), lb = a.distanceTo(d), ld = a.distanceTo(b), per = la + lb + ld;
  const inc = V2((a.x * la + b.x * lb + d.x * ld) / per, (a.y * la + b.y * lb + d.y * ld) / per), rin = Math.abs((b.x - a.x) * (d.y - a.y) - (d.x - a.x) * (b.y - a.y)) / per;
  const T = TRI.map(p => p.clone().sub(inc)); tri.add(new THREE.Mesh(solid(T), metal));
  const tex = new THREE.VideoTexture(video); tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.colorSpace = THREE.NoColorSpace;
  const win = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { map: { value: tex }, size: { value: V2(1, 1) }, fit: { value: V2(1, 1) }, k: { value: 0 } },
    vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform sampler2D map;uniform vec2 size,fit;uniform float k;void main(){vec2 u=(gl_FragCoord.xy/size-.5)*fit+.5;gl_FragColor=vec4(texture2D(map,u).rgb,k);}" });
  const f = (rin - B) / rin, face = new THREE.Mesh(new THREE.ShapeGeometry(poly(T.map(p => p.clone().multiplyScalar(f)), R - B), 16), win); face.position.z = D / 2 + .012; tri.add(face);

  const key = new THREE.SpotLight(0xffffff, 5200, 0, .5, .9, 1.7); key.position.set(-24, 30, 44); scene.add(key);
  const rim = new THREE.SpotLight(0xdfe8ff, 4200, 0, .5, .8, 1.7); rim.position.set(30, 12, -30); scene.add(rim);

  const state = { ry: 0, rx: 0, x: 0, y: 0, dist: 78, split: 0, play: 0, win: 0, dive: 0, light: 0, px: 0, py: 0 };
  let W = 1, H = 1, dirty = true, on = false, raf = 0, lastT = -1, ptx = 0, pty = 0;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.75 : 2)); renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix(); renderer.getDrawingBufferSize(win.uniforms.size.value); const r = W / H / (16 / 9); win.uniforms.fit.value.set(Math.min(1, r), Math.min(1, 1 / r)); dirty = true; };
  function pose(){
    const s = state, still = 1 - s.play, tan = Math.tan(cam.fov * Math.PI / 360), half = tan * s.dist * W / H;
    root.rotation.set(s.rx + s.py * .07 * (1 - s.dive), s.ry + s.px * .14 * (1 - s.dive), 0); root.position.set(s.x, s.y, 0);
    const out = s.split * (half + 6); barL.position.x = -out; barR.position.x = out; barL.rotation.y = -s.split * 1.5; barR.rotation.y = s.split * 1.5; barL.visible = barR.visible = s.split < .995;
    tri.position.set(inc.x * still - 3.25 * s.play * (1 - s.dive), inc.y * still, 0); tri.rotation.set(0, Math.PI * 2 * smooth(clamp(s.play * 1.02)), Math.PI / 2 * smooth(s.play)); tri.scale.setScalar(1 + .25 * s.play);
    win.uniforms.k.value = s.win; face.visible = s.win > .002;
    scene.environmentIntensity = s.light * 1.15; key.intensity = 5200 * s.light; rim.intensity = 4200 * s.light;
    /* zoom constant perceput, până când fereastra acoperă tot ecranul */
    const r = rin * f * 1.25 * .96, near = r / (tan * Math.hypot(1, W / H)), z = D / 2 * 1.25, dist = Math.exp(mix(Math.log(s.dist - z), Math.log(near), s.dive)) + z;
    cam.position.set(mix(0, root.position.x, s.dive), mix(0, root.position.y, s.dive), dist);
  }
  function frame(){
    raf = on ? requestAnimationFrame(frame) : 0;
    state.px += (ptx - state.px) * .06; state.py += (pty - state.py) * .06; if (Math.abs(ptx - state.px) + Math.abs(pty - state.py) > .002) dirty = true;
    if (state.win > 0 && video.currentTime !== lastT){ lastT = video.currentTime; dirty = true; }
    if (!dirty) return; dirty = false; pose(); renderer.render(scene, cam);
  }
  resize(); new ResizeObserver(resize).observe(canvas);
  /* materialele se compilează înainte de primul cadru, fără să blocheze pagina */
  const ready = Promise.race([renderer.compileAsync(scene, cam).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
  return { state, ready, touch(){ dirty = true; }, resize, renderer, pointer(x, y){ ptx = x; pty = y; }, start(){ if (!on){ on = true; dirty = true; raf = requestAnimationFrame(frame); } }, stop(){ on = false; cancelAnimationFrame(raf); }, snap(){ pose(); renderer.render(scene, cam); } };
}
