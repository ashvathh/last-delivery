// The comic look. One pass draws flat colours, normals and part ids; the next inks the outlines,
// reflects the street in puddles and paints the sky; the last adds glow, grain and soft edges.
import * as THREE from 'three';
export { THREE };

export const U = {            // shared by every material
  uSunDir: { value: new THREE.Vector3(.4, .8, .3).normalize() }, uSunCol: { value: new THREE.Color(1.06, 1, .88) }, uShade: { value: new THREE.Color(.5, .48, .76) },
  uNight: { value: 0 }, uKey: { value: .3 }, uWet: { value: 0 }, uRain: { value: 0 }, uTime: { value: 0 }, uDot: { value: .2 }, uPower: { value: 1 }, uWind: { value: .4 },
  uLamp: { value: null }, uLand: { value: null }, uWorld: { value: new THREE.Vector4(-600, -500, 1200, 1000) },
  uHP: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) }, uHD: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) },
  uSignT: { value: null }, uHero: { value: new THREE.Vector4() }, uWater: { value: 0 }, uFlash: { value: 0 },
  uLit: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) }, uPing: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) }, uDark: { value: 0 }, uMud: { value: 0 },
};
const COMMON = `
uniform vec3 uSunDir,uSunCol,uShade; uniform float uNight,uWet,uRain,uTime,uDot,uPower,uFlash,uKey; uniform sampler2D uLamp; uniform vec4 uWorld; uniform vec4 uHP[5]; uniform vec4 uHD[5]; uniform vec4 uLit[16]; uniform vec4 uPing[5]; uniform float uDark;
float pw(vec2 p){ float k=uPower; if(k>.99) return k; for(int i=0;i<16;i++){ if(uLit[i].w<=0.) continue; float d=distance(p,uLit[i].xy); k=max(k,uLit[i].w*(1.-smoothstep(uLit[i].z*.9,uLit[i].z,d))); } return k; }
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float dots(){vec2 q=gl_FragCoord.xy*uDot;q=mat2(.7071,-.7071,.7071,.7071)*q;return length(fract(q)-.5);}
vec3 toon(vec3 base,vec3 N,vec3 P,float sh){
  float ndl=dot(N,uSunDir),d=dots(),l=smoothstep(.015,.07,ndl)*sh;
  float r=mix(.16,.44,clamp(.55-.5*ndl,0.,1.));
  vec3 shd=base*uShade*(1.-.17*(1.-smoothstep(r-.05,r+.05,d)))*(.93+.1*N.y);
  float t=(1.-smoothstep(.07,.42,ndl))*.62;
  vec3 lit=base*uSunCol*(.96+.09*smoothstep(.55,.6,ndl)); lit=mix(lit,shd*1.18,(1.-smoothstep(t-.05,t+.05,d))*.55);
  vec3 c=mix(shd,lit,l); c*=1.-uDark*.9;
  float hgt=clamp(1.-(P.y-1.5)/8.,0.,1.);
  vec3 L=texture(uLamp,(P.xz-uWorld.xy)/uWorld.zw).rgb; float I=max(L.r,max(L.g,L.b));
  if(I>.01){ float w=I*1.25/(I+.55)*hgt*(.55+.35*abs(N.y)); float q=(floor(w*4.)+smoothstep(.62,.38,d)*step(.1,fract(w*4.))*.8)/4.; c+=base*(L/I)*q*.86*uNight*pw(P.xz); }
  for(int i=0;i<5;i++){ if(uHP[i].w<=0.) continue; vec3 v=P-uHP[i].xyz; float D=length(v); v/=D; float k=dot(v,uHD[i].xyz); float b=smoothstep(uHD[i].w,uHD[i].w+.02,k)*(1.-smoothstep(9.,30.,D)); b=floor(b*4.+smoothstep(.6,.3,d)*.9)/4.; c+=base*vec3(1.,.9,.66)*b*max(.3,-dot(N,v)+.2)*uHP[i].w*uNight; }
  for(int i=0;i<5;i++){ if(uPing[i].w<=0.) continue; float D=distance(P.xz,uPing[i].xy),r=uPing[i].z; if(D>r+.4) continue; float ring=smoothstep(r-2.2,r-.3,D),tr=exp(-(r-D)*.075)*.62; float g=max(ring,tr)*uPing[i].w; g=floor(g*4.+smoothstep(.62,.36,d)*.95)/4.; c+=(base*.75+vec3(.05,.10,.16))*vec3(.62,.92,1.12)*g*(.62+.38*abs(N.y)); }
  return c*(1.+uFlash*.9*max(0.,N.y*.5+.5));
}`;
const SHV = `#include <common>
#include <shadowmap_pars_vertex>`;
const SHF = `#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
float sun(){
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
  DirectionalLightShadow s=directionalLightShadows[0]; return getShadow(directionalShadowMap[0],s.shadowMapSize,s.shadowIntensity,s.shadowBias,s.shadowRadius,vDirectionalShadowCoord[0]);
#else
  return 1.;
#endif
}
layout(location=0) out vec4 gC; layout(location=1) out vec4 gN;`;
const shared = u => Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.lights), U, u);
const mk = (o, u, v, f) => new THREE.ShaderMaterial(Object.assign({ glslVersion: THREE.GLSL3, lights: true, uniforms: shared(u), vertexShader: v, fragmentShader: f }, o));

