/* Unealtă, nu ajunge pe site: calculează pe placa video cât cer se vede din fiecare punct din jurul rig-ului și întoarce volumul pentru assets/rig-ao.gz. */
import * as THREE from "three";
import { buildRig, AO_BOX } from "./rig.js";
export async function bake(N = 256){
  const [nx, ny, nz] = AO_BOX.size.map(v => v / AO_BOX.cell), total = nx * ny * nz, S = Math.ceil(Math.sqrt(total));
  const R = new THREE.WebGLRenderer({ antialias: false }), gl = R.getContext(); gl.getExtension("EXT_color_buffer_float"); gl.getExtension("EXT_float_blend"); R.autoClear = false;
  const rig = buildRig({ screenMap: null }), scene = new THREE.Scene(); scene.add(rig.root); rig.screen.visible = false;
  rig.root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.solid) o.visible = false; });
  scene.overrideMaterial = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: "varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}", fragmentShader: "varying float d;void main(){gl_FragColor=vec4(d);}" });
  const c = new THREE.Vector3(...AO_BOX.min).addScaledVector(new THREE.Vector3(...AO_BOX.size), .5), rad = 36, cam = new THREE.OrthographicCamera(-rad, rad, rad, -rad, 1, 200);
  const depth = new THREE.WebGLRenderTarget(2048, 2048, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), acc = new THREE.WebGLRenderTarget(S, S, { type: THREE.FloatType, depthBuffer: false });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { t: { value: depth.texture }, vp: { value: new THREE.Matrix4() }, vm: { value: new THREE.Matrix4() }, w: { value: new THREE.Vector3() } }, vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `uniform sampler2D t;uniform mat4 vp,vm;uniform vec3 w;void main(){int i=int(gl_FragCoord.y)*${S}+int(gl_FragCoord.x);if(i>=${total}){discard;}
      vec3 p=vec3(${AO_BOX.min.map(v => v.toFixed(3))})+(vec3(float(i%${nx}),float((i/${nx})%${ny}),float(i/${nx * ny}))+.5)*${AO_BOX.cell.toFixed(3)};
      vec4 c=vp*vec4(p,1.);float d=-(vm*vec4(p,1.)).z,z=texture2D(t,c.xy*.5+.5).r;float v=(z<=0.||z>d-.03)?1.:0.;gl_FragColor=vec4(v,v*w);}` })), qs = new THREE.Scene(), qc = new THREE.Camera(); qs.add(q); q.frustumCulled = false;
  R.setRenderTarget(acc); R.setClearColor(0, 0); R.clear();
  for (let i = 0; i < N; i++){
    const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963, w = q.material.uniforms.w.value.set(Math.cos(a) * r, y, Math.sin(a) * r);
    cam.position.copy(c).addScaledVector(w, 90); cam.up.set(0, Math.abs(y) > .9 ? 0 : 1, Math.abs(y) > .9 ? 1 : 0); cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    R.setRenderTarget(depth); R.clear(); R.render(scene, cam); q.material.uniforms.vm.value.copy(cam.matrixWorldInverse); q.material.uniforms.vp.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    R.setRenderTarget(acc); R.render(qs, qc);
  }
  const buf = new Float32Array(S * S * 4); R.readRenderTargetPixels(acc, 0, 0, S, S, buf);
  let a = buf.subarray(0, total * 4); for (let i = 0; i < a.length; i++) a[i] /= N;
  let inside = 0; const at = (x, y, z) => (z * ny + y) * nx + x;                       // punctele din interiorul pieselor iau valoarea vecinilor
  for (let pass = 0; pass < 3; pass++){ const b = a.slice(); for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++){ const o = at(x, y, z) * 4; if (a[o] > .004) continue; if (!pass) inside++;
    let n = 0, s = [0, 0, 0, 0]; for (let dz = -1; dz < 2; dz++) for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++){ const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const p = at(X, Y, Z) * 4; if (a[p] <= .004) continue; n++; for (let k = 0; k < 4; k++) s[k] += a[p + k]; }
    if (n) for (let k = 0; k < 4; k++) b[o + k] = s[k] / n; } a = b; }
  const out = new Uint8Array(total * 4); for (let i = 0; i < total; i++){ out[i * 4] = Math.round(Math.min(1, a[i * 4]) * 255); for (let k = 1; k < 4; k++) out[i * 4 + k] = Math.max(0, Math.min(255, Math.round((a[i * 4 + k] * 2 + 1) * 127.5))); }
  R.dispose(); /* 6 biți, pe planuri, ca diferențe: se comprimă de trei ori mai bine */
  const pk = new Uint8Array(total * 4); for (let k = 0; k < 4; k++) for (let i = 0, l = 0; i < total; i++){ const v = (out[i * 4 + k] + 2) >> 2; pk[k * total + i] = v - l; l = v; }
  const gz = await new Response(new Blob([pk]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  let tris = 0; rig.root.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.count || 1); });
  return { gz, info: { nx, ny, nz, inside, gzKB: gz.byteLength >> 10, tris } };
}
window.bake = bake;
