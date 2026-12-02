// The painterly 3D room + the stickman hero + his body cutaway, posed per frame
// from story.ts. Room geometry uses the skill's two-tone shading (shade.ts) and
// hand-painted Canvas2D textures (paint.ts); the hero and cutaway are lit flat
// billboards on the NOINK layer (cardshade.ts), so the world ink pass never
// outlines them. The camera pushes into the chest to enter the cutaway and pulls
// back out to the room — one continuous world.
import * as THREE from "three";
import { twoTone, TONE, CHAR, untone } from "./shade";
import { cardShade, CARD_K } from "./cardshade";
import { NOINK } from "./ink";
import { ROOM } from "./lights";
import { wallTex, floorTex, rugTex, couchTex, lightPoolTex, blobTex, artTex, bodyBackdropTex } from "./paint";
import { Pen, drawBody, drawCutaway, BodyOpts, CutawayOpts } from "./toon";
import { camAt, charAt, bodyAt, cutawayAt, clamp01 } from "./story";

const SU = 0.0018; // metres per design unit: 1000 units = 1.8 m
const lam = (map: THREE.Texture, extra: Partial<THREE.MeshLambertMaterialParameters> = {}) =>
  twoTone(new THREE.MeshLambertMaterial({ map, ...extra }));

const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true;
  return m;
};

export class World {
  root = new THREE.Group();
  private bodyMesh: THREE.Mesh;
  private cutMesh: THREE.Mesh;
  private bodyCv: HTMLCanvasElement;
  private cutCv: HTMLCanvasElement;
  private bodyTex: THREE.CanvasTexture;
  private cutTex: THREE.CanvasTexture;
  private backdrop: THREE.Mesh;
  private sun: THREE.DirectionalLight;
  private lamp: THREE.PointLight;
  private hemi: THREE.HemisphereLight;
  private fog: THREE.Fog;
  private seed = 7;