// ---- the town, vehicles, props. mat = (kind, id, random, extra)
const WV = `${SHV}
in vec3 color; in vec4 mat; 
#ifdef SIGN
in vec2 uv2; out vec2 vUv;
#endif
#ifdef DYE
uniform vec3 uDye[4];
#endif
uniform float uTime,uWind; out vec3 vC,vP,vN; flat out vec4 vM;
void main(){ vec3 transformed=position,n=normal; vM=mat; vC=color;
#ifdef USE_INSTANCING_COLOR
  if(mat.w>.5) vC*=instanceColor;
#endif
#ifdef DYE
  if(mat.w>.5) vC*=uDye[int(mat.w)-1];
#endif
  mat4 mm=modelMatrix;
#ifdef USE_INSTANCING
  mm=modelMatrix*instanceMatrix;
#endif
  vec4 worldPosition=mm*vec4(transformed,1.);
  if(mat.x>6.5&&mat.x<7.5){ float a=mat.z*(worldPosition.x*.13+worldPosition.z*.17); float k=mat.z/255.*uWind; worldPosition.xz+=vec2(sin(uTime*1.7+worldPosition.x*.3+worldPosition.y*.4),cos(uTime*1.3+worldPosition.z*.3))*k*1.1; worldPosition.y+=sin(uTime*2.3+worldPosition.x+worldPosition.z)*k*.25; }
  vec3 wn=normalize(mat3(mm)*n); vN=wn; vP=worldPosition.xyz;
#ifdef SIGN
  vUv=uv2;
#endif
  gl_Position=projectionMatrix*viewMatrix*worldPosition; vec3 transformedNormal=mat3(viewMatrix)*wn;
#include <shadowmap_vertex>
}`;
const WF = `${COMMON}
${SHF}
in vec3 vC,vP,vN; flat in vec4 vM;
#ifdef SIGN
in vec2 vUv; uniform sampler2D uSignT;
#endif
uniform sampler2D uLand;
void main(){ vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),c=vC; int k=int(vM.x+.5); float wet=0.,id=vM.y; float rnd=vM.z/255.;
#ifdef SIGN
  vec4 s=texture(uSignT,vUv); if(s.a<.4) discard; c=s.rgb;
#endif
  vec3 o; float sh=sun();
  if(k==3||k==4||k==8||k==9){ // ground: patches, cracks, puddles
    float a=vn(vP.xz*.35),b=vn(vP.xz*2.3); c*=1.-.07*step(.56,a)-.05*step(.72,b);
    if(k==8){ float g=vn(vP.xz*vec2(5.,5.)); c*=1.-.10*step(.66,g); }
    if(k==3||k==4){ float p=smoothstep(.60,.63,vn(vP.xz*.21+7.)*.75+vn(vP.xz*.9)*.25)*step(.9,N.y); wet=uWet*mix(k==3?.34:.16,1.,p); if(uRain>.05&&p>.5){ vec2 cc=floor(vP.xz*1.6),f=fract(vP.xz*1.6)-.5; float r=h21(cc+floor(uTime*1.5+h21(cc)*9.)*17.),q=fract(uTime*1.5+h21(cc)*9.); float ring=abs(length(f-(vec2(r,fract(r*17.))-.5)*.4)-q*.42); if(ring<.035&&r<uRain) c+=.35*(1.-q); } c=mix(c,c*vec3(.55,.56,.66),wet*.8); }
  }
  o=toon(c,N,vP,sh);
  if(k==1){ // window glass: sky by day, some rooms lit at night
    vec3 V=normalize(cameraPosition-vP); float g=step(.5,fract((vP.x+vP.z)*.6+vP.y*.7+rnd*7.)); o=mix(vec3(.23,.36,.47),vec3(.47,.68,.76),.25+.55*g)*mix(1.,.24,uNight)*(.8+.3*sh);
    if(rnd<.5) o=mix(o,mix(vec3(1.,.80,.42),rnd<.12?vec3(.62,.9,1.):vec3(1.,.66,.30),step(rnd,.3)),uNight*pw(vP.xz)*.95); o*=1.-uDark*.8*(1.-pw(vP.xz)); id+=rnd*3.; }
  else if(k==2){ float q=pw(vP.xz); o=mix(o,c*1.12,mix(.35,1.,uNight)*q); if(q<.5) o*=.5; }        // lamps, neon
  else if(k==5){ o=c; }                                                                    // always bright
  else if(k==6){ float s2=step(.5,fract(vP.y*2.)); o*=.94+.06*s2; }
#ifdef SIGN
  o=mix(o,s.rgb*1.05,uNight*pw(vP.xz)*step(.5,vM.w)); 
#endif
#ifdef GHOST
  float gd=dots(); if(gd>.36) discard; o=c;
#endif
  gC=vec4(o,wet); gN=vec4(N*.5+.5,id/255.); }`;
