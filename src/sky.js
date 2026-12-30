// Sky, sun, the moon on its string, and the sea.
import { T, U, GL_COMMON } from './gfx.js';
import { heightTex } from './terrain.js';
import { HALF } from './land.js';
let beams, motes, dome, water, moon, moonMat, scene, sunMesh; const ex = {};
export const sky = ex;
export const day = { t: .32, sunLock: true }; // t: 0 midnight, .5 noon
const key = [ // time, sky top, sky horizon, sun colour, sun power, night
  [0, '#070b24', '#1c2a52', '#a8bcf4', 1.5, 1], [.2, '#0f1740', '#3a3f70', '#a8bcf4', 1.3, 1], [.25, '#3a4a8c', '#ff9a6a', '#ffb37a', 1.1, .45], [.31, '#3f86d0', '#ffd9b0', '#ffe0b0', 2.0, 0], [.42, '#2f7fd4', '#cfe8f4', '#fff4e0', 2.6, 0], [.6, '#2f7fd4', '#cfe8f4', '#fff4e0', 2.6, 0], [.7, '#3f7ac4', '#ffd29a', '#ffd9a0', 2.1, 0], [.76, '#4a3f86', '#ff7f5a', '#ffb08a', 1.6, .4], [.82, '#141a48', '#4a3f70', '#a8bcf4', 1.3, 1], [1, '#070b24', '#1c2a52', '#a8bcf4', 1.5, 1],
].map(k => [k[0], new T.Color(k[1]), new T.Color(k[2]), new T.Color(k[3]), k[4], k[5]]);
const cA = new T.Color(); export let sunPower = 1;
function moonTexture() { // the Moon, with the hare that people everywhere say they can see
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f3ea'; g.fillRect(0, 0, 512, 256); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) { const x = r() * 512, y = 20 + r() * 216, q = 2 + r() * r() * 13; g.fillStyle = `rgba(150,155,175,${.10 + r() * .14})`; g.beginPath(); g.ellipse(x, y, q / Math.sin(y / 256 * Math.PI), q, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,250,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(x - 1, y - 1, q, 2.4, 5); g.stroke(); }
  g.filter = 'blur(2.5px)'; g.fillStyle = 'rgba(120,128,158,.5)'; const e = (x, y, a, b, q) => { g.beginPath(); g.ellipse(x, y, a, b, q || 0, 0, 7); g.fill(); }; e(140, 146, 40, 31, .2); e(103, 122, 20, 17, 0); e(120, 86, 8, 28, .55); e(137, 92, 8, 28, .85); e(176, 160, 9, 8); e(112, 168, 24, 8, .3); return c;
}
const fHaze = `vec4 hz(vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);return vec4(d/L,1.-exp(-pow(L*uFog,1.6)));}`;
export function init(sc) {
  scene = sc; const c = moonTexture(), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  dome = new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U, vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`, fragmentShader: GL_COMMON + `varying vec3 vD;
    void main(){vec3 v=normalize(vD);float cu=uSea-cameraPosition.y;vec3 c;
      if(cu>0.){c=seaCol(cu-v.y*20.);}
      else{c=skyCol(vec3(v.x,max(v.y,.02),v.z));float s=dot(v,uSun);if(uNight<.9)c+=uSunC*smoothstep(.9994,.9997,s)*6.*(1.-uNight);
        if(uNight>0.&&v.y>0.){vec2 q=v.xz/(v.y+.35)*42.;vec2 i=floor(q);float h=h21(i);vec2 o=vec2(h21(i+3.),h21(i+7.))*.6+.2;float d=length(fract(q)-o);c+=uNight*step(.86,h)*smoothstep(.10,.0,d)*(.6+.4*sin(uTime*2.+h*90.))*smoothstep(.0,.25,v.y)*1.3;float mw=vn(v.xz/(v.y+.4)*3.+4.)*vn(v.xz/(v.y+.4)*9.);c+=uNight*vec3(.10,.10,.2)*mw*smoothstep(.1,.5,v.y);}
        if(v.y>.015){vec2 q=v.xz/(v.y+.12)*1.05+uTime*vec2(.006,.002);float n=vn(q*1.6)*.5+vn(q*3.7+uTime*.01)*.27+vn(q*8.1)*.15+vn(q*17.)*.08;float cl=smoothstep(.50,.78,n)*smoothstep(.01,.16,v.y);float l=smoothstep(.85,.45,n);vec3 cc=mix(uSkyH*.75,vec3(1.)*(.35+uSunC*.75),l)*(1.-uNight*.72);c=mix(c,cc,cl*.88);}}
      gl_FragColor=vec4(finish(c),1.);
      #include <colorspace_fragment>
    }` })); dome.frustumCulled = false; dome.renderOrder = 5; scene.add(dome);
  moonMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, map: { value: tx }, uFace: { value: 0 }, uTintM: { value: new T.Color(1, 1, 1) } }, vertexShader: `varying vec2 vU;varying vec3 vN,vP;void main(){vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 p=projectionMatrix*viewMatrix*w;gl_Position=p.xyww;gl_Position.z=p.w*.99999;}`, fragmentShader: GL_COMMON + `uniform sampler2D map;uniform vec3 uTintM;varying vec2 vU;varying vec3 vN,vP;void main(){vec3 V=normalize(cameraPosition-vP);float f=max(dot(vN,V),0.);vec3 c=pow(texture2D(map,vU).rgb,vec3(1.1))*uTintM;float l=.62+.38*max(dot(vN,normalize(uSun+V*.9)),0.);vec3 s=skyCol(-V);c=c*l*(1.05+uNight*.35);c=mix(c*vec3(1.08,1.04,.96),s,(1.-uNight)*.10);float a=smoothstep(0.,.10,f);if(uSea>cameraPosition.y)a*=.15;gl_FragColor=vec4(finish(c),a);
    #include <colorspace_fragment>
    }` });
  moon = new T.Mesh(new T.SphereGeometry(1, 40, 28), moonMat); moon.frustumCulled = false; moon.renderOrder = 6; scene.add(moon);
  const halo = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: U, vertexShader: `varying vec2 q;void main(){q=position.xy;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}`, fragmentShader: `uniform float uNight;varying vec2 q;void main(){float d=length(q);gl_FragColor=vec4(vec3(.75,.85,1.)*pow(max(1.-d,0.),2.6)*(.16+.5*uNight),1.);}` })); halo.frustumCulled = false; halo.renderOrder = 5.5; scene.add(halo); ex.halo = halo; ex.moon = moon; ex.moonMat = moonMat;
  // the sea: fine near you, coarse far away
  const rings = [], seg = 72, rad = []; for (let i = 0; i < 46; i++) rad.push(i < 1 ? 0 : 1.2 * Math.pow(1.158, i) + i * .9); const P = [], I = []; for (const r of rad) for (let s = 0; s < seg; s++) { const a = s / seg * Math.PI * 2; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let i = 0; i < rad.length - 1; i++) for (let s = 0; s < seg; s++) { const a = i * seg + s, b = i * seg + (s + 1) % seg; I.push(a, b, a + seg, b, b + seg, a + seg); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const wm = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: { ...U, uHt: { value: heightTex }, uRush: { value: 0 }, uShip: { value: new T.Vector4(0, 0, 0, 0) } }, vertexShader: GL_COMMON + `varying vec3 vWP;varying float vW;
    void main(){vec4 w=modelMatrix*vec4(position,1.);float d=length(position.xz),k=exp(-d*.012);float a=sin(w.x*.21+uTime*1.1)*.5+sin(w.z*.27-uTime*.9+w.x*.08)*.5;w.y+=a*.13*k;vW=a;w.y-=max(d-500.,0.)*.0;vWP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: GL_COMMON + fHaze + `varying vec3 vWP;varying float vW;uniform sampler2D uHt;uniform float uRush;uniform vec4 uShip;
    vec2 nrm(vec2 p){float t=uTime;vec2 e=vec2(.18,0.);vec2 a=p*.42+vec2(t*.21,t*.13),b=p*1.15-vec2(t*.31,-t*.23),c=p*3.1+vec2(t*.5,-t*.4);
      vec2 g=vec2(vn(a+e.xy)-vn(a-e.xy),vn(a+e.yx)-vn(a-e.yx))*.9+vec2(vn(b+e.xy)-vn(b-e.xy),vn(b+e.yx)-vn(b-e.yx))*.75;return g+vec2(vn(c+e.xy)-vn(c-e.xy),vn(c+e.yx)-vn(c-e.yx))*.35;}
    void main(){vec4 z=hz(vWP);vec3 V=-z.xyz;float L=distance(vWP,cameraPosition);vec2 uv=(vWP.xz+${HALF.toFixed(1)})/${(HALF * 2).toFixed(1)};uv=uv*(768./769.)+.5/769.;float h=texture2D(uHt,uv).r;float depth=uSea-h;if(abs(vWP.x)>${HALF}.||abs(vWP.z)>${HALF}.)depth=60.;
      vec2 g=nrm(vWP.xz)*exp(-L*.006);vec3 N=normalize(vec3(-g.x,1.,-g.y));
      if(cameraPosition.y<uSea){vec3 N2=normalize(vec3(-g.x*2.2,1.,-g.y*2.2));float ci=max(dot(z.xyz,N2),0.);vec3 c=seaCol(uSea-cameraPosition.y)*1.15+vec3(.55,.8,.7)*caust(vWP.xz*.8)*(.10+.45*uSunC.g)*exp(-L*.03);vec3 R=refract(z.xyz,-N2,1.33);if(dot(R,R)>.01)c=mix(c,skyCol(R)*1.15+uSunC*pow(max(dot(R,uSun),0.),40.)*2.,smoothstep(.62,.80,ci));vec3 T=exp(-L*vec3(.085,.034,.028));c=c*T+seaCol(uSea-cameraPosition.y-z.y*min(L,40.)*.5)*(1.-T);gl_FragColor=vec4(finish(c),1.);
      #include <colorspace_fragment>
      return;}
      float nv=max(dot(N,V),0.);float F=.02+.98*pow(1.-nv,5.);F=min(F,.85);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 refl=skyCol(R);vec3 Hh=normalize(uSun+V);float sp=pow(max(dot(N,Hh),0.),340.)*3.+pow(max(dot(N,Hh),0.),60.)*.10;
      vec3 mh=normalize(uMoonP.xyz+V);sp+=uNight*pow(max(dot(N,mh),0.),180.)*1.1;
      vec3 c=refl;float a=F;c=mix(c,vec3(0.),0.);
      float e=vn(vWP.xz*.7+uTime*.25),e2=vn(vWP.xz*2.6-uTime*.4),lap=sin(uTime*1.15+e*5.+vWP.x*.05)*.13;float d1=depth+lap;float foam=smoothstep(.34,.0,d1)*smoothstep(.12,.5,e2+.28);float line=smoothstep(.10,.0,abs(d1-.62-.25*e))*smoothstep(.45,.75,e2)*.7;float rush=uRush*smoothstep(3.6,.0,depth)*smoothstep(.45,.72,e2*.6+e*.5);foam=max(max(foam,line),rush);
      float me=distance(vWP.xz,uShip.xy);foam=max(foam,uShip.z*smoothstep(.16,.0,abs(me-uShip.w))*smoothstep(.3,.6,e2)*.7);foam*=exp(-L*.012);
      float sh=.62+.38*uSunC.g/1.;vec3 fc=vec3(.95,.99,1.)*clamp(uSunC.g*.55+uSkyH.g*.5,.12,1.);
      a=clamp(a+sp*.6,0.,1.);c=(c*F+uSunC*sp)/max(a,.02);c=mix(c,fc,foam);a=max(a,foam*.92);
      if(depth<-.6)a*=0.;a*=smoothstep(-.12,.05,d1+.1);
      c=mix(c,skyCol(normalize(vec3(z.x,.02,z.z))),z.w);a=max(a,z.w);gl_FragColor=vec4(finish(c),a);
      #include <colorspace_fragment>
    }` });
  water = new T.Mesh(g, wm); water.frustumCulled = false; water.renderOrder = 10; scene.add(water); ex.water = water; ex.waterMat = wm;
  // sunbeams and drifting specks, only drawn when you are under
  const bn = 16, bg = new T.InstancedBufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); bg.setIndex([0, 1, 2, 1, 3, 2]); const bo = new Float32Array(bn * 3).map(() => Math.random()); bg.setAttribute('aO', new T.InstancedBufferAttribute(bo, 3)); bg.instanceCount = bn;
  beams = new T.Mesh(bg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: U, vertexShader: GL_COMMON + `attribute vec3 aO;varying vec2 q;varying float vA;void main(){q=vec2(position.x,position.y);vec2 b=mod(aO.xy*44.-cameraPosition.xz,44.)-22.+cameraPosition.xz;vec3 s=normalize(vec3(uSun.x,max(uSun.y,.8),uSun.z));vec3 top=vec3(b.x,uSea,b.y),p=top-s/s.y*(1.-position.y)*13.;vec3 r=normalize(cross(cameraPosition-p,s));p+=r*position.x*(.35+aO.z*1.1)*(1.6-.6*position.y);float d=length(b-cameraPosition.xz);vA=smoothstep(3.,8.,d)*smoothstep(22.,13.,d)*(.45+.55*sin(uTime*(.5+aO.z)+aO.x*40.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: GL_COMMON + `varying vec2 q;varying float vA;void main(){float e=1.-q.x*q.x;gl_FragColor=vec4(vec3(.62,.95,.85)*uSunC.g*(1.-uNight*.6)*e*e*smoothstep(0.,.9,q.y)*max(vA,0.)*.15,1.);}` })); beams.frustumCulled = false; beams.renderOrder = 11; beams.visible = false; scene.add(beams);
  const mn = 150, mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(mn * 3).map(() => Math.random()), 3)); motes = new T.Points(mg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: GL_COMMON + `varying float vA;void main(){vec3 o=position*18.+uTime*vec3(.12,-.05,.08)+sin(uTime*.5+position.yzx*30.)*.25;vec3 p=mod(o-cameraPosition,18.)-9.+cameraPosition;float d=distance(p,cameraPosition);vA=smoothstep(1.,2.5,d)*smoothstep(9.,5.,d)*step(p.y,uSea-.2);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=(1.+position.x*2.)*9./d*1.6;}`, fragmentShader: `uniform vec3 uSunC;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.8,1.,.95)*(.3+.7*uSunC.g),smoothstep(.5,.1,d)*vA*.5);}` })); motes.frustumCulled = false; motes.renderOrder = 11; motes.visible = false; scene.add(motes);
}
const v = new T.Vector3();
// me: player position, dir: unit vector to moon, near: 0 far away .. 1 pulled right down
export function update(dt, cam, me, moonDir, near, light, hemi) {
  U.uTime.value += dt; let k = 0; while (k < key.length - 2 && day.t >= key[k + 1][0]) k++; const a = key[k], b = key[k + 1], f = (day.t - a[0]) / (b[0] - a[0]);
  U.uSkyT.value.lerpColors(a[1], b[1], f); U.uSkyH.value.lerpColors(a[2], b[2], f); cA.lerpColors(a[3], b[3], f); const pw = a[4] + (b[4] - a[4]) * f, nt = a[5] + (b[5] - a[5]) * f; U.uNight.value = nt;
  const an = (day.t - .25) * Math.PI * 2; const up = day.t > .24 && day.t < .78; if (up) v.set(Math.cos(an) * .8, Math.max(.12, Math.sin(an)), .42); else v.copy(moonDir).setY(Math.max(.35, moonDir.y)); v.normalize(); U.uSun.value.lerp(v, ex.snap ? 1 : 1 - Math.exp(-dt * 2)).normalize(); ex.snap = false;
  const lit = up ? 1 : .34; U.uSunC.value.copy(cA).multiplyScalar(lit * Math.min(1, pw / 2)); light.color.copy(cA); light.intensity = pw * (up ? 1.05 : .75); hemi.color.copy(U.uSkyT.value).lerp(U.uSkyH.value, .55); hemi.groundColor.set('#8a7a5c').multiplyScalar(up ? .8 : .45); hemi.intensity = up ? 1.35 : 2.6; sunPower = pw; U.uExp.value = 1 + nt * .7;
  dome.position.copy(cam.position); water.position.set(me.x, U.uSea.value, me.z); moon.position.copy(cam.position).addScaledVector(moonDir, 400); const s = 22 + near * near * 62; moon.scale.setScalar(s * (ex.moonK ?? 1)); moon.lookAt(cam.position); moon.rotateY(-Math.PI / 2 - .95); ex.halo.position.copy(moon.position); ex.halo.scale.setScalar(s * 3.4 * (ex.moonK ?? 1)); ex.halo.lookAt(cam.position); U.uMoonP.value.set(moonDir.x, moonDir.y, moonDir.z, near);
  const under = cam.position.y < U.uSea.value; ex.under = under; beams.visible = motes.visible = under;
}
