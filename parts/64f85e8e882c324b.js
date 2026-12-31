// How the view moves when you walk: two dips per stride, weight shifting from foot to foot, a small nod at every footfall.
// It follows the distance really covered, so it stops against a wall, and it fades in and out so that it never jumps.
const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
export class Gait {
  constructor(gain = 1, rnd = Math.random) { this.gain = gain; this.rnd = rnd; this.phase = 0; this.amt = 0; this.run = 0; this.v = 0; this.foot = 0; this.vary = 1; this.next = 1; this.t = 0; this.up = this.side = this.roll = this.pitch = 0; }
  update(dt, dist) {
    if (dt <= 0) return this; this.t += dt; this.v = mix(this.v, dist / dt, 1 - Math.exp(-dt * 10)); const v = this.v, on = Math.min(1, v / 1.1);
    this.amt = mix(this.amt, v > 0.12 ? on : 0, 1 - Math.exp(-dt * (v > 0.12 ? 6 : 7))); this.run = mix(this.run, Math.max(0, Math.min(1, (v - 2.2) / 1.6)), 1 - Math.exp(-dt * 4));
    // steps per second, as people do it: longer steps AND more of them when going faster
    const f = v > 0.12 ? Math.min(2.9, 1.15 + 0.42 * v) : 0; this.phase += f * dt / 2; const foot = Math.floor(this.phase * 2); if (foot !== this.foot) { this.foot = foot; this.next = 0.86 + this.rnd() * 0.28; } this.vary = mix(this.vary, this.next, 1 - Math.exp(-dt * 6));
    const a = this.amt * this.gain, p = this.phase * TAU, s = 2 * p, k = a * this.vary, r = this.run;
    this.up = k * mix(0.020, 0.026, r) * (-Math.cos(s) - 0.22 * Math.cos(2 * s + 0.5)); // lowest just as a foot lands
    this.side = k * mix(0.017, 0.013, r) * Math.sin(p);
    this.roll = k * mix(0.0040, 0.0052, r) * Math.sin(p + 0.35);
    this.pitch = k * mix(0.0032, 0.0052, r) * Math.sin(s + 0.9);
    this.yaw = k * 0.0028 * Math.sin(p + 0.9);
    this.up += this.gain * (1 - this.amt) * 0.0022 * Math.sin(this.t * 1.5); // breathing while standing still
    return this;
  }
}
