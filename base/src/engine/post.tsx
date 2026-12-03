import React, {useMemo} from 'react';
import {Bloom, DepthOfField, EffectComposer, Noise, TiltShift2, Vignette} from '@react-three/postprocessing';
import {BlendFunction, Effect} from 'postprocessing';
import {Uniform} from 'three';

const oilFragment = /* glsl */ `
uniform float oilStrength;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 mean[4]; float moment[4];
  for (int i=0;i<4;i++){ mean[i]=vec3(0.0); moment[i]=0.0; }
  const float r=0.00115;
  for (int y=-2;y<=2;y++) for (int x=-2;x<=2;x++) {
    vec2 o=vec2(float(x),float(y))*r;
    vec3 c=texture2D(inputBuffer,uv+o).rgb;
    int q=(x>=0?1:0)+(y>=0?2:0);
    mean[q]+=c; moment[q]+=dot(c,c);
  }
  float best=1e6; vec3 painted=inputColor.rgb;
  for (int i=0;i<4;i++) {
    mean[i]/=9.0;
    float variance=max(0.0,moment[i]/9.0-dot(mean[i],mean[i]));
    if(variance<best){best=variance;painted=mean[i];}
  }
  outputColor=vec4(mix(inputColor.rgb,painted,oilStrength),inputColor.a);
}`;

class OilPaintEffect extends Effect {
  constructor() {
    super('SubtleKuwaharaOilPaint', oilFragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([['oilStrength', new Uniform(0.32)]]),
    });
  }
}

const warmGradeFragment = /* glsl */ `
uniform float warmth;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c=inputColor.rgb;
  float l=dot(c,vec3(0.2126,0.7152,0.0722));
  c.r+=warmth*(0.16+0.12*l); c.g+=warmth*0.035; c.b-=warmth*(0.07+0.06*l);
  outputColor=vec4(clamp(c,0.0,1.0),inputColor.a);
}`;

class WarmGradeEffect extends Effect {
  constructor() {
    super('WarmPaperGrade', warmGradeFragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([['warmth', new Uniform(0.16)]]),
    });
  }
}

export function PainterlyPost() {
  const oil = useMemo(() => new OilPaintEffect(), []);
  const grade = useMemo(() => new WarmGradeEffect(), []);
  return <EffectComposer multisampling={0}>
    <primitive object={oil} dispose={null} />
    <Bloom intensity={0.28} luminanceThreshold={1.2} luminanceSmoothing={0.15} mipmapBlur />
    <DepthOfField focusDistance={0.30} focalLength={0.024} bokehScale={0.8} height={720} />
    <TiltShift2 blur={0.008} />
    <Noise opacity={0.018} />
    <Vignette offset={0.22} darkness={0.24} eskil={false} />
    <primitive object={grade} dispose={null} />
  </EffectComposer>;
}
