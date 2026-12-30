// Shared look: one light, one sea, one air. Every material is patched to know where the water is.
import * as T from '../vendor/three.module.min.js';
export const U = {
  uTime: { value: 0 }, uSea: { value: 0 }, uSun: { value: new T.Vector3(.4, .8, .3) }, uSunC: { value: new T.Color(1, .95, .85) }, uSkyT: { value: new T.Color('#3f86d8') }, uSkyH: { value: new T.Color('#cfe6f2') },
  uSeaD: { value: new T.Color('#0a4a66') }, uSeaS: { value: new T.Color('#2ab0b0') }, uFog: { value: .0021 }, uWind: { value: .6 }, uMe: { value: new T.Vector3() }, uNight: { value: 0 }, uWetTop: { value: 0 }, uMoonP: { value: new T.Vector4(0, 1, 0, .1) }, uExp: { value: 1 }, uLamp: { value: new T.Vector4(0, 0, 0, 0) },
};
// h21: whole-number arithmetic on purpose: with decimals, phone graphics chips round the same corner differently from each side, and the clouds and sea break into rectangles.
export const GL_COMMON = `
uniform float uTime,uSea,uFog,uWind,uNight,uWetTop,uExp; uniform vec3 uSun,uSunC,uSkyT,uSkyH,uSeaD,uSeaS,uMe; uniform vec4 uMoonP,uLamp;
float h21(vec2 p){uvec2 q=uvec2(ivec2(floor(p+.5)));uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15))*2246822519u;n^=n>>13;return float(n>>8)*(1./16777216.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 skyCol(vec3 v){float h=max(v.y,0.);vec3 c=mix(uSkyH,uSkyT,1.-exp(-h*3.2));float s=max(dot(v,uSun),0.);c+=uSunC*(pow(s,6.)*.10+pow(s,60.)*.22);return c;}
vec3 seaCol(float d){return mix(uSeaS,uSeaD,clamp((d+4.)/26.,0.,1.))*(.25+.75*max(uSunC.g,.12));}
float caust(vec2 p){float t=uTime*.55;vec2 q=p*.55;float a=sin(q.x*2.1+t+sin(q.y*1.7-t*.8)*1.4),b=sin(q.y*2.3-t*1.1+sin(q.x*1.9+t*.6)*1.4),c=sin((q.x+q.y)*1.6+t*.7+sin((q.x-q.y)*1.8+t)*1.2);float k=1.-abs(a+b+c)/3.;return k*k*k;}
vec3 airSea(vec3 col,vec3 wp){
  vec3 d=wp-cameraPosition;float L=length(d);vec3 v=d/L;float cu=uSea-cameraPosition.y,pu=uSea-wp.y,path=0.;
  if(pu>0.&&cu>0.)path=L;else if(pu>0.)path=L*pu/(pu-cu);else if(cu>0.)path=L*cu/(cu-pu);
  if(pu>0.){col*=exp(-pu*vec3(.05,.016,.012));}
  if(path>0.){vec3 T=exp(-path*vec3(.085,.034,.028));vec3 w=seaCol(cu>0.?cu-v.y*min(L,40.)*.5:pu);col=col*T+w*(1.-T);}
  float a=max(L-path,0.),f=1.-exp(-pow(a*uFog,1.6));return mix(col,skyCol(normalize(vec3(v.x,max(v.y,.02),v.z))),f);
}
vec3 finish(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return clamp(c,0.,1.);}
`;
// o: {vHead, vPos (edits 'transformed' or wp), fHead, fCol (edits diffuseColor), fEnd (edits col), wet}
export function sea(mat, o = {}) {
  mat.fog = false;
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + GL_COMMON.split('\n').slice(0, 4).join('\n') + (o.vHead || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vPos || ''))
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nwq=modelMatrix*wq;vWP=wq.xyz;` + (o.vWorld ? `vec3 wp=wq.xyz;${o.vWorld};vWP=wp;mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;` : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;' + GL_COMMON + (o.fHead || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.fCol || '') + (o.wet === false ? '' : `{float dw=vWP.y-uSea;float w=smoothstep(.0,-.25,vWP.y-uWetTop+vn(vWP.xz*.8)*.5);diffuseColor.rgb*=mix(1.,.62,w*step(0.,dw));if(dw<0.)diffuseColor.rgb*=.85+ .9*caust(vWP.xz+vWP.y*.3)*exp(dw*.06)*smoothstep(0.,-1.2,dw);}`))
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + `gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.,.72,.4)*uLamp.w*exp(-distance(vWP,uLamp.xyz)*.22);` + (o.fEnd || '') + 'gl_FragColor.rgb+=diffuseColor.rgb*vec3(.55,.62,.55)*uSunC.g*.55*smoothstep(0.,-1.,vWP.y-uSea);gl_FragColor.rgb=finish(airSea(gl_FragColor.rgb,vWP));');
  };
  mat.customProgramCacheKey = () => o.key || 'sea';
  return mat;
}
// The same sway must move the shadow
export function depthFor(o) {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GL_COMMON.split('\n').slice(0, 4).join('\n') + (o.vHead || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vPos || '')).replace('#include <project_vertex>', `#include <project_vertex>\n` + (o.vWorld ? `vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nwq=modelMatrix*wq;vec3 wp=wq.xyz;${o.vWorld};mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;` : '')); };
  m.customProgramCacheKey = () => 'd' + (o.key || ''); return m;
}
export { T };