export const worldMat = mk({ side: THREE.DoubleSide }, {}, WV, WF);
export const signMat = mk({ side: THREE.DoubleSide, defines: { SIGN: 1 } }, {}, WV, WF);
export const picMat = tex => mk({ side: THREE.DoubleSide, defines: { SIGN: 1 } }, { uSignT: { value: tex } }, WV, WF); // a sign with a picture of its own
export const dyeMat = cols => { const m = mk({ side: THREE.DoubleSide, defines: { DYE: 1 } }, {}, WV, WF); m.uniforms.uDye = { value: Array.from({ length: 4 }, (_, i) => new THREE.Color(cols[i] || '#ffffff')) }; return m; };
export const instMat = mk({ side: THREE.DoubleSide }, {}, WV, WF);

// ---- people
const PV = `${SHV}
#include <skinning_pars_vertex>
#include <morphtarget_pars_vertex>
in float slot; out vec2 vUv; out vec3 vP,vN; flat out float vS;
void main(){ vUv=uv; vS=slot; vec3 objectNormal=normal; vec3 transformed=position;
#include <morphtarget_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
  vec4 worldPosition=modelMatrix*vec4(transformed,1.); vN=normalize(mat3(modelMatrix)*objectNormal); vP=worldPosition.xyz; gl_Position=projectionMatrix*viewMatrix*worldPosition; vec3 transformedNormal=mat3(viewMatrix)*vN;
#include <shadowmap_vertex>
}`;
const PF = `${COMMON}
${SHF}
in vec2 vUv; in vec3 vP,vN; flat in float vS; uniform sampler2D map; uniform vec3 uTint[12]; uniform float uId,uFade,uGlow;
void main(){ int s=int(vS+.5); vec4 t=texture(map,vUv); if((s==1||s==6)&&t.a<.45) discard; if(uFade<1.){ if(dots()>uFade*.72) discard; }
  vec3 c=t.rgb*(s==2&&t.a<.9?vec3(1.):uTint[s])*((s==2||s==3||s==4||s==5)?1.3:1.),N=normalize(vN)*(gl_FrontFacing?1.:-1.); 
  vec3 o=toon(c,s==0||s==6?normalize(N+vec3(0.,.12,0.)):N,vP,sun()); if(s==6) o=mix(o,c*mix(1.,.62,uNight)*(1.-uDark*.85),.55); if(s==0) o*=1.06; vec3 V=normalize(cameraPosition-vP); float rim=1.-max(dot(V,N),0.); { vec3 K=normalize(V+normalize(vec3(V.z,0.,-V.x))*.75+vec3(0.,.55,0.)); float kd=smoothstep(.40,.46,dot(N,K)); o+=c*(.08+.30*kd)*vec3(1.,.93,.86)*uKey*uNight*(1.-uDark*.8); } o+=c*smoothstep(.62,.68,rim)*(.16+.2*uNight)*uSunCol*(s==6?0.:1.)*(1.-uDark*.75); if(uGlow>0.) o=mix(o,vec3(1.,.85,.3),uGlow*.5*smoothstep(.5,.7,rim));
  gC=vec4(o,0.); gN=vec4(N*.5+.5,(uId+float(s)*7.)/255.); }`;
let pid = 20;
export function personMat(map) { const m = mk({ side: THREE.DoubleSide }, { map: { value: map }, uTint: { value: Array.from({ length: 12 }, () => new THREE.Color(1, 1, 1)) }, uId: { value: (pid = (pid * 7 + 31) % 160) + 10 }, uFade: { value: 1 }, uGlow: { value: 0 } }, PV, PF); return m; }

// ---- sea, canal, temple tank
const wVF = [`${SHV}
uniform float uTime,uWind; out vec3 vP,vN; 
void main(){ vec4 worldPosition=modelMatrix*vec4(position,1.); vec2 p=worldPosition.xz; float a=.10+uWind*.34; float w=sin(p.x*.16+uTime*.9)+sin(p.y*.21-uTime*1.1+p.x*.07)+.5*sin(p.x*.5+p.y*.4+uTime*1.9); worldPosition.y+=w*a*.5; vP=worldPosition.xyz; vN=normalize(vec3(-cos(p.x*.16+uTime*.9)*.08*a*2.,1.,-cos(p.y*.21-uTime*1.1)*.1*a*2.)); vec3 transformedNormal=mat3(viewMatrix)*vN; gl_Position=projectionMatrix*viewMatrix*worldPosition;
#include <shadowmap_vertex>
}`, `${COMMON}
${SHF}
in vec3 vP,vN; uniform sampler2D uLand; uniform float uWind,uWater,uMud;
void main(){ vec2 p=vP.xz; vec2 uv=(p-uWorld.xy)/uWorld.zw; float land=texture(uLand,clamp(uv,0.,1.)).r*40.-10.; if(any(greaterThan(abs(uv-.5),vec2(.5)))) land=-9.; float dep=uWater-land;
#ifdef LAKE
  dep=7.+1.5*vn(p*.03);
#endif
 
  vec3 deep=vec3(.05,.33,.46),mid=vec3(.09,.50,.58),shal=vec3(.25,.72,.68); vec3 c=mix(shal,mid,smoothstep(.6,2.2,dep)); c=mix(c,deep,smoothstep(2.,6.5,dep));
  vec2 q=p*.09+vec2(vn(p*.11+uTime*.12),vn(p*.13-uTime*.1))*1.6; float n=vn(q*vec2(1.,2.6)); float line=smoothstep(.035,.01,abs(n-.5))*smoothstep(.45,.65,vn(p*.05+3.)); c=mix(c,vec3(.80,.95,.93),line*.75);
  c=mix(c,c*.86,step(.62,vn(p*.22+uTime*.25)));
  float f=dep+sin(uTime*.8+vn(p*.2)*6.)*.22; float foam=smoothstep(.34,.30,f)+smoothstep(.10,.06,abs(f-.78)); c=mix(c,vec3(.97,.99,.97),clamp(foam,0.,1.)*step(dep,3.)*step(uWater,.95)); if(uWind>.8){ c=mix(c,vec3(.92,.97,.97),smoothstep(.72,.76,vn(p*.12+vec2(uTime*.5,0.)))*(uWind-.8)*3.); }
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.02,.86,.60)+vec3(.05,.035,.0),uMud);
  vec3 o=toon(c,normalize(vN),vP,1.); gC=vec4(o,.42); gN=vec4(normalize(vN)*.5+.5,.004); }`]; export const waterMat = mk({}, {}, ...wVF), lakeMat = mk({ defines: { LAKE: 1 }, side: THREE.DoubleSide }, {}, ...wVF);

