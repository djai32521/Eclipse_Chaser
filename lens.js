/* lens.js — 망원 렌즈로 본 해. 밝기는 Espenak 노출표의 Q값(밝기 지수)을 그대로 써서, 노출을 바꾸면 실제처럼 보이는 것이 달라진다.
 * 올바른 노출 시간 t = f² / (ISO × 2^Q) → f/8, ISO 100에서 t = 0.64 / 2^Q (https://www.mreclipse.com/SEphoto/SEphoto.html)
 * 달 가장자리의 굴곡, 홍염과 코로나의 모양은 게임용으로 만든 그림이다. */
import * as THREE from "three";
export const SHUTTER = [1 / 4000, 1 / 1000, 1 / 250, 1 / 60, 1 / 15, 1 / 4], SHUT = ["1/4000", "1/1000", "1/250", "1/60", "1/15", "1/4"];
const N = 96, MAX = 22, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/* 달 가장자리: 산과 골짜기. 접촉점(va, vb)에는 깊은 골짜기를 하나 두어 마지막 빛이 한 점으로 남게 한다 */
export function limb(a, v) { const k = (v.rate || 0.00055) / 0.00055; let h = 0.0016 + 0.00055 * Math.sin(a * 23 + 1.3) + 0.0004 * Math.sin(a * 37 + 0.4) + 0.0002 * Math.sin(a * 51 + 2); for (const c of [v.va, v.vb]) { const d = wrap(a - c); h -= (h + 0.0003) * Math.exp(-(d * d) / 0.0012); } return h * k; }
/* 방향 a에서 달 밖으로 드러난 해의 두께(해 반지름 = 1) */
export function sliver(a, v, rough = true) { const b = v.M[0] * Math.cos(a) + v.M[1] * Math.sin(a), q = v.rm * v.rm - v.M[0] ** 2 - v.M[1] ** 2 + b * b; if (q < 0) return 1; const e = b + Math.sqrt(q) + (rough ? limb(a, v) : 0), near = b - Math.sqrt(q); return Math.max(0, 1 - Math.max(0, e)) + Math.max(0, Math.min(1, near)); }
export function lights(v) {
  const out = []; let area = 0, side = 0; const lead = v.lead ?? v.va;
  for (let i = 0; i < N; i++) { let s = 0, w = 0, x = 0, y = 0; for (let j = 0; j < 6; j++) { const a = ((i + j / 6) / N) * Math.PI * 2, t = sliver(a, v); if (t > 0) { s += t; const g = t; w += g; x += Math.cos(a) * g; y += Math.sin(a) * g; } } if (s > 0) { const I = Math.min(40, 2 * Math.sqrt((s / 6) * 1400)); out.push([x / w, y / w, I]); area += Math.min(1, s / 6) / N; const d = Math.abs(wrap((i / N) * Math.PI * 2 - lead)); if (d > 0.13) side += I; } }
  out.sort((a, b) => b[2] - a[2]); return { pts: out.slice(0, MAX), area, side };
}
const VS = "varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}";
const FS = `precision highp float;varying vec2 q;uniform vec2 uA,uM,uOff;uniform float uRm,uT,uFil,uCloud,uCt,uAir,uSky,uRidge,uSeed;uniform vec3 uL[${MAX}];uniform int uN;
float h(vec2 p){vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float rays(float a,float d){return .62+.75*n(vec2(a*5.+uSeed+50.,d*.7))+.45*n(vec2(a*17.+uSeed*2.+150.,d*1.6))-.22*n(vec2(a*43.+300.,d*3.));}
void main(){
 vec2 p0=(q-.5)*uA*4.3,p=p0-uOff;
 if(uAir>0.){p.y*=1.+.16*uAir;p.x+=uAir*.02*sin(p0.y*13.+uCt*5.)*n(vec2(p0.y*4.,uCt*2.));p.y+=uAir*.016*sin(p0.x*9.+uCt*4.);}
 float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0.);
 float inM=1.-smoothstep(uRm-.004,uRm+.004,length(p-uM)),inS=1.-smoothstep(.996,1.004,r);
 // 코로나: 1/100 거듭제곱으로 어두워지고, 적도 쪽 줄기가 길다
 float d=max(r-1.,.08),ray=mix(rays(a,d),rays(a-6.2831853,d),smoothstep(2.4,3.1415,a));
 float eq=mix(.62,1.35,pow(abs(cos(a-.35+uSeed*.7)),1.6));float cor=128.*pow(d/.1,-1.8)*ray*mix(1.,eq,smoothstep(.05,.9,d))*(1.-inS);
 c+=vec3(1.,.985,.96)*cor;
 // 채층과 홍염
 float pr=0.;for(int i=0;i<5;i++){float t=float(i)*1.31+uSeed+.35*sin(float(i)*4.),da=atan(sin(a-t),cos(a-t));pr=max(pr,(.05+.035*sin(float(i)*3.7))*exp(-da*da*(260.-float(i)*30.))*(.7+.6*n(vec2(a*40.,r*50.))));}
 c+=vec3(1.,.14,.24)*1500.*(1.-smoothstep(1.018,1.03,r))*(1.-inS);c+=vec3(1.,.16,.27)*900.*(1.-smoothstep(1.01+pr*.8,1.014+pr,r))*(1.-inS);
 c*=1.-inM;c+=inM*vec3(.1,.105,.125)*(.7+.5*fb(p*3.+4.)); // 지구에서 되비친 빛
 // 광구. 필터가 있으면 노출표의 ND 5.0 밝기(Q 8)
 float mu=sqrt(max(0.,1.-r*r)),ph=inS*(1.-inM)*(.45+.55*mu);
 vec3 sun=vec3(1.,.97,.9)*ph*3.e5,g=vec3(0.);float gf=0.;
 for(int i=0;i<${MAX};i++){if(i>=uN)break;vec2 e=p-uL[i].xy;float s=dot(e,e);gf+=uL[i].z*.5/(s+.004);float an=atan(e.y,e.x);g+=vec3(1.,.96,.88)*uL[i].z*(1.+1.2*pow(abs(cos(an*3.+.5)),60.))*(.5/(s+.00012)+5.*exp(-3.*sqrt(s)));}
 c+=sun+g+uSky*vec3(.55,.72,1.);
 c=mix(c,vec3(1.,.55,.16)*(ph*300.+gf*.09),uFil);
 vec2 cp=p0*.55+vec2(20.,31.)+vec2(uCt*.32,uCt*.05);float cl=uCloud*(.45+1.1*fb(cp*1.6)),tr=exp2(-2.6*cl);
 vec3 gl=vec3(.8,.85,1.)*(uSky*.6+3.*exp(-r*.8)+dot(g,vec3(.02)))*cl*(1.-uFil);c=c*tr+gl;
 c*=mix(vec3(1.),vec3(.42,.17,.05),uAir);
 c=1.-exp(-1.7*c*uT/.64);
 if(uRidge>-9.){float y=uRidge+.5*fb(vec2(p0.x*.6+3.,1.))-.25+.1*n(vec2(p0.x*14.,2.))+.16*pow(n(vec2(p0.x*5.,7.)),3.);c=mix(c,vec3(.006,.008,.014),smoothstep(y+.015,y-.015,p0.y));}
 c+=(h(q*917.+fract(uCt))-.5)*.022;gl_FragColor=vec4(pow(max(c,0.),vec3(.86)),1.);}`;
