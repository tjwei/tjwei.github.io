/* A Curta in software: the numbers only, no drawing. Used by the demos, the 操作台 and test.mjs.
   Type I: 8 setting, 6 counter, 11 result places. Type II: 11, 8, 15.
   Subtraction is done as on the real machine: the crank always turns the same way and adds the ten's complement. */
(root => {
  const TYPES = { 1: { S: 8, C: 6, R: 11 }, 2: { S: 11, C: 8, R: 15 } };
  const p10 = n => 10n ** BigInt(n);
  class Curta {
    constructor(type = 2) { this.type = type; Object.assign(this, TYPES[type]); this.set = 0n; this.pos = 0; this.res = 0n; this.cnt = 0n; this.rev = false; this.turns = 0; this.shifts = 0; }
    copy() { const c = new Curta(this.type); return Object.assign(c, this); }
    turn(minus = false) {
      const M = p10(this.R), add = this.set * p10(this.pos) % M;
      this.res = (this.res + (minus ? M - add : add)) % M;
      const s = (minus ? -1n : 1n) * (this.rev ? -1n : 1n), N = p10(this.C);
      this.cnt = (this.cnt + s * p10(this.pos) + N) % N; this.turns++;
    }
    /* one step of a program: [name, value, note] */
    do([op, v]) {
      if (op === 'set') this.set = BigInt(v) % p10(this.S);
      else if (op === 'pos') { if (v !== this.pos) this.shifts++; this.pos = Math.max(0, Math.min(this.C - 1, v)); }
      else if (op === 'turn') this.turn(v < 0);
      else if (op === 'rev') this.rev = !!v;
      else if (op === 'clr') { if (v !== 'cnt') this.res = 0n; if (v !== 'res') this.cnt = 0n; }
      return this;
    }
  }
  const digits = (n, len) => String(n).padStart(len, '0').split('').map(Number);          // most significant first
  const turns = (n, note) => Array.from({ length: Math.abs(n) }, (_, i) => ['turn', Math.sign(n), typeof note === 'function' ? note(i + 1) : note]);
  const WHERE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];

  /* signed digits: 89 -> 1 0 -1 -1 written as [-1,-1,1] from the ones up */
  const signed = n => { const o = []; let c = 0; for (const d of String(n).split('').reverse().map(Number)) { let x = d + c; c = 0; if (x > 5) { x -= 10; c = 1; } o.push(x); } if (c) o.push(1); return o; };
  const plain = n => String(n).split('').reverse().map(Number);

  const mul = (a, b, short = false) => {
    const P = [['clr', 'both', 'Clear'], ['set', a, `Sliders to ${a}`]]; const ds = short ? signed(b) : plain(b);
    ds.forEach((d, i) => { if (!d) return; P.push(['pos', i, `Carriage to the ${WHERE[i]}`]); P.push(...turns(d, k => d > 0 ? `In the ${WHERE[i]}: add, turn ${k}` : `In the ${WHERE[i]}: crank up, subtract ${k}`)); });
    return P;
  };
  /* division, building up: bring the result dial as near to the dividend as it goes; n places after the first digit */
  const div = (a, b, places = 7) => {
    const P = [['clr', 'both', 'Clear'], ['set', b, `Sliders to the divisor ${b}`]], goal = BigInt(a) * p10(places); let r = 0n;
    for (let i = places; i >= 0; i--) { const s = BigInt(b) * p10(i); let first = true;
      const go = (k, note) => { if (first) { P.push(['pos', i, `Carriage at place ${i + 1}`]); first = false; } P.push(['turn', k, note]); r += BigInt(k) * s; };
      const near = () => { const d = goal - r, x = d < 0n ? -d : d; return 2n * x > s; };
      while (near()) goal > r ? go(1, 'Not there yet: one more turn') : go(-1, 'Too far: pull up, take one turn off'); }
    return P;
  };
  /* square root with odd numbers (Töpler). k = number of digits of the root */
  const sqrt = (n, k) => {
    n = BigInt(n); const P = [['clr', 'both', 'Clear']]; let R = 0n, last = null;
    for (let i = k - 1; i >= 0; i--) { const u = p10(i); let first = true;
      for (;;) { const odd = 2n * R + u, next = (R + u) * (R + u); if (next > n) break;
        if (first) { P.push(['pos', i, i === k - 1 ? 'Start from the highest place' : 'One more is too much: shift down']); first = false; }
        P.push(['set', odd, `Sliders to ${odd}`]); P.push(['turn', 1, `Add ${odd}`]); R += u; } }
    return P;
  };
  /* π = 32/10 − 128/(3·10³) + 512/(5·10⁵) − 2048/(7·10⁷) + 8192/(9·10⁹) − 4/239, the formula on tj's video.
     Every division leaves its quotient in the counter; the counter is never cleared, so it collects the sum. */
  const piTerms = [[1, 32, 1, 10, '32/10'], [-1, 128, 3, 1000, '128/(3·10³)'], [1, 512, 5, 100000, '512/(5·10⁵)'], [-1, 2048, 7, 10000000, '2048/(7·10⁷)'], [1, 8192, 9, 1000000000, '8192/(9·10⁹)'], [-1, 4, 239, 1, '4/239']];
  const pi = () => {
    const P = [['clr', 'both', 'Clear']], D = 7;
    for (const [sg, n, d, t, name] of piTerms) {
      P.push(['clr', 'res', `Clear the result, keep the counter`]); P.push(['rev', sg < 0, sg < 0 ? 'Subtract this term: flip the reversing lever' : 'Add this term']); P.push(['set', d, `${sg < 0 ? '−' : '+'} ${name}: divisor ${d}`]);
      const q = Math.round(n * 10 ** D / (d * t)); const ds = signed(q); for (let i = ds.length - 1; i >= 0; i--) if (ds[i]) { P.push(['pos', i, `${sg < 0 ? '−' : '+'} ${name}`]); P.push(...turns(ds[i], `${sg < 0 ? '−' : '+'} ${name}`)); }
    }
    return P;
  };
  const rally = (factor, miles100) => { const P = mul(factor, miles100); return P; };
  const run = (P, type = 2) => { const c = new Curta(type); P.forEach(s => c.do(s)); return c; };
  const api = { Curta, TYPES, digits, signed, mul, div, sqrt, pi, piTerms, rally, run, p10 };
  if (typeof module !== 'undefined') module.exports = api; root.CURTA = api;
})(typeof window !== 'undefined' ? window : globalThis);