// ---- water let through the dam: streaks that race down the wall
export const fallMat = mk({ side: THREE.DoubleSide }, { uK2: { value: 1 } }, `${SHV}
uniform float uTime; out vec2 vU; out vec3 vP; void main(){ vU=uv; vec4 worldPosition=modelMatrix*vec4(position,1.); worldPosition.z+=.35*sin(uv.y*.55-uTime*9.+uv.x*5.); vP=worldPosition.xyz; vec3 transformedNormal=vec3(0.,0.,1.); gl_Position=projectionMatrix*viewMatrix*worldPosition;
#include <shadowmap_vertex>
}`, `${COMMON}
${SHF}
in vec2 vU; in vec3 vP; uniform float uK2; void main(){ float x=(vU.x-.5)*8.,y=vU.y; float ed=abs(vU.x-.5)*2.+.10*(vn(vec2(y*.35-uTime*5.,x>0.?3.:9.))-.5)*2.; if(ed>.97) discard; float hd=vn(vec2(x*1.2,y*.12-uTime*2.2)); if(y>uK2*80.+hd*6.) discard;
  float a=vn(vec2(x*1.7,y*.10-uTime*2.6)),b=vn(vec2(x*3.6+20.,y*.16-uTime*3.6)); vec3 c=mix(vec3(.42,.78,.90),vec3(.96,.99,1.),step(.46,a)); c=mix(c,vec3(.17,.52,.70),step(b,.27)*step(a,.60)); c=mix(c,vec3(.97,1.,1.),smoothstep(.86,.90,ed)+smoothstep(70.,82.,y+hd*14.));
  c*=mix(vec3(1.),mix(uSunCol,vec3(1.),.72),1.-uNight)*mix(vec3(1.),vec3(.44,.54,.76),uNight); gC=vec4(c,0.); gN=vec4(.5,.5,1.,.012); }`);

// ---- glows and soft things drawn after the ink
export const fxMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: U.uTime },
  vertexShader: `attribute vec4 c0; attribute vec4 c1; varying vec2 vU; varying vec4 vC; varying vec4 vK; void main(){ vU=uv; vC=c0; vK=c1; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec2 vU; varying vec4 vC; varying vec4 vK; uniform float uTime; void main(){ vec2 p=vU*2.-1.; float r=length(p); int k=int(vK.x+.5); vec4 o=vec4(0.);
   if(k==0){ float a=smoothstep(1.,.0,r); a=floor(a*a*5.)/5.*vC.a; o=vec4(vC.rgb*a,0.); }                                     // light glow (adds)
   else if(k==1){ float w=.75+.12*sin(atan(p.y,p.x)*5.+vK.y*6.); float e=step(r,w); float ink=step(w-.13,r); if(e<.5) discard; o=vec4(mix(vC.rgb,vec3(.09,.07,.13),ink),1.)*vC.a; }  // ink puff
   else if(k==2){ float a=(1.-smoothstep(.7,1.,abs(p.x)))*vC.a*(1.-abs(p.y)*.6); o=vec4(vC.rgb*a,a*.4); }                     // streak
   else if(k==3){ float a=smoothstep(.78,.82,r)*(1.-smoothstep(.96,1.,r)); o=vec4(vC.rgb,1.)*a*vC.a; }                         // ring
   else if(k==4){ float h=vU.y; float a=(1.-h)*(1.-h)*(1.-smoothstep(.25,1.,abs(p.x)))*vC.a*(.75+.25*step(.5,fract(h*6.-uTime*.7))); o=vec4(vC.rgb*a,a*.25); }  // beacon
   else if(k==5){ float s=abs(p.x)+abs(p.y); if(s>1.) discard; o=vec4(mix(vC.rgb,vec3(.09,.07,.13),step(.68,s)),1.)*vC.a; }    // spark / diamond
   else if(k==7){ float y=p.y+abs(p.x)*.8; float a=step(-.35,y)*step(y,.45)*step(abs(p.x),.95); float i2=step(-.2,y)*step(y,.3)*step(abs(p.x),.82); if(a<.5) discard; o=vec4(mix(vec3(.09,.07,.13),vC.rgb,i2),1.)*vC.a; }
   else if(k==8){ float an=atan(p.y,p.x); float a=smoothstep(1.,.2,r)*step(abs(an-1.5708),vK.y)*vC.a; a=floor(a*4.+.5)/4.; o=vec4(vC.rgb*a*.5,a*.35); }
   else { if(r>1.) discard; o=vec4(vC.rgb,1.)*vC.a; }
   gl_FragColor=o; }` });