  constructor() {
    const scene = this.root;
    // ---- lights (directional first: shade.ts reads light 0 as the sun) ----
    this.sun = new THREE.DirectionalLight(ROOM.sunCol, ROOM.sunI);
    this.sun.position.set(-6, 7, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.left = -8; this.sun.shadow.camera.right = 8;
    this.sun.shadow.camera.top = 8; this.sun.shadow.camera.bottom = -8;
    this.sun.shadow.camera.far = 30;
    this.sun.shadow.bias = ROOM.bias; this.sun.shadow.normalBias = ROOM.normalBias;
    scene.add(this.sun);
    this.hemi = new THREE.HemisphereLight(ROOM.sky, ROOM.ground, ROOM.hemiI);
    scene.add(this.hemi);
    this.lamp = new THREE.PointLight(0xffb36b, 14, 9, 2);
    this.lamp.position.set(-3.8, 1.7, -2.2);
    scene.add(this.lamp);

    this.fog = new THREE.Fog(ROOM.fog, ROOM.fogNear, ROOM.fogFar);

    // ---- room shell ----
    const wallM = lam(wallTex()); wallM.map!.repeat.set(3, 1.4);
    const floorM = lam(floorTex()); floorM.map!.repeat.set(3, 2.4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 9), floorM);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.5); floor.receiveShadow = true;
    scene.add(floor);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(11, 5), wallM);
    back.position.set(0, 2.5, -3); back.receiveShadow = true;
    scene.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), wallM);
    left.rotation.y = Math.PI / 2; left.position.set(-5, 2.5, 0.5); left.receiveShadow = true;
    scene.add(left);
    const right = new THREE.Mesh(new THREE.PlaneGeometry(9, 5), wallM);
    right.rotation.y = -Math.PI / 2; right.position.set(5, 2.5, 0.5); right.receiveShadow = true;
    scene.add(right);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(11, 9), lam(wallTex()));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 5, 0.5);
    scene.add(ceil);
    // baseboards
    const baseM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#8a5a3a"; g.fillRect(0, 0, 4, 4); return c; })()));
    scene.add(box(11, 0.22, 0.06, baseM, 0, 0.11, -2.97));
    scene.add(box(0.06, 0.22, 9, baseM, -4.97, 0.11, 0.5));
    scene.add(box(0.06, 0.22, 9, baseM, 4.97, 0.11, 0.5));

    // ---- window (left wall) with bright pane for bloom ----
    const winG = new THREE.Group(); winG.position.set(-4.94, 2.3, 0.6); winG.rotation.y = Math.PI / 2;
    const frameM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#6a4a2e"; g.fillRect(0, 0, 4, 4); return c; })()));
    winG.add(box(2.4, 0.12, 0.1, frameM, 0, 1.25, 0));
    winG.add(box(2.4, 0.12, 0.1, frameM, 0, -1.25, 0));
    winG.add(box(0.12, 2.6, 0.1, frameM, -1.2, 0, 0));
    winG.add(box(0.12, 2.6, 0.1, frameM, 1.2, 0, 0));
    winG.add(box(0.08, 2.5, 0.06, frameM, 0, 0, 0));
    winG.add(box(2.3, 0.08, 0.06, frameM, 0, 0, 0));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.4),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.5), fog: false }));
    pane.position.z = -0.02;
    winG.add(pane);
    // distant hill through the window
    const hill = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.1),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.45, 0.62, 0.42), fog: false }));
    hill.position.set(0, -0.65, -0.06);
    winG.add(hill);
    scene.add(winG);
    // light pool on the floor
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6),
      new THREE.MeshBasicMaterial({ map: lightPoolTex(), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(-3.2, 0.02, 0.6);
    scene.add(pool);

    // ---- rug ----
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.8), lam(rugTex()));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.015, 0.4); rug.receiveShadow = true;
    scene.add(rug);

    // ---- couch (right) ----
    const couchM = lam(couchTex()); couchM.map!.repeat.set(2, 1);
    const couch = new THREE.Group(); couch.position.set(3.4, 0, -1.2); couch.rotation.y = -Math.PI / 2;
    couch.add(box(2.6, 0.55, 1.05, couchM, 0, 0.45, 0)); // seat base
    couch.add(box(2.6, 0.85, 0.3, couchM, 0, 0.95, -0.42)); // back
    couch.add(box(0.32, 0.75, 1.05, couchM, -1.3, 0.65, 0)); // arms
    couch.add(box(0.32, 0.75, 1.05, couchM, 1.3, 0.65, 0));
    couch.add(box(1.15, 0.22, 0.9, couchM, -0.62, 0.8, 0.05)); // cushions
    couch.add(box(1.15, 0.22, 0.9, couchM, 0.62, 0.8, 0.05));
    const pillowM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#d9a441"; g.fillRect(0, 0, 4, 4); return c; })()));
    couch.add(box(0.5, 0.5, 0.18, pillowM, -0.9, 1.05, -0.25, 0.3));
    scene.add(couch);

    // ---- lamp (back-left corner) ----
    const lampG = new THREE.Group(); lampG.position.set(-3.8, 0, -2.2);
    const poleM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#4a3426"; g.fillRect(0, 0, 4, 4); return c; })()));
    lampG.add(box(0.5, 0.06, 0.5, poleM, 0, 0.03, 0));
    lampG.add(box(0.07, 1.5, 0.07, poleM, 0, 0.8, 0));
    const shadeM = new THREE.MeshLambertMaterial({ color: 0xf7d9a0, emissive: 0xffb36b, emissiveIntensity: 0.55, side: THREE.DoubleSide });
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.5, 20, 1, true), shadeM);
    shade.position.y = 1.65;
    lampG.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.8), fog: false }));
    bulb.position.y = 1.6;
    lampG.add(bulb);
    scene.add(lampG);

    // ---- plant (back-right corner) ----
    const plantG = new THREE.Group(); plantG.position.set(4.3, 0, -2.5);
    const potM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#b5653f"; g.fillRect(0, 0, 4, 4); return c; })()));
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.5, 14), potM);
    pot.position.y = 0.25; pot.castShadow = true;
    plantG.add(pot);
    const leafM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#4a7a3a"; g.fillRect(0, 0, 4, 4); return c; })()));
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.28 + (i % 3) * 0.08, 10, 8), leafM);
      const a = (i / 7) * Math.PI * 2;
      s.position.set(Math.cos(a) * 0.22, 0.75 + (i % 3) * 0.22, Math.sin(a) * 0.22);
      s.castShadow = true;
      plantG.add(s);
    }
    scene.add(plantG);

    // ---- picture frames (back wall) ----
    const frameWood = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#6a4a2e"; g.fillRect(0, 0, 4, 4); return c; })()));
    const mkFrame = (x: number, y: number, w: number, h: number, seed: number) => {
      const grp = new THREE.Group(); grp.position.set(x, y, -2.96);
      grp.add(box(w + 0.1, 0.07, 0.05, frameWood, 0, h / 2, 0));
      grp.add(box(w + 0.1, 0.07, 0.05, frameWood, 0, -h / 2, 0));
      grp.add(box(0.07, h, 0.05, frameWood, -w / 2, 0, 0));
      grp.add(box(0.07, h, 0.05, frameWood, w / 2, 0, 0));
      const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam(artTex(seed)));
      art.position.z = 0.01;
      grp.add(art);
      scene.add(grp);
    };
    mkFrame(-1.8, 2.9, 1.3, 0.95, 1);
    mkFrame(1.6, 3.0, 1.0, 0.75, 2);

    // ---- bookshelf (right wall) ----
    const shelfM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = "#7a4a2e"; g.fillRect(0, 0, 4, 4); return c; })()));
    const shelf = new THREE.Group(); shelf.position.set(4.75, 0, 1.6); shelf.rotation.y = -Math.PI / 2;
    shelf.add(box(1.6, 2.2, 0.32, shelfM, 0, 1.1, 0));
    for (let s = 0; s < 3; s++) {
      shelf.add(box(1.44, 0.05, 0.3, shelfM, 0, 0.55 + s * 0.55, 0.02));
      let bx = -0.66;
      const cols = ["#c0353a", "#3f6fb5", "#5d7a3a", "#d9a441", "#7b5ac9", "#b5653f"];
      for (let b = 0; b < 6; b++) {
        const bw = 0.09 + ((b * 7 + s * 3) % 4) * 0.02;
        const bookM = lam(new THREE.CanvasTexture((() => { const c = document.createElement("canvas"); c.width = c.height = 4; const g = c.getContext("2d")!; g.fillStyle = cols[(b + s) % cols.length]; g.fillRect(0, 0, 4, 4); return c; })()));
        shelf.add(box(bw, 0.38, 0.2, bookM, bx + bw / 2, 0.78 + s * 0.55, 0.05));
        bx += bw + 0.02;
      }
    }
    scene.add(shelf);

    // ---- body backdrop (warm interior, fades in during the cutaway) ----
    // Small sphere around the torso so it sits in front of the room's back wall;
    // the camera is inside it while in the cutaway, seeing its warm interior.
    this.backdrop = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 24, 16),
      new THREE.MeshBasicMaterial({ map: bodyBackdropTex(), side: THREE.BackSide, transparent: true, opacity: 0, fog: false, depthWrite: false })
    );
    this.backdrop.position.set(0, 0.8, 0);
    this.backdrop.layers.set(NOINK);
    scene.add(this.backdrop);

    // ---- character billboards ----
    const mkCard = (w: number, h: number, z: number) => {
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
      const mat = cardShade(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, transparent: false }));
      mat.alphaToCoverage = false;
      const geo = new THREE.PlaneGeometry(600 * SU, 1000 * SU);
      geo.translate(0, (975 - 500) * SU, 0);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, 0, z);
      mesh.layers.set(NOINK);
      mesh.receiveShadow = true;
      mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
      scene.add(mesh);
      return { cv, tex, mesh };
    };
    const body = mkCard(600, 1000, 0);
    const cut = mkCard(600, 1000, 0.02);
    this.bodyCv = body.cv; this.bodyTex = body.tex; this.bodyMesh = body.mesh;
    this.cutCv = cut.cv; this.cutTex = cut.tex; this.cutMesh = cut.mesh;

    // ---- contact shadow blob ----
    // The skill's multiply blend expects an opaque white-to-gray map; this
    // custom texture has alpha, so use normal transparency to avoid a dark rectangle.
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.7),
      new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false,
        fog: false, toneMapped: false, side: THREE.DoubleSide }));
    blob.rotation.x = -Math.PI / 2; blob.position.set(0, 0.03, 0.1);
    blob.layers.set(NOINK);
    blob.renderOrder = 1;
    scene.add(blob);

    // ---- sync the two-tone + card uniforms from the room preset ----
    TONE.uLitCol.value.set(ROOM.lit[0], ROOM.lit[1], ROOM.lit[2]);
    TONE.uShadeCol.value.set(ROOM.shade[0], ROOM.shade[1], ROOM.shade[2]);
    TONE.uShadeLift.value.set(ROOM.lift[0], ROOM.lift[1], ROOM.lift[2]);
    TONE.uLambert.value = ROOM.lambert; TONE.uSideK.value = ROOM.sideK; TONE.uTerm.value = ROOM.term;
    TONE.uSat.value = 1.08;
    CHAR.uCharTint.value.set(ROOM.charTint[0], ROOM.charTint[1], ROOM.charTint[2]);
    CHAR.uCharShade.value = ROOM.charShade; CHAR.uGrad.value = ROOM.charGrad;
    CHAR.uBodyGrad.value = ROOM.bodyGrad; CHAR.uSideTint.value.set(ROOM.sideTint[0], ROOM.sideTint[1], ROOM.sideTint[2]);
  }

  /** pose everything for frame f; returns the camera look target */
  update(f: number, camera: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / 30;
    camera.layers.enable(NOINK); // billboards/backdrop live on the NOINK layer
    const cam = camAt(f);
    camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
    camera.fov = cam.fov;
    const target = new THREE.Vector3(cam.look[0], cam.look[1], cam.look[2]);
    camera.lookAt(target);
    camera.rotateZ((cam.roll * Math.PI) / 180);
    camera.updateProjectionMatrix();

    // fog + backdrop follow the cutaway amount
    const cut = cutawayAt(f);
    scene.fog = this.fog;
    this.fog.color.copy(untone(new THREE.Color(ROOM.fog)));
    (this.backdrop.material as THREE.MeshBasicMaterial).opacity = cut * 0.96;

    // ---- character ----
    const ch = charAt(f);
    const blink = (t % 2.7) < 0.13 ? 1 : 0;
    const face = {
      eyeWide: ch.eyeWide, brow: ch.brow, mouth: ch.mouth, puff: ch.puff,
      smile: ch.expr === "relief" ? 1 : 0, blink, lookX: Math.sin(t * 0.7) * 0.4,
    };
    const bodyOpts: BodyOpts = {
      chest: ch.chest, lean: ch.lean, wobble: ch.wobble, wobbleHz: ch.wobbleHz,
      time: t, jerk: ch.jerk, face, sweat: ch.sweat,
      armMode: ch.expr === "panic" ? "flail" : ch.expr === "gasp" ? "up" : "down",
    };
    const bg = this.bodyCv.getContext("2d")!;
    bg.setTransform(1, 0, 0, 1, 0, 0);
    bg.clearRect(0, 0, 600, 1000);
    drawBody(new Pen(bg), bodyOpts);
    this.bodyTex.needsUpdate = true;

    // ---- cutaway ----
    const bd = bodyAt(f);
    const cutOpts: CutawayOpts = {
      o2: bd.o2, co2: bd.co2, alarm: bd.alarm, diaContract: bd.diaContract,
      diaPulse: bd.diaPulse, lungVol: bd.lungVol, signal: bd.signal,
      time: t, face, seed: this.seed,
    };
    const cg = this.cutCv.getContext("2d")!;
    cg.setTransform(1, 0, 0, 1, 0, 0);
    cg.clearRect(0, 0, 600, 1000);
    drawCutaway(new Pen(cg), cutOpts);
    this.cutTex.needsUpdate = true;

    // billboard orientation + crossfade
    this.bodyMesh.quaternion.copy(camera.quaternion);
    this.cutMesh.quaternion.copy(camera.quaternion);
    (this.bodyMesh.material as THREE.MeshLambertMaterial).opacity = 1;
    this.bodyMesh.visible = cut < 0.98;
    this.cutMesh.visible = cut > 0.02;
    // fade the cutaway card in/out via material opacity (transparent when fading)
    const cm = this.cutMesh.material as THREE.MeshLambertMaterial;
    cm.transparent = cut < 0.999;
    cm.opacity = clamp01(cut);

    // lamp flicker (very subtle, warm)
    this.lamp.intensity = 14 + Math.sin(t * 7.3) * 0.4 + Math.sin(t * 13.7) * 0.3;

    return target;
  }
}
