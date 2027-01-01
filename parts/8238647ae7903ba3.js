// Where you may walk. No graphics in here, so it can be tested on its own.
export class WalkMap {
  constructor(world, radius = 0.32) {
    this.r = radius; this.boundary = world.boundary; this.polys = Object.values(world.buildings); this.circles = [];
    this.segs = []; const loop = (P) => P.forEach((p, i) => this.segs.push([p, P[(i + 1) % P.length], 0]));
    loop(this.boundary); this.polys.forEach(loop);
    for (const h of world.hedges) for (let i = 1; i < h.pts.length; i++) this.segs.push([h.pts[i - 1], h.pts[i], h.w / 2]);
    if (world.door) { const d = world.door, at = (t, n) => [d.o[0] + d.u[0] * t - d.u[1] * n, d.o[1] + d.u[1] * t + d.u[0] * n]; this.segs.push([at(d.hinge, d.n), at(d.hinge + d.dir * d.w * Math.cos(d.open), d.n + d.w * Math.sin(d.open)), 0.03]); } // the door that stands ajar
    for (const o of world.objects) this.circles.push([o.x, o.y, o.r]);
    for (const t of world.trees) this.circles.push([t.x, t.y, t.clear < 1 ? t.r * 0.45 : t.t + 0.05]);
  }
  static inside(p, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
  static near(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return [a[0] + dx * t, a[1] + dy * t]; }
  allowed(p, slack = 0.02) {
    if (!WalkMap.inside(p, this.boundary) || this.polys.some((P) => WalkMap.inside(p, P))) return false;
    for (const [a, b, w] of this.segs) { const q = WalkMap.near(p, a, b); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < this.r + w - slack) return false; }
    return !this.circles.some(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) < this.r + r - slack);
  }
  // move by (dx,dy); slides along whatever is in the way
  move(p, dx, dy) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.08)); let cur = p.slice();
    for (let k = 0; k < n; k++) {
      let q = [cur[0] + dx / n, cur[1] + dy / n];
      for (let it = 0; it < 4; it++) {
        const push = (c, min) => { const ex = q[0] - c[0], ey = q[1] - c[1], d = Math.hypot(ex, ey); if (d < min && d > 1e-6) q = [c[0] + ex / d * min, c[1] + ey / d * min]; };
        for (const [a, b, w] of this.segs) push(WalkMap.near(q, a, b), this.r + w);
        for (const [x, y, r] of this.circles) push([x, y], this.r + r);
      }
      if (!this.allowed(q, 0.05)) break; cur = q;
    }
    return cur;
  }
}