const FSQ = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const compMat = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: Object.assign({ tC: { value: null }, tN: { value: null }, tD: { value: null }, uPx: { value: new THREE.Vector2() }, uPI: { value: new THREE.Matrix4() }, uVI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uV: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uSkyT: { value: new THREE.Color() }, uSkyH: { value: new THREE.Color() }, uCloud: { value: new THREE.Color() }, uCover: { value: .5 }, uFog: { value: .0018 }, uInk: { value: 1 }, uSSR: { value: 1 }, uK: { value: 1 }, uSel: { value: 0 } }, U),
  vertexShader: FSQ, fragmentShader: `varying vec2 vUv; uniform sampler2D tC,tN,tD; uniform vec2 uPx; uniform mat4 uPI,uVI,uP,uV; uniform vec3 uCam,uSkyT,uSkyH,uCloud,uSunDir,uSunCol; uniform float uCover,uFog,uInk,uTime,uNight,uSSR,uK,uWet,uDot,uRain,uFlash;
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+9.)*.15+vn(p*8.7)*.08;}
  vec3 vp(vec2 uv,float d){vec4 q=uPI*vec4(vec3(uv,d)*2.-1.,1.);return q.xyz/q.w;}
  vec3 sky(vec3 d){ float h=clamp(d.y,0.,1.); float g=pow(h,.55); g=mix(g,floor(g*7.+.5)/7.,.55); vec3 c=mix(uSkyH,uSkyT,g);
    float s=dot(d,uSunDir); vec3 dir=uSunDir; if(uNight>.5){ dir=normalize(vec3(-.35,.5,-.7)); s=dot(d,dir); }
    float disc=smoothstep(.9985,.9987,s),halo=smoothstep(.985,.9855,s)*.18+smoothstep(.95,.951,s)*.10; vec3 sc=uNight>.5?vec3(.98,.96,.84):vec3(1.,.95,.72); c=mix(c,sc,(disc+halo)*(1.-uCover*.7));
    if(uNight>.2&&d.y>0.02){ vec2 q=d.xz/(d.y+.35)*26.; vec2 i=floor(q); float r=h21(i); vec2 f=fract(q)-.5-(vec2(r,fract(r*9.))-.5)*.5; float st=step(.86,r)*smoothstep(.09,.05,abs(f.x)+abs(f.y)); c+=st*(uNight-.2)*(1.-uCover)*(.6+.4*sin(uTime*2.+r*40.)); }
    if(d.y>.015){ vec2 q=d.xz/(d.y+.16)*1.15+uTime*.006; float n=fb(q*1.3)+d.y*.10; float th=1.-uCover*.72-.14; float m=smoothstep(th,th+.012,n),edge=smoothstep(.022,.008,abs(n-th-.004)); float lo=smoothstep(th+.06,th+.075,n-fb(q*1.3+uSunDir.xz*.16)*.25+.12); vec3 cc=mix(uCloud*.80,uCloud*1.1,lo); float k=smoothstep(.015,.10,d.y); c=mix(c,cc,m*k*.94); c=mix(c,uCloud*.35,edge*k*.55); }
    return c+uFlash*vec3(.5,.5,.6)*(1.-h*.5); }
  void main(){ vec2 px=1./uPx; 
    vec2 wob=(vec2(vn(vUv*uPx/uK*.045+floor(uTime*5.)*3.7),vn(vUv*uPx/uK*.045+50.+floor(uTime*5.)*3.7))-.5)*1.5*uK*px;
    float D=texture2D(tD,vUv).r; vec4 C=texture2D(tC,vUv); vec3 P=vp(vUv,D); float z=-P.z; vec3 wd=normalize(mat3(uVI)*P);
    vec3 c; 
    if(D>=1.){ c=sky(wd); } else { c=C.rgb;
      vec4 Nn=texture2D(tN,vUv);
      if(C.a>.02&&uSSR>.5){ // puddles and sea mirror what is on screen
        vec3 N=normalize(mat3(uV)*(Nn.xyz*2.-1.)); vec3 wp=(uVI*vec4(P,1.)).xyz; vec3 rp=vec3(vn(wp.xz*3.+uTime*1.5)-.5,0.,vn(wp.zx*3.-uTime*1.3)-.5)*.055*(1.+uRain); N=normalize(N+mat3(uV)*rp);
        vec3 I=normalize(P),R=reflect(I,N); float F=pow(1.-max(dot(-I,N),0.),2.2); vec3 rc=sky(normalize(mat3(uVI)*R)); float st=.22+z*.022,t=st*(.5+h21(gl_FragCoord.xy)*.6); bool hit=false;
        for(int i=0;i<18;i++){ vec3 q=P+R*t; vec4 s=uP*vec4(q,1.); vec2 u=s.xy/s.w*.5+.5; if(u.x<0.||u.x>1.||u.y>1.||u.y<0.) break; float d2=texture2D(tD,u).r; vec3 s2=vp(u,d2); float dz=s2.z-q.z; if(d2<1.&&dz>0.&&dz<st*2.2+.35){ rc=texture2D(tC,u).rgb; hit=true; break; } st*=1.24; t+=st; }
        float k=C.a*clamp(.20+F*1.05,0.,.92); c=mix(c,rc*vec3(.90,.94,1.),k); }
      // ink
      float w=(z<9.?1.55:z<40.?1.2:.95)*uK; float e=0.; vec2 b=(floor((vUv+wob)*uPx)+.5)*px; vec4 N0=texture2D(tN,b); float d0=-vp(b,texture2D(tD,b).r).z; vec3 n0=N0.xyz*2.-1.;
      float near=1.-smoothstep(45.,150.,z); vec2 o[4]; o[0]=vec2(1,0);o[1]=vec2(0,1);o[2]=vec2(.7,.7);o[3]=vec2(.7,-.7);
      for(int i=0;i<4;i++){ vec2 s=floor(o[i]*w+.5)*px; float a1=texture2D(tD,b+s).r,a2=texture2D(tD,b-s).r; float d1=-vp(b+s,a1).z,d2=-vp(b-s,a2).z; float dd=abs(1./d1+1./d2-2./d0)*d0; e=max(e,smoothstep(.018,.034,dd-.004/d0)); 
        vec4 n1=texture2D(tN,b+s),n2=texture2D(tN,b-s); float nd=max(1.-dot(n0,n1.xyz*2.-1.),1.-dot(n0,n2.xyz*2.-1.)); e=max(e,smoothstep(.30,.60,nd)*near); float id=max(abs(n1.a-N0.a),abs(n2.a-N0.a)); e=max(e,step(.0055,id)*near*.92); }
      vec3 ink=mix(vec3(.075,.055,.12),c*.22,.35); c=mix(c,ink,e*uInk*(1.-smoothstep(140.,420.,z)*.75));
      float hv=smoothstep(.006,.022,uFog),zf=z*uFog; if(hv>0.){ vec3 w=(uVI*vec4(P,1.)).xyz; zf*=1.+hv*1.1*(fb(w.xz*.035+vec2(uTime*.09,uTime*.03))-.5); } float f=1.-exp(-pow(zf,1.35)); vec3 fc=sky(normalize(vec3(wd.x,max(wd.y,.0)*.4+.01,wd.z))); c=mix(c,mix(mix(uSkyH,fc,.35),uCloud*.86,hv*.75),clamp(f,0.,1.)); }
    if(D>=1.&&uFog>.006){ float hv=smoothstep(.006,.022,uFog); vec3 q=wd/(max(wd.y,0.)+.25); c=mix(c,mix(uSkyH,uCloud*.86,.75),hv*(.80+.2*fb(q.xz*1.4+uTime*.05))); }
    gl_FragColor=vec4(c,1.); }` });
