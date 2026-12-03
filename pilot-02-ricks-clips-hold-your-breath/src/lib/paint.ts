// Hand-painted Canvas2D textures for the room (VUXXE skill: paint.ts approach).
// Warm plaster wall, wood plank floor, patterned rug, couch fabric, window light.
import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d")!;
    draw(g);
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    // No mipmaps: generating them on the first GPU upload stalls SwiftShader and
    // blacks the first frame. Linear filtering is plenty for painterly textures.
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    cache.set(key, t);
  }
  return t;
};

const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/** warm plaster with soft mottling */
export const wallTex = () => ctex("wall", 512, 512, (g) => {
  g.fillStyle = "#e8c9a0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = rnd(1, i) * 512, y = rnd(2, i) * 512, r = 8 + rnd(3, i) * 42;
    const warm = rnd(4, i) > 0.5;
    g.fillStyle = warm ? "rgba(214,164,110,0.10)" : "rgba(246,222,182,0.10)";
    g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(5, i) * 3, 0, Math.PI * 2); g.fill();
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(120,80,50,${0.03 + rnd(6, i) * 0.05})`;
    g.fillRect(rnd(7, i) * 512, rnd(8, i) * 512, 2, 2);
  }
});

/** wood plank floor */
export const floorTex = () => ctex("floor", 512, 512, (g) => {
  g.fillStyle = "#a9743f"; g.fillRect(0, 0, 512, 512);
  const rows = 6;
  for (let r = 0; r < rows; r++) {
    const y = (r / rows) * 512, h = 512 / rows;
    g.fillStyle = `hsl(${28 + rnd(9, r) * 8}, ${42 + rnd(10, r) * 10}%, ${38 + rnd(11, r) * 8}%)`;
    g.fillRect(0, y, 512, h);
    // grain
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(70,42,18,${0.08 + rnd(12, r * 40 + i) * 0.12})`;
      g.lineWidth = 1 + rnd(13, r * 40 + i) * 2;
      g.beginPath();
      const gy = y + rnd(14, r * 40 + i) * h;
      g.moveTo(0, gy);
      g.bezierCurveTo(170, gy + (rnd(15, r * 40 + i) - 0.5) * 8, 340, gy + (rnd(16, r * 40 + i) - 0.5) * 8, 512, gy);
      g.stroke();
    }
    // seam
    g.fillStyle = "rgba(50,28,10,0.55)"; g.fillRect(0, y, 512, 3);
    // plank joints
    const jx = rnd(17, r) * 512;
    g.fillRect(jx, y, 3, h);
  }
});

/** patterned rug */
export const rugTex = () => ctex("rug", 512, 512, (g) => {
  g.fillStyle = "#b5653f"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "#8c3b4a"; g.fillRect(28, 28, 456, 456);
  g.fillStyle = "#d9a441"; g.fillRect(52, 52, 408, 408);
  g.fillStyle = "#5d7a3a"; g.fillRect(76, 76, 360, 360);
  g.fillStyle = "#b5653f"; g.fillRect(100, 100, 312, 312);
  // diamond motif
  g.fillStyle = "#f1efe6";
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const x = 140 + i * 58, y = 140 + j * 58;
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4);
    g.fillRect(-11, -11, 22, 22); g.restore();
  }
  // fringe
  g.fillStyle = "#f1efe6";
  for (let i = 0; i < 32; i++) g.fillRect(8 + i * 16, 0, 8, 26);
  for (let i = 0; i < 32; i++) g.fillRect(8 + i * 16, 486, 8, 26);
  // wear
  for (let i = 0; i < 500; i++) {
    g.fillStyle = `rgba(60,30,20,${rnd(18, i) * 0.08})`;
    g.fillRect(rnd(19, i) * 512, rnd(20, i) * 512, 3, 3);
  }
});

/** couch fabric */
export const couchTex = () => ctex("couch", 256, 256, (g) => {
  g.fillStyle = "#5d7a3a"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = rnd(21, i) > 0.5 ? "rgba(255,240,200,0.06)" : "rgba(20,40,15,0.08)";
    g.fillRect(rnd(22, i) * 256, rnd(23, i) * 256, 2, 2);
  }
  // subtle weave
  g.fillStyle = "rgba(0,0,0,0.05)";
  for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 256, 1);
});

/** soft warm light pool (window light on the floor) */
export const lightPoolTex = () => ctex("lightpool", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,236,190,0.85)");
  gr.addColorStop(0.6, "rgba(255,220,150,0.35)");
  gr.addColorStop(1, "rgba(255,210,130,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});

/** contact shadow blob */
export const blobTex = () => ctex("blob", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(30,18,30,0.55)");
  gr.addColorStop(0.7, "rgba(30,18,30,0.28)");
  gr.addColorStop(1, "rgba(30,18,30,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

/** picture frame art (abstract landscape) */
export const artTex = (seed: number) => ctex(`art${seed}`, 256, 192, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 192);
  sky.addColorStop(0, seed % 2 ? "#7fb3e0" : "#f7ae78");
  sky.addColorStop(1, seed % 2 ? "#cfe3f2" : "#e8967c");
  g.fillStyle = sky; g.fillRect(0, 0, 256, 192);
  g.fillStyle = seed % 2 ? "#5d7a3a" : "#8c5a3a";
  g.beginPath();
  g.moveTo(0, 192);
  for (let x = 0; x <= 256; x += 16) g.lineTo(x, 120 + Math.sin(x * 0.05 + seed) * 26);
  g.lineTo(256, 192); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.85)";
  g.beginPath(); g.ellipse(200, 44, 26, 18, 0, 0, Math.PI * 2); g.fill();
});

/** warm body-interior backdrop (inside the cutaway) */
export const bodyBackdropTex = () => ctex("bodybg", 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 240, 40, 256, 256, 360);
  gr.addColorStop(0, "#7a2e35");
  gr.addColorStop(0.55, "#5a1e28");
  gr.addColorStop(1, "#2a0e14");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  // organic mottling
  for (let i = 0; i < 260; i++) {
    const x = rnd(31, i) * 512, y = rnd(32, i) * 512, r = 10 + rnd(33, i) * 50;
    g.fillStyle = rnd(34, i) > 0.5 ? "rgba(160,60,70,0.10)" : "rgba(40,10,16,0.12)";
    g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd(35, i) * 3, 0, Math.PI * 2); g.fill();
  }
  // soft vessel hints
  g.strokeStyle = "rgba(200,90,100,0.16)";
  g.lineWidth = 7;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(rnd(36, i) * 512, 0);
    g.bezierCurveTo(rnd(37, i) * 512, 170, rnd(38, i) * 512, 340, rnd(39, i) * 512, 512);
    g.stroke();
  }
});
