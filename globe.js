/* globe.js — 달 그림자가 지나가는 3D 지구. 그림자의 위치와 크기는 화소마다 베셀 요소로 계산한다 */
import * as THREE from "three"; import { LAND, LAND_HI } from "./coast.js"; import { shadow, PATH } from "./astro.js";
const R = Math.PI / 180, BOX = [-60, 20, 34, 84];
function trace(g, rings, k, fx, fy) { g.beginPath(); for (const r of rings) { let x = r[0], y = r[1]; g.moveTo(fx(x / k), fy(y / k)); for (let i = 2; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; g.lineTo(fx(x / k), fy(y / k)); } g.closePath(); } }
const ice = (g, w, h, x, y) => { g.save(); g.clip("evenodd"); g.fillStyle = "#e4edf0"; g.beginPath(); [[-73, 78], [-60, 76.3], [-54, 73], [-50, 69], [-47.5, 64], [-44, 61.4], [-41, 64.5], [-33, 68.6], [-27.5, 70.3], [-28, 73], [-22.5, 76], [-22, 80], [-32, 82.6], [-60, 81.5]].forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](x(a), y(b))); g.fill(); g.restore(); };
function tex(w, h, box, rings, k, path) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), x = (v) => ((v - box[0]) / (box[1] - box[0])) * w, y = (v) => ((box[3] - v) / (box[3] - box[2])) * h;
  g.fillStyle = "#123a5c"; g.fillRect(0, 0, w, h); trace(g, rings, k, x, y); g.fillStyle = "#6f8a5a"; g.fill("evenodd"); trace(g, rings, k, x, y); ice(g, w, h, x, y); trace(g, rings, k, x, y); g.strokeStyle = "#cfe0cf"; g.lineWidth = path ? 1.6 : 1; g.stroke();
  if (path) { g.beginPath(); PATH.forEach((p, i) => g[i ? "lineTo" : "moveTo"](x(p.n[1]), y(p.n[0]))); [...PATH].reverse().forEach((p) => g.lineTo(x(p.s[1]), y(p.s[0]))); g.closePath(); g.fillStyle = "#ffb0573a"; g.fill(); g.strokeStyle = "#ffb057"; g.lineWidth = 3; g.stroke(); g.beginPath(); PATH.forEach((p, i) => g[i ? "lineTo" : "moveTo"](x(p.c[1]), y(p.c[0]))); g.setLineDash([14, 9]); g.strokeStyle = "#fff2d8"; g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t;
}
const FS = `precision highp float;varying vec3 p;uniform sampler2D A,B;uniform vec3 S;uniform vec2 X;uniform float L1,L2;varying vec3 vn;
void main(){vec3 n=normalize(p);float la=asin(n.y),lo=atan(-n.z,n.x);vec2 u=vec2(lo/6.2831853+.5,la/3.1415927+.5);vec3 c=texture2D(A,u).rgb;vec2 b=vec2((degrees(lo)+60.)/80.,(degrees(la)-34.)/50.);
if(b.x>.004&&b.x<.996&&b.y>.004&&b.y<.996)c=texture2D(B,b).rgb;
float u1=atan(.99664719*tan(la)),su=.99664719*sin(u1),cu=cos(u1),H=S.x+lo;float xi=cu*sin(H),et=su*cos(S.y)-cu*cos(H)*sin(S.y),ze=su*sin(S.y)+cu*cos(H)*cos(S.y);
float m=distance(vec2(xi,et),X),a=L1-ze*.0046141,k=-(L2-ze*.0045911);float day=smoothstep(-.06,.22,ze);
float pen=clamp((a-m)/(a-k),0.,1.),um=1.-smoothstep(k*.85,k*1.1,m);float lit=mix(.13,1.,day)*(1.-.72*pow(pen,1.7));lit*=mix(1.,.12,um*step(0.,ze));
c=c*lit+vec3(1.,.55,.2)*.45*smoothstep(.006,0.,abs(m-k*1.05))*step(0.,ze);float rim=pow(1.-max(0.,normalize(vn).z),3.);c+=vec3(.25,.5,.85)*rim*.6;gl_FragColor=vec4(c,1.);}`;
export class Globe {
  constructor() {
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 20); const s = shadow(17.75);
    this.u = { A: { value: tex(1024, 512, [-180, 180, -90, 90], LAND, 10) }, B: { value: tex(2048, 1600, BOX, LAND_HI, 50, true) }, S: { value: new THREE.Vector3() }, X: { value: new THREE.Vector2() }, L1: { value: s.l1 }, L2: { value: s.l2 } };
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: "varying vec3 p,vn;void main(){p=position;vn=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: FS })));
    this.lat = 56; this.lon = -14; this.dist = 2.75; this.time(17.6);
  }
  time(ut) { const s = shadow(ut); this.ut = ut; this.u.S.value.set(s.mu, s.d, 0); this.u.X.value.set(s.x, s.y); this.u.L1.value = s.l1; this.u.L2.value = s.l2; }
  pos(lat, lon, r = 1) { const a = lat * R, b = lon * R; return new THREE.Vector3(Math.cos(a) * Math.cos(b) * r, Math.sin(a) * r, -Math.cos(a) * Math.sin(b) * r); }
  drag(dx, dy) { this.lon -= dx * 0.16; this.lat = Math.max(-20, Math.min(85, this.lat + dy * 0.16)); }
  draw(r, x, y, w, h, shift = 0) { const H = r.domElement.clientHeight; shift ? this.cam.setViewOffset(w, h, -shift, 0, w, h) : this.cam.clearViewOffset(); this.cam.aspect = w / h; this.cam.fov = w < h ? 40 : 32; this.cam.position.copy(this.pos(this.lat, this.lon, this.dist)); this.cam.lookAt(0, 0, 0); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); r.setScissorTest(true); r.setViewport(x, H - y - h, w, h); r.setScissor(x, H - y - h, w, h); r.render(this.scene, this.cam); r.setScissorTest(false); this.box = [x, y, w, h]; }
  /* 핀의 화면 위치. 지구 뒤쪽이면 null */
  screen(lat, lon) { const v = this.pos(lat, lon); if (v.dot(this.cam.position) < 1.02) return null; v.project(this.cam); const [x, y, w, h] = this.box; return [x + ((v.x + 1) / 2) * w, y + ((1 - v.y) / 2) * h]; }
}
