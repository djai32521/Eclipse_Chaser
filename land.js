/* land.js — 관측지의 하늘과 땅. 해·금성·목성·수성의 높이와 방향은 계산값, 지형은 게임용 */
import * as THREE from "three"; import { planet, PLANETS } from "./astro.js";
const D = Math.PI / 180, MIX = (a, b, k) => a.clone().lerp(b, k), C = (s) => new THREE.Color(s);
const SKY = `precision highp float;varying vec3 d;uniform vec3 S,Z,H,G;uniform float K,Cl,F,uT;uniform vec4 P[3];
float h(vec2 p){vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 v=normalize(d);float e=max(v.y,0.);vec3 c=mix(H,Z,pow(smoothstep(0.,.75,e),.55));c=mix(c,G,K*exp(-e*9.)*.95);float a=acos(clamp(dot(v,S),-1.,1.));
c+=vec3(1.,.85,.6)*F*(.55*exp(-a*7.)+.25*exp(-a*2.2));float cl=smoothstep(.62-.5*Cl,1.,n(v.xz/(v.y+.12)*1.3+uT*.05)*.6+n(v.xz/(v.y+.12)*3.1+uT*.08)*.4)*Cl;c=mix(c,mix(H*1.08,G*.35,K),cl*.75);
float sun=smoothstep(.0135,.0115,a);vec3 sc=mix(vec3(0.),vec3(1.,.98,.9),step(.002,F));c+=vec3(1.,.95,.85)*K*(.0016/(a*a+.0012))*.55*(1.-cl*.8);c=mix(c,sc,sun);c+=vec3(1.,.95,.8)*F*exp(-a*30.)*.9;
for(int i=0;i<3;i++){float q=acos(clamp(dot(v,P[i].xyz),-1.,1.));c+=vec3(1.,.98,.92)*K*P[i].w*(1.-cl)*(smoothstep(.0055,.001,q)+.25*exp(-q*170.));}gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
const STY = { lava: ["#3f4238", "#586246", 1], tundra: ["#8b8a72", "#f0f4f6", 2.6], green: ["#4f7040", "#7f9a58", 0.8], wheat: ["#c7a45a", "#8d7a45", 1.1], olive: ["#7f8a4d", "#b8a26c", 0.9], sea: ["#244c62", "#244c62", 0] };
export class Land {
  constructor() {
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(60, 1, 0.1, 3000); this.u = { S: { value: new THREE.Vector3() }, Z: { value: C("#3f7fc0") }, H: { value: C("#bcd8ea") }, G: { value: C("#ff9348") }, K: { value: 0 }, Cl: { value: 0 }, F: { value: 1 }, uT: { value: 0 }, P: { value: [0, 1, 2].map(() => new THREE.Vector4(0, -1, 0, 0)) } };
    const s = new THREE.Mesh(new THREE.SphereGeometry(2000, 48, 32), new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: SKY })); this.scene.add(s);
    this.hemi = new THREE.HemisphereLight("#cfe4ff", "#7a705c", 2); this.sun = new THREE.DirectionalLight("#ffe9c8", 3); this.scene.add(this.hemi, this.sun); this.scene.fog = new THREE.Fog("#bcd8ea", 60, 900); this.g = new THREE.Group(); this.scene.add(this.g); this.pan = this.tilt = 0;
  }
  dir(alt, daz) { return new THREE.Vector3(Math.cos(alt * D) * Math.sin(daz * D), Math.sin(alt * D), -Math.cos(alt * D) * Math.cos(daz * D)); }
  build(site, c, high) {
    this.g.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); this.g.clear(); this.pan = this.tilt = 0; this.alt = c.alt; this.u.S.value.copy(this.dir(c.alt, 0)); const [a, b, amp] = STY[site.land], A = C(a), Bc = C(b), sn = (x, z) => Math.sin(x * 0.021 + 1.7) * Math.cos(z * 0.017) + 0.5 * Math.sin(x * 0.053 + z * 0.031) + 0.25 * Math.sin(x * 0.13 - z * 0.11);
    this.pl = {}; Object.keys(PLANETS).forEach((k, i) => { const p = site.fake ? { alt: -9, daz: 0 } : planet(k, c); this.pl[k] = this.dir(p.alt, p.daz); this.pl[k].up = p.alt > 1; this.u.P.value[i].set(...this.pl[k].toArray(), p.alt > 1 ? PLANETS[k][2] : 0); });
    const add = (geo, col, x, y, z, o = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: col, flatShading: true, ...o })); m.position.set(x, y, z); this.g.add(m); return m; }, coast = site.coast || site.sea;
    const water = add(new THREE.PlaneGeometry(4000, 3000), "#2a5f7d", 0, site.sea ? -9 : -7, -1300); water.rotation.x = -Math.PI / 2;
    if (!site.sea) { const G = new THREE.PlaneGeometry(1500, 900, 110, 70); G.rotateX(-Math.PI / 2); const p = G.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 440, d = Math.hypot(x, z), f = Math.min(1, d / 160); let y = -1.7 + sn(x, z) * 3.5 * amp * f; if (coast) y -= Math.max(0, -z - 60) * 0.16 - (Math.abs(x) > 260 ? Math.min(60, (Math.abs(x) - 260) * 0.2) : 0); if (site.land === "tundra") y += Math.max(0, -z - 260) * 0.16 * (0.6 + 0.6 * Math.abs(Math.sin(x * 0.013 + 2))); if (site.ridge && !high) y += Math.max(0, -z - 170) * 0.13 * (1 + 0.25 * Math.sin(x * 0.01)); p.setXYZ(i, x, y, z); const k = MIX(A, Bc, Math.max(0, Math.min(1, 0.5 + sn(x * 1.7, z * 1.3) * 0.35 + (site.land === "tundra" ? (y - 14) * 0.05 : 0)))); col.set([k.r, k.g, k.b], i * 3); } G.setAttribute("color", new THREE.BufferAttribute(col, 3)); G.computeVertexNormals(); add(G, "#fff", 0, 0, 0, { vertexColors: true }); }
    else { for (const x of [-7, -3.5, 0, 3.5, 7]) add(new THREE.CylinderGeometry(0.05, 0.05, 1.3), "#e9eef0", x, -1.1, -6); for (const y of [-0.5, -1]) { const m = add(new THREE.CylinderGeometry(0.05, 0.05, 24), "#e9eef0", 0, y, -6); m.rotation.z = Math.PI / 2; } add(new THREE.BoxGeometry(30, 0.2, 8), "#8f6b48", 0, -1.85, -3); }
    if (site.land === "green") { add(new THREE.CylinderGeometry(3, 4.2, 26, 12), "#f4efe2", 46, 6, -110); add(new THREE.CylinderGeometry(2.4, 2.4, 4, 12), "#c43d2a", 46, 21, -110); }
    if (site.land === "olive") for (const [x, z] of [[14, -34], [22, -50], [-20, -46], [34, -44], [-34, -60]]) { add(new THREE.CylinderGeometry(0.3, 0.5, 4), "#5d4a33", x, -1, z); add(new THREE.IcosahedronGeometry(3, 1), "#6d7c48", x, 2.4, z); }
    if (site.land === "tundra") for (const [x, z, s] of [[60, -150, 9], [-80, -190, 14]]) add(new THREE.IcosahedronGeometry(s, 0), "#dcecf4", x, -4, z);
    // 삼각대와 카메라, 안경을 쓴 구경꾼
    const bk = "#1b1f26", tx = 1.05; for (const [x, z] of [[-0.35, 0.2], [0.35, 0.2], [0, -0.4]]) { const m = add(new THREE.CylinderGeometry(0.03, 0.03, 1.5), bk, tx + x * 0.6, -1.15, -4 + z * 0.6); m.rotation.z = x * 0.7; m.rotation.x = -z * 0.7; } const cam = add(new THREE.BoxGeometry(0.42, 0.3, 0.3), bk, tx, -0.36, -4), le = add(new THREE.CylinderGeometry(0.12, 0.16, 0.8, 14), "#e9e4d8", tx, -0.3 + 0.35 * Math.sin(c.alt * D), -4.45); le.rotation.x = -Math.PI / 2 + c.alt * D; void cam;
    for (const [x, z, s, cl] of [[2.6, -7, 1, "#c4552f"], [3.3, -7.4, 0.8, "#2f6f8c"], [-2.7, -9, 1.05, "#7a5a8c"]]) { add(new THREE.CapsuleGeometry(0.24 * s, 0.75 * s, 4, 10), cl, x, -1.05, z); add(new THREE.SphereGeometry(0.19 * s, 14, 10), "#d9a77c", x, -0.22 + (s - 1) * 0.5, z); }
  }
  /* 해가 화면의 (nx, ny) 자리에 오도록 카메라를 돌린다 */
  draw(r, x, y, w, h, s) {
    const u = this.u, k = s.dark, c = this.cam, H = r.domElement.clientHeight, low = Math.max(0, 1 - this.alt / 20), day = 1 - k; u.K.value = k; u.F.value = Math.max(0, day) * (s.sun ?? 1); u.Cl.value = s.cloud; u.uT.value = s.t;
    u.Z.value.copy(MIX(MIX(C("#2f6cae"), C("#4a6fa0"), low), C("#070d22"), Math.pow(k, 0.8))); u.H.value.copy(MIX(MIX(C("#b9d6ea"), C("#f0c793"), low), C("#1c2647"), Math.pow(k, 0.9))); this.scene.fog.color.copy(MIX(u.H.value, u.G.value, k * 0.45)); this.hemi.intensity = 0.28 + 1.9 * day; this.hemi.color.copy(MIX(C("#dfeaf6"), C("#6c7fc0"), k)); this.sun.intensity = 2.8 * day * (1 - s.cloud * 0.6); this.sun.position.copy(u.S.value).multiplyScalar(100);
    c.aspect = w / h; c.fov = s.fov; const t = Math.tan((s.fov * D) / 2), yaw = Math.atan(s.nx * t * c.aspect), pit = this.alt * D - Math.atan(s.ny * t); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.rotation.order = "YXZ"; c.rotation.y = yaw + this.pan * D; c.rotation.x = pit + this.tilt * D; c.rotation.z = s.roll || 0; c.updateProjectionMatrix(); c.updateMatrixWorld();
    r.setScissorTest(true); r.setViewport(x, H - y - h, w, h); r.setScissor(x, H - y - h, w, h); r.render(this.scene, c); r.setScissorTest(false); this.box = [x, y, w, h];
  }
  screen(v) { const p = v.clone().multiplyScalar(500); const q = p.clone().applyMatrix4(this.cam.matrixWorldInverse); if (q.z > 0) return null; p.project(this.cam); const [x, y, w, h] = this.box; return [x + ((p.x + 1) / 2) * w, y + ((1 - p.y) / 2) * h]; }
}
