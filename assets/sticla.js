/* Magy Production — tranziția „Magy Sticla”: triunghiul de sticlă din logo trece prin fața filmului, iar prin el se vede filmul următor.
   Aceleași calcule de raze ca în tranziția pentru DaVinci Resolve, făcute pe placa video, doar cât ține trecerea.
   Magy.sticla(canvas) → Promise cu { deseneaza(p, sens, sursa, opacitate, cât se mișcă), curata() } sau null, dacă placa video nu duce. */
(() => {
const M = window.Magy; if (!M) return;
const VS = `#version 300 es
void main(){ gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }`;
/* fețele triunghiului șlefuit: normala și distanța față de centru, în proporțiile logo-ului */
const FETE = [[0,0,-1,.25],[0,0,1,.25],[0,-1,0,.3333],[.9122,.4096,0,.2731],[-.9122,.4096,0,.2731],[0,-.7071,-.7071,.338],[.645,.2896,-.7071,.2954],[-.645,.2896,-.7071,.2954],
  [0,-.7071,.7071,.338],[.645,.2896,.7071,.2954],[-.645,.2896,.7071,.2954],[0,1,0,.605],[.8033,-.5956,0,.518],[-.8033,-.5956,0,.518]];
const n = x => { const s = String(x); return /[.e]/.test(s) ? s : s + "."; }, fete = f => FETE.map(p => `${f}(vec3(${p.slice(0, 3).map(n)}),${n(p[3])})`).join("\n  ");
const FS = `#version 300 es
precision highp float;
uniform vec2 R, K; uniform mat3 A, B; uniform vec3 a, b; uniform vec4 S; uniform int N; uniform sampler2D T;   // S: cât mai e sticlă, umbra, opacitatea, zgomotul
out vec4 C;
float lin(float x, float y, float v){ float t = clamp((v - x) / (y - x), 0., 1.); return t * t * (3. - 2. * t); }
float fre(float c, float n){ float r = (1. - n) / (1. + n), m = 1. - c; r *= r; return r + (1. - r) * m * m * m * m * m; }
#define IN(m, h) v = dot(m, d); q = (h - dot(m, o)) / v; if (v < 0.){ if (q > t){ t = q; k = m; } } else u = min(u, q);
#define EX(m, h) v = dot(m, d); if (v > 1e-5){ q = (h - dot(m, o)) / v; if (q < t){ t = q; k = m; } }
bool intra(vec3 o, vec3 d, out float t, out vec3 k){
  float v, q, u = 1e6; t = -1e6; k = vec3(0);
  ${fete("IN")}
  if (t > u || u < 0.){ t = u < -9e5 ? 9. : t - u; return false; }
  return true;
}
void iese(vec3 o, vec3 d, out float t, out vec3 k){
  float v, q; t = 1e6; k = vec3(0, 0, 1);
  ${fete("EX")}
  t = max(t, 0.);
}
float prin(inout vec3 o, inout vec3 d, float t, vec3 k, float n){       // drumul prin sticlă pentru o culoare; întoarce câtă lumină trece
  float c = -dot(k, d), e = 1. / n, s = 1. - e * e * (1. - c * c), w = 1. - fre(c, n);
  o += d * t; d = normalize(e * d + (e * c - sqrt(s)) * k);
  for (int j = 0; j < 5; j++){
    iese(o, d, t, k); o += d * t; c = dot(k, d); s = 1. - n * n * (1. - c * c);
    if (s > 0.){ s = sqrt(s); d = normalize(n * d + (s - n * c) * k); return w * (1. - fre(s, n)); }
    d -= 2. * c * k; w *= .97;
  }
  return w;
}
vec3 studio(vec3 d){                                                  // luminile din studio, văzute doar ca reflexii
  float a = lin(.8, .93, dot(d, vec3(-.485, .728, -.485))) * 7., b = lin(.16, .08, abs(d.x - .74)) * lin(.85, .55, abs(d.y)) * 5.,
        c = lin(.2, .1, abs(d.x + .8)) * lin(.8, .4, abs(d.y + .15)) * 4., e = lin(.1, .05, abs(d.y - .55)) * lin(.75, .35, abs(d.x)) * 5.;
  return vec3(.02 + a + b + .18 * c + e, .025 + .96 * a + .6 * b + .4 * c + .97 * e, .035 + .9 * a + .28 * b + c + e);
}
void main(){
  float m = min(R.x, R.y), z = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))) + S.w), inv = 1. / float(N);
  vec3 mij = (a + b) * .5, c0 = normalize(vec3((gl_FragCoord.xy - .5 * R) / m, 1.4));
  if (length(mij - c0 * dot(mij, c0)) > 1.7){ C = vec4(0); return; }                 // departe de sticlă: nimic de calculat
  vec4 tot = vec4(0);
  for (int i = 0; i < N; i++){
    float f = (float(i) + z) * inv; vec2 px = floor(gl_FragCoord.xy) + vec2((float(i) + .5) * inv, fract(.618034 * float(i + 1)));
    vec2 e2 = (px - .5 * R) / m; mat3 P = A + (B - A) * f; vec3 c = a + (b - a) * f, w = normalize(vec3(e2, 1.4)), o = -c * P, d = w * P, k; float t;
    if (!intra(o, d, t, k)){ tot.a += .42 * exp(-5.5 * t) * S.y; continue; }          // pe lângă: filmul de acum, cu o umbră fină
    float g = -dot(k, d); vec3 l = P * (d + 2. * g * k), cul = fre(g, 1.6) * S.x * studio(l);
    for (int q = 0; q < 3; q++){
      vec3 o1 = o, d1 = d; float L = prin(o1, d1, t, k, 1.6 + (float(q - 1) + f - .5) * .03), v; vec3 e = P * d1, s = P * o1 + c;
      if (e.z > .08){ float zb = c.z + 1.9, h = (zb - s.z) / e.z; vec2 X = mix(e2, (s.xy + e.xy * h) * 1.4 / zb, S.x); v = texture(T, .5 + X * K)[q] * mix(1., L * 1.1, S.x); }
      else v = .16 * L * S.x * studio(e)[q];
      cul[q] += v;
    }
    tot += vec4(min(cul, 1.6), 1);
  }
  tot *= inv; C = vec4(min(tot.rgb, tot.a), tot.a) * S.z;
}`;
const sat = x => Math.max(0, Math.min(1, x)), trece = (a, b, x) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/* unde e sticla la momentul p (0…1); `plin` = cât de aproape ajunge camera, ca sticla să umple și ecranele înguste */
function poz(p, lat, sens, plin){
  const q = sat(p / .58), i = 1 - (1 - q) ** 3, r = sat((p - .4) / .6), z = r * r * (1.6 - .6 * r), u = sat(p / .8), g = (1 - u) ** 2 * (1 + .6 * u);
  const d = Math.exp(Math.log(4.4 + (1.72 - 4.4) * i) * (1 - z) + Math.log(plin) * z), yaw = sens * 1.25 * g, pit = -.52 * g, rol = -Math.PI / 2 - sens * 2.3 * g;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), cr = Math.cos(rol), sr = Math.sin(rol);
  return { m: [cy * cr + sy * sp * sr, cp * sr, -sy * cr + cy * sp * sr, -cy * sr + sy * sp * cr, cp * cr, sy * sr + cy * sp * cr, sy * cp, -sp, cy * cp],
           t: [-sens * (lat * 4.4 / 1.4 + .85) * (1 - i) + .121 * z, .42 * (1 - i) ** 2, d] };
}
/* cât poate placa video: milioane de probe pe cadru și mărimea maximă, în milioane de pixeli */
const TREPTE = [[3, .32], [4, .55], [4, 1.05], [6, 1.6], [8, 2.3]];

M.sticla = async canvas => {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }); if (!gl) return null;
  const pr = gl.createProgram(), par = gl.getExtension("KHR_parallel_shader_compile");
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); }); gl.linkProgram(pr);
  if (par) while (!gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)){ if (gl.isContextLost()) return null; await new Promise(r => setTimeout(r, 60)); }     // compilarea nu oprește pagina
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)){ console.warn("sticla:", gl.getAttachedShaders(pr).map(s => gl.getShaderInfoLog(s)).join(" ").slice(0, 400)); return null; }
  const U = k => gl.getUniformLocation(pr, k), u = {}; "R K A B a b S N T".split(" ").forEach(k => { u[k] = U(k); });
  gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray()); gl.uniform1i(u.T, 0);
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 20, 24, 255]));
  let ns = 4, fa = 16 / 9, sus = null, cand = -1, k = 0;
  const cadru = (p, sens, W, H, opac = 1, misc = 1) => {                  // misc: urma de mișcare, 0 = sticla stă pe loc
    const m = Math.min(W, H), lat = .5 * W / m, plin = .44 * Math.min(1, 1.9 * m / Math.max(W, H)), dp = .012 * misc * trece(0, .04, p) * trece(1, .96, p), x = poz(sat(p - dp), lat, sens, plin), y = poz(sat(p + dp), lat, sens, plin);
    const fw = W / H > fa ? W : H * fa, ap = 1 - trece(.86, .985, p); k = misc ? (k + .381966) % 1 : .5;
    gl.viewport(0, 0, W, H); gl.uniform2f(u.R, W, H); gl.uniform2f(u.K, m / fw, -m * fa / fw); gl.uniform1i(u.N, ns); gl.uniform4f(u.S, ap, trece(0, .12, p) * trece(1, .85, p), opac, k);
    gl.uniformMatrix3fv(u.A, false, x.m); gl.uniformMatrix3fv(u.B, false, y.m); gl.uniform3fv(u.a, x.t); gl.uniform3fv(u.b, y.t); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  /* o probă scurtă, în pauză: alege treapta pe care placa video o duce în cel mult 6 ms pe cadru */
  const proba = (w, h, s) => { canvas.width = w; canvas.height = h; ns = s; const px = new Uint8Array(4); let bun = 1e9; for (let i = 0; i < 3; i++){ const t = performance.now(); cadru(.62, 1, w, h); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); bun = Math.min(bun, performance.now() - t); } return Math.max(bun, .1) / (w * h * s / 1e6); };
  let ms = proba(320, 180, 6); if (ms < 6) ms = proba(640, 360, 12);
  let treapta = TREPTE.length - 1; while (treapta > 0 && TREPTE[treapta][0] * TREPTE[treapta][1] * ms > 6) treapta--;
  if (TREPTE[0][0] * TREPTE[0][1] * ms > 22){ gl.getExtension("WEBGL_lose_context")?.loseContext(); return null; }                  // prea încet și pe treapta cea mai mică
  const api = {
    ms, get treapta(){ return treapta; }, coboara(){ return treapta > 0 ? (treapta--, true) : false; },
    masoara(){ const r = canvas.parentElement.getBoundingClientRect(), [s, mp] = TREPTE[treapta], d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(mp * 1e6 / (r.width * r.height))), w = Math.round(r.width * d), h = Math.round(r.height * d); ns = s; if (canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h; } },
    deseneaza(p, sens, sursa, opac, misc){
      const film = sursa.tagName === "VIDEO", t = film ? sursa.currentTime : 0;
      if (sursa !== sus || t !== cand){ try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sursa); fa = film ? sursa.videoWidth / sursa.videoHeight : sursa.naturalWidth / sursa.naturalHeight; sus = sursa; cand = t; } catch (e) { return false; } }
      cadru(p, sens, canvas.width, canvas.height, opac, misc); return !gl.isContextLost();
    },
    curata(){ gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
  };
  canvas.width = canvas.height = 2; return api;
};
})();
