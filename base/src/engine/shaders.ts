import * as THREE from 'three';

export const OUTLINE_HEX = '#352532'; // warm plum ink; deliberately not black
export const COOL_SHADOW_HEX = '#8090c8';
export const WARM_KEY_HEX = '#ff925e';
export const SHADOW_TINT = new THREE.Color(0.6, 0.55, 0.75);

let ramp: THREE.DataTexture | undefined;
export function threeStepRamp(): THREE.DataTexture {
  if (ramp) return ramp;
  // Linear light values for lit / mid / shadow bands. Nearest sampling makes the cel breaks crisp.
  const values = [236, 174, 112];
  const pixels = new Uint8Array(values.flatMap((v) => [v, v, v, 255]));
  ramp = new THREE.DataTexture(pixels, 3, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
  ramp.magFilter = THREE.NearestFilter;
  ramp.minFilter = THREE.NearestFilter;
  ramp.wrapS = THREE.ClampToEdgeWrapping;
  ramp.wrapT = THREE.ClampToEdgeWrapping;
  ramp.generateMipmaps = false;
  ramp.colorSpace = THREE.NoColorSpace;
  ramp.needsUpdate = true;
  return ramp;
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/** A seamless, repeatable canvas grain with brushed flecks and low-contrast paper fibers. */
export function handPaintedTexture(seed = 17, color = '#d5b98b', size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable for paper texture');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  const rnd = seeded(seed);
  for (let i = 0; i < size * size * 0.12; i++) {
    const x = Math.floor(rnd() * size), y = Math.floor(rnd() * size);
    const alpha = 0.06 + rnd() * 0.12;
    ctx.fillStyle = rnd() > 0.48 ? `rgba(255,244,217,${alpha})` : `rgba(75,48,58,${alpha})`;
    ctx.fillRect(x, y, 1 + Math.floor(rnd() * 3), 1);
  }
  for (let i = 0; i < 260; i++) {
    const x = rnd() * size, y = rnd() * size;
    ctx.strokeStyle = `rgba(72,48,55,${0.025 + rnd() * 0.035})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 4 + rnd() * 12, y + (rnd() - 0.5) * 2);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 2.5);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function painterlyMaterial(color: THREE.ColorRepresentation, texture?: THREE.Texture): THREE.MeshToonMaterial {
  const material = new THREE.MeshToonMaterial({
    color,
    map: texture ?? null,
    gradientMap: threeStepRamp(),
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      'float dotNL = dot( normal, lightDirection );',
      `float celNoise = fract(sin(dot(floor(gl_FragCoord.xy * 0.20), vec2(12.9898, 78.233))) * 43758.5453);\n\tfloat dotNL = dot( normal, lightDirection ) + (celNoise - 0.5) * 0.012;`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      // Rebuild direct-light output with a cool plum tint in genuinely dark toon/shadow regions.
      float directLuma = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722));
      float shadowTintAmount = 1.0 - smoothstep(0.025, 0.30, directLuma);
      vec3 tintedDirect = reflectedLight.directDiffuse * mix(vec3(1.0), vec3(0.60, 0.55, 0.75), shadowTintAmount * 0.58);
      outgoingLight = tintedDirect + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
      // Stable, screen-space grain gives the toon edge a restrained hand-ink wobble.
      float inkNoise = fract(sin(dot(floor(gl_FragCoord.xy * 0.22), vec2(12.9898, 78.233))) * 43758.5453);
      float edgeJitter = (inkNoise - 0.5) * 0.012;
      float rim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.0);
      vec3 reflected = reflect(normalize(-vViewPosition), normalize(normal));
      float hardDisc = step(0.994, dot(reflected, normalize(vec3(-0.25, 0.6, 0.78))));
      outgoingLight += vec3(1.0, 0.39, 0.19) * rim * 0.20;
      outgoingLight += vec3(1.0, 0.72, 0.42) * hardDisc * 0.28;
      outgoingLight *= 1.0 + edgeJitter;
      #include <opaque_fragment>
      `,
    );
  };
  material.customProgramCacheKey = () => 'painted-toon-rim-spec-v1';
  return material;
}

/** Clone and inflate along per-vertex normals; use with BackSide for the hand-ink silhouette shell. */
export function inflateAlongNormals(source: THREE.BufferGeometry, amount: number): THREE.BufferGeometry {
  const geometry = source.clone();
  if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i);
    n.fromBufferAttribute(normal, i).normalize();
    p.addScaledVector(n, amount);
    position.setXYZ(i, p.x, p.y, p.z);
  }
  position.needsUpdate = true;
  geometry.computeBoundingSphere();
  return geometry;
}

export function outlineMaterial(color: THREE.ColorRepresentation = OUTLINE_HEX): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({color, side: THREE.BackSide, toneMapped: false});
}