const blurMat = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, vertexShader: FSQ, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform vec2 d; uniform float th; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-4;i<=4;i++){ float g=exp(-float(i*i)*.09); vec3 c=texture2D(t,vUv+d*float(i)).rgb; if(th>0.){ float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)); c*=smoothstep(th,th+.25,m)*(.35+.65*smoothstep(.1,.45,m-n)); } s+=c*g; w+=g; } gl_FragColor=vec4(s/w,1.); }` });
const endMat = new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: { t: { value: null }, b: { value: null }, uPx: { value: new THREE.Vector2() }, uBloom: { value: 0 }, uTime: U.uTime, uSat: { value: 1 }, uVig: { value: .3 }, uSpeed: { value: 0 }, uK: { value: 1 }, uTintE: { value: new THREE.Color(1, 1, 1) }, uScan: { value: 0 } }, vertexShader: FSQ, fragmentShader: `varying vec2 vUv; uniform sampler2D t,b; uniform vec2 uPx; uniform vec3 uTintE; uniform float uBloom,uTime,uSat,uVig,uSpeed,uK,uScan;
  float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
  void main(){ vec2 p=1./uPx; vec3 m=texture2D(t,vUv).rgb; vec3 a=texture2D(t,vUv+vec2(-1.,-1.)*p*.75).rgb,c=texture2D(t,vUv+vec2(1.,-1.)*p*.75).rgb,d=texture2D(t,vUv+vec2(-1.,1.)*p*.75).rgb,e=texture2D(t,vUv+vec2(1.,1.)*p*.75).rgb; float la=lu(a),lc=lu(c),ld=lu(d),le=lu(e),lm=lu(m); vec2 g=vec2(-((la+lc)-(ld+le)),(la+ld)-(lc+le)); float r=max((la+lc+ld+le)*.03,.008); g=clamp(g/(min(abs(g.x),abs(g.y))+r),-6.,6.)*p; vec3 x=.5*(texture2D(t,vUv+g*(1./3.-.5)).rgb+texture2D(t,vUv+g*(2./3.-.5)).rgb),y=x*.5+.25*(texture2D(t,vUv-g*.5).rgb+texture2D(t,vUv+g*.5).rgb); float ly=lu(y),mn=min(lm,min(min(la,lc),min(ld,le))),mx=max(lm,max(max(la,lc),max(ld,le))); vec3 o=(ly<mn||ly>mx)?x:y;
    o+=texture2D(b,vUv).rgb*uBloom; float l=lu(o); o=mix(vec3(l),o,uSat)*uTintE; vec2 q=vUv-.5; float v=dot(q,q); o*=1.-uVig*smoothstep(.12,.55,v);
    if(uSpeed>.01){ float an=atan(q.y,q.x)*38.; float n=h21(vec2(floor(an),floor(uTime*14.))); float len=length(q*vec2(1.25,1.)); float s=step(1.-uSpeed*.45,n)*smoothstep(.50,.62,len+h21(vec2(floor(an),3.))*.08)*step(abs(fract(an)-.5),.32*smoothstep(.45,.75,len)); o=mix(o,vec3(1.),s*.72); }
    if(uScan>0.){ o=mix(o,vec3(l*.8,l*1.05,l*.9),.6*uScan); }
    o+=(h21(floor(gl_FragCoord.xy/uK)+floor(uTime*8.))-.5)*.022; gl_FragColor=vec4(o,1.); }` });

export class Gfx {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
    THREE.ColorManagement.enabled = false;
    this.scene = new THREE.Scene(); this.fx = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(58, 16 / 9, .12, 1500);
    const s = this.sun = new THREE.DirectionalLight(0xffffff, 1); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); this.reach(58); s.shadow.camera.near = 10; s.shadow.camera.far = 420; s.shadow.bias = -.0006; s.shadow.normalBias = .05; s.shadow.radius = 1.2; this.scene.add(s, s.target);
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q); this.oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.scale = 1; this.dpr = 1; this.bloom = 1; this.w = this.h = 0;
  }
  reach(d) { const c = this.sun.shadow.camera; c.left = c.bottom = -d; c.right = c.top = d; c.updateProjectionMatrix(); this.sr = d; }
  size(w, h, dpr) {
    const W = Math.max(64, Math.round(w * dpr)), H = Math.max(64, Math.round(h * dpr)); if (W === this.w && H === this.h) return; this.w = W; this.h = H; this.r.setSize(W, H, false); this.cam.aspect = W / H; this.cam.updateProjectionMatrix();
    for (const k of ['g', 'c', 'b1', 'b2']) this[k]?.dispose(); this.dt?.dispose();
    this.dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false };
    this.g = new THREE.WebGLRenderTarget(W, H, { count: 2, ...o, depthTexture: this.dt }); this.g.textures[0].minFilter = this.g.textures[0].magFilter = THREE.LinearFilter;
    this.c = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }); this.c.depthTexture = this.dt;
    const q = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; this.b1 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, q); this.b2 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, q);
  }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.oc); }
  render(t, focus) {
    const r = this.r, cam = this.cam, k = this.h / 900; U.uDot.value = .175 / Math.max(.55, k); cam.updateMatrixWorld();
    const s = this.sun, d = U.uSunDir.value, tx = this.sr * 2 / 2048 * 4; s.target.position.set(Math.round(focus.x / tx) * tx, focus.y, Math.round(focus.z / tx) * tx); s.position.copy(s.target.position).addScaledVector(d, 200); s.target.updateMatrixWorld();
    r.info.reset(); r.setRenderTarget(this.g); r.setClearColor(0, 0); r.clear(); r.render(this.scene, cam);
    const u = compMat.uniforms; u.tC.value = this.g.textures[0]; u.tN.value = this.g.textures[1]; u.tD.value = this.dt; u.uPx.value.set(this.w, this.h); u.uPI.value.copy(cam.projectionMatrixInverse); u.uP.value.copy(cam.projectionMatrix); u.uVI.value.copy(cam.matrixWorld); u.uV.value.copy(cam.matrixWorldInverse); u.uCam.value.copy(cam.position); u.uK.value = Math.max(.7, k);
    this.c.depthTexture = null; this.c0 ||= null; this.pass(compMat, this.cc());
    r.setRenderTarget(this.fxT()); r.render(this.fx, cam);
    const bl = this.bloom * U.uNight.value; if (bl > .02) { blurMat.uniforms.t.value = this.cc().texture; blurMat.uniforms.th.value = .62; blurMat.uniforms.d.value.set(1.6 / this.b1.width, 0); this.pass(blurMat, this.b1); blurMat.uniforms.t.value = this.b1.texture; blurMat.uniforms.th.value = 0; blurMat.uniforms.d.value.set(0, 1.6 / this.b1.height); this.pass(blurMat, this.b2); }
    const e = endMat.uniforms; e.t.value = this.cc().texture; e.b.value = this.b2.texture; e.uPx.value.set(this.w, this.h); e.uBloom.value = bl > .02 ? bl * .55 : 0; e.uK.value = Math.max(1, k); this.pass(endMat, null);
  }
  // The painted picture and the depth it was made from live in two targets, so glows can still hide behind walls.
  cc() { if (!this.cT || this.cT.width !== this.w || this.cT.height !== this.h) { this.cT?.dispose(); this.fT?.dispose(); this.cT = new THREE.WebGLRenderTarget(this.w, this.h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); } return this.cT; }
  fxT() { if (!this.fT) { this.fT = new THREE.WebGLRenderTarget(this.w, this.h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, depthTexture: this.dt }); this.fT.texture = this.cT.texture; } return this.fT; }
}
// how much light there is at a place: the whole city, or one lit street of it
export const pwAt = (x, z) => { let k = U.uPower.value; if (k > .99) return k; for (const v of U.uLit.value) if (v.w > 0 && Math.hypot(x - v.x, z - v.y) < v.z) k = Math.max(k, v.w); return k; };
export const post = endMat.uniforms, air = compMat.uniforms;

// ---- light and weather
const C = (r, g, b) => new THREE.Color(r, g, b);
const SKY = { // sun colour, shade, sky top, horizon, cloud
  day: [C(1.06, 1.0, .88), C(.50, .50, .78), C(.16, .52, .86), C(.70, .90, .93), C(1, 1, .98)],
  gold: [C(1.14, .84, .56), C(.50, .38, .66), C(.36, .36, .70), C(1.0, .66, .36), C(1.0, .78, .62)],
  night: [C(.40, .48, .78), C(.23, .25, .48), C(.035, .055, .17), C(.13, .17, .36), C(.20, .23, .42)],
  rain: [C(.78, .80, .86), C(.46, .48, .68), C(.36, .42, .54), C(.60, .66, .72), C(.56, .60, .68)],
  rainN: [C(.36, .42, .66), C(.23, .25, .46), C(.045, .06, .15), C(.14, .17, .30), C(.15, .17, .29)],
};
const mixS = (a, b, t) => a.map((c, i) => c.clone().lerp(b[i], t));
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// hour 0..24, rain 0..1
export function setSky(hour, rain, cover) {
  const up = Math.sin((hour - 6) / 12 * Math.PI), night = 1 - ss(-.12, .10, up), gold = ss(-.12, .06, up) * (1 - ss(.16, .42, up)); let s = mixS(SKY.night, SKY.day, ss(-.05, .3, up)); s = mixS(s, SKY.gold, gold * .92); const w = mixS(SKY.rain, SKY.rainN, night); s = mixS(s, w, Math.min(1, rain * 1.1));
  U.uSunCol.value.copy(s[0]); U.uShade.value.copy(s[1]); air.uSkyT.value.copy(s[2]); air.uSkyH.value.copy(s[3]); air.uCloud.value.copy(s[4]); U.uNight.value = night; U.uRain.value = rain; air.uCover.value = Math.max(cover ?? .42, rain * .95);
  const az = (hour - 12) / 12 * Math.PI * .92, el = Math.max(.22, Math.abs(up) * .9); if (night > .5) U.uSunDir.value.set(-.35, .62, -.62).normalize(); else U.uSunDir.value.set(-Math.sin(az) * .9, el, .42).normalize();
  air.uFog.value = .0016 + rain * .0022 + night * .0006; U.uWind.value = .28 + rain * .5; post.uSat.value = 1.08; post.uVig.value = .22 + night * .16;
}

// ---- rain that falls around the camera
export function makeRain(n = 2600) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const o = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) o[i] = Math.random(); g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime: U.uTime, uRain: U.uRain, uC: { value: new THREE.Vector3() }, uNight: U.uNight, uDry: { value: 0 } }, vertexShader: `attribute vec4 o; uniform float uTime,uRain,uDry; uniform vec3 uC; varying float a; void main(){ float B=26.; vec3 v=vec3(1.8,-21.-o.w*7.,.7); vec3 p=vec3(o.x*B,o.y*18.,o.z*B)+v*uTime; p=mod(p-uC+vec3(B*.5,7.,B*.5),vec3(B,18.,B))+uC-vec3(B*.5,7.,B*.5); vec3 d=normalize(v); vec3 e=normalize(cross(d,normalize(p-cameraPosition))); float far=length(p-cameraPosition); vec3 w=p+e*position.x*(.006+far*.0011)+d*position.y*(-.75-o.w*.5); a=step(o.w*.98,uRain)*smoothstep(1.+uDry,2.6+uDry*1.3,far); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`, fragmentShader: `varying float a; uniform float uNight; void main(){ if(a<.02) discard; gl_FragColor=vec4(mix(vec3(.93,.97,1.),vec3(.62,.72,.95),uNight),.42*a); }` }); const r = new THREE.Mesh(g, m); r.frustumCulled = false; r.renderOrder = 9; return r; }
