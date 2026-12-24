// Coda mistica: una texture piegata lungo una curva animata (Phaser Rope).
const N = 16;
export class Tail {
  constructor(scene, key, depth, seed = 0) {
    this.pts = Array.from({ length: N }, (_, i) => new Phaser.Math.Vector2(i * 10, 0)); this.seed = seed;
    this.o = scene.add.rope(0, 0, key, null, this.pts, true).setDepth(depth); this.len = 1; this.L = 300; this.w = 1; this.a = 0; this.i = 0; this.tip = { x: 0, y: 0 };
  }
  // a = angolo dalla verticale, x/y = attaccatura
  update(x, y, t, s = 1) {
    if (!this.o.active) return;
    const z = this.w * s * (.35 + .65 * Math.min(1, this.len)), step = this.L * this.len * s / (N - 1); let px = 0, py = 0;
    for (let k = 0; k < N; k++) { const u = k / (N - 1), g = this.a * (1.15 - u * .35) + Math.sin(t * 2.3 + this.i * 1.7 - u * 3.4) * .42 * u + Math.sin(u * 3) * .28 * Math.sign(this.a || 1); this.pts[k].set(px / z, py / z); px += Math.sin(g) * step; py -= Math.cos(g) * step; }
    // la scala regola lo spessore, i punti la lunghezza
    this.o.setPosition(x, y).setScale(z); this.o.setDirty(); this.tip.x = x + px; this.tip.y = y + py;
  }
  destroy() { this.o.destroy(); }
}
