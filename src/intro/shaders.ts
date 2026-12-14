export const cloudVert = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime, uAct, uK, uSize, uFade;
varying float vA; varying vec3 vC;
void main(){
  vec3 p = position;
  float ph = aSeed.x * 6.2831;
  p += vec3(sin(uTime*.4+ph), cos(uTime*.33+ph*1.3), sin(uTime*.27+ph*.7)) * .16;
  float a = smoothstep(aSeed.y*.5, aSeed.y*.5+.5, uAct);
  p *= mix(.15, 1., a);
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1., uSize * (.55 + aSeed.z*.9) * uK / (-mv.z));
  vA = a * uFade * (.3 + .7*aSeed.w);
  vC = mix(vec3(.12,.42,1.), vec3(.5,.95,1.), aSeed.w*(.5+.5*sin(uTime*.8+ph)));
}`
export const cloudFrag = /* glsl */ `
varying float vA; varying vec3 vC;
void main(){
  float d = length(gl_PointCoord-.5);
  float m = smoothstep(.5, .0, d);
  gl_FragColor = vec4(vC*(1.+m*.5), m*m*vA);
}`

export const dustVert = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime, uK, uSize, uFade;
varying float vA;
void main(){
  vec3 p = position;
  p.y += mod(uTime*(.15+aSeed.x*.3) + aSeed.y*30., 40.) - 20.;
  p.y = mod(p.y + 20., 40.) - 20.;
  p.x += sin(uTime*.2 + aSeed.z*20.) * .6;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = max(1., uSize * (.5 + aSeed.w) * uK / (-mv.z));
  vA = uFade * (.25 + .6*aSeed.w);
}`
export const dustFrag = /* glsl */ `
varying float vA;
void main(){ float d = length(gl_PointCoord-.5); float m = smoothstep(.5,.0,d); gl_FragColor = vec4(vec3(.45,.75,1.), m*vA); }`

export const lineVert = /* glsl */ `
attribute float aA; attribute vec3 aC;
varying float vA; varying vec3 vC;
void main(){ vA = aA; vC = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`
export const lineFrag = /* glsl */ `
varying float vA; varying vec3 vC;
void main(){ gl_FragColor = vec4(vC * 1.25, vA); }`

export const energyVert = /* glsl */ `
attribute float aU; attribute float aPh;
uniform float uTime, uFade;
varying float vA;
void main(){
  float pulse = smoothstep(.0, .12, abs(fract(aU*1. - uTime*.07 - aPh) - .5)) ;
  float head = pow(max(0., 1. - abs(fract(aU - uTime*.06 - aPh) - .0)*6.), 2.);
  vA = uFade * (.07 + .5*head);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`
export const energyFrag = /* glsl */ `
varying float vA;
void main(){ gl_FragColor = vec4(.25,.65,1., vA); }`

export const morphVert = /* glsl */ `
attribute vec3 aSrc; attribute vec3 aTgt; attribute vec3 aCol; attribute vec3 aSrcCol; attribute vec4 aSeed; attribute float aPT;
uniform float uMorph, uTime, uK, uSize, uSrcSize, uBreath, uOut, uIntroT;
varying vec3 vC; varying float vA;
float sm5(float t){ return t*t*t*(t*(t*6.-15.)+10.); }
void main(){
  float delay = aSeed.x * .42;
  float p = clamp((uMorph - delay) / (1. - .42), 0., 1.);
  float e = sm5(p);
  vec3 d = aTgt - aSrc;
  vec3 perp = normalize(cross(d, vec3(0.,0.,1.)) + vec3(1e-4, 0., 0.));
  float arc = sin(3.14159 * e);
  vec3 swirl = perp * arc * (1.2 + aSeed.y * 4.2) * (aSeed.z - .5) * 2.;
  swirl += vec3(sin(uTime*1.1 + aSeed.w*30.), cos(uTime*.9 + aSeed.y*40.), sin(uTime*.7 + aSeed.z*50.)) * .25 * arc;
  vec3 pos = mix(aSrc, aTgt, e) + swirl;
  pos += vec3(sin(uTime*.8 + aSeed.x*40.), cos(uTime*.7 + aSeed.y*40.), 0.) * .02 * uBreath * e;
  vec4 mv = modelViewMatrix * vec4(pos, 1.);
  gl_Position = projectionMatrix * mv;
  float sz = mix(uSrcSize, uSize, e) * (1. + arc * .5 * aSeed.y);
  gl_PointSize = max(1.2, sz * uK / (-mv.z));
  // settled particles shimmer gently; colours are fixed per particle (never read from any photograph)
  float tw = .85 + .3 * sin(uTime * 2.2 + aSeed.x * 40.);
  vec3 final = min(aCol * tw, vec3(1.4));
  vC = mix(aSrcCol, final, smoothstep(.2,.85,e));
  vC += vec3(.1,.35,.6) * arc * .6;
  vA = smoothstep(aPT, aPT + .45, uIntroT) * (1. - uOut);
}`
export const morphFrag = /* glsl */ `
varying vec3 vC; varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  float m = smoothstep(.5, .34, d);
  if (m < .01) discard;
  gl_FragColor = vec4(vC, m * vA);
}`