export class Lens {
  constructor(r) {
    this.r = r; this.u = { uA: { value: new THREE.Vector2(1, 1) }, uM: { value: new THREE.Vector2() }, uOff: { value: new THREE.Vector2() }, uRm: { value: 1 }, uT: { value: 0.01 }, uFil: { value: 1 }, uCloud: { value: 0 }, uCt: { value: 0 }, uAir: { value: 0 }, uSky: { value: 0 }, uRidge: { value: -10 }, uSeed: { value: 1 }, uL: { value: Array.from({ length: MAX }, () => new THREE.Vector3()) }, uN: { value: 0 } };
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VS, fragmentShader: FS, depthTest: false })); m.frustumCulled = false; this.scene.add(m);
  }
  set(v, aspect, off) { const u = this.u, L = v.L || lights(v); u.uA.value.set(aspect, 1); u.uM.value.set(...v.M); u.uOff.value.set(...(off || v.off || [0, 0])); u.uRm.value = v.rm + (L.area < 0.02 ? 0.0022 * ((v.rate || 0.00055) / 0.00055) : 0); u.uT.value = SHUTTER[v.n]; u.uFil.value = v.fil ? 1 : 0; u.uCloud.value = v.cloud || 0; u.uCt.value = v.ct || 0; u.uAir.value = v.air || 0; u.uSky.value = 0.14 + 4e4 * L.area ** 0.8 * (L.area > 0.004 ? 1 : L.area / 0.004); u.uRidge.value = v.ridge ?? -10; u.uSeed.value = v.seed ?? 1; u.uN.value = v.fil && L.area > 0.006 ? 0 : L.pts.length; L.pts.forEach((p, i) => u.uL.value[i].set(...p)); }
  /* 화면의 사각형(CSS 픽셀)에 그린다 */
  draw(v, x, y, w, h) { const r = this.r, H = r.domElement.clientHeight; this.set(v, w / h); r.setScissorTest(true); r.setViewport(x, H - y - h, w, h); r.setScissor(x, H - y - h, w, h); r.render(this.scene, this.cam); r.setScissorTest(false); }
  /* 사진 한 장: 셔터가 열린 동안의 흔들림을 여러 장 겹쳐 만든다 */
  photo(v, w, h) {
    const r = this.r, rt = new THREE.WebGLRenderTarget(w, h), bl = v.blur || 0, k = bl > 0.004 ? 9 : 1, sum = new Float32Array(w * h * 3), b = new Uint8Array(w * h * 4);
    for (let i = 0; i < k; i++) { const s = k > 1 ? i / (k - 1) - 0.5 : 0; this.set(v, w / h, [v.off[0] + bl * s, v.off[1] + bl * s * 0.35 + bl * 0.12 * Math.sin(i * 1.7)]); r.setRenderTarget(rt); r.setScissorTest(false); r.render(this.scene, this.cam); r.readRenderTargetPixels(rt, 0, 0, w, h, b); for (let j = 0, p = 0; j < b.length; j += 4) { sum[p++] += b[j]; sum[p++] += b[j + 1]; sum[p++] += b[j + 2]; } }
    r.setRenderTarget(null); rt.dispose(); const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = ((h - 1 - y) * w + x) * 3, d = (y * w + x) * 4; im.data[d] = sum[s] / k; im.data[d + 1] = sum[s + 1] / k; im.data[d + 2] = sum[s + 2] / k; im.data[d + 3] = 255; } g.putImageData(im, 0, 0); return c;
  }
}
