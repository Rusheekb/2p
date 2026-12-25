/* audio.js: every sound in the game is made here from oscillators and noise.
   Three parts: instruments, a small sequencer that plays layered scores,
   and babbling voices heard down a telephone line. */
(function (G) {
  'use strict';
  const { clamp, lerp } = G.util;

  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  /* 'C#4' or 'Bb3' to a midi number */
  function pitch(s) {
    if (typeof s === 'number') return s;
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
    return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
  }

  /* A private random source, so that sound never disturbs the simulation. */
  const rnd = (() => { const r = new G.util.Rng(77); return () => r.next(); })();

  class Audio {
    constructor() {
      this.ctx = null; this.ready = false;
      this.vol = { all: 0.9, music: 0.75, sfx: 0.85, voice: 0.9 };
      this.score = null; this.layers = {}; this.want = {};
      this.muffled = 0;
    }

    /* Browsers only allow sound after a key press or a click. */
    start(ctx) {
      if (this.ctx) { if (this.ctx.state !== 'running' && this.ctx.resume) this.ctx.resume().catch(() => {}); return; }
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!ctx && !AC) return;
      try { this.build(ctx || new AC({ latencyHint: 'interactive' })); } catch (e) { this.ctx = null; }
    }
    build(ctx) {
      this.ctx = ctx;
      const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; };
      this.out = g(this.vol.all);
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18;
      this.out.connect(comp); comp.connect(ctx.destination);
      /* The Lull closes this filter: silence swallows the top of every sound first. */
      this.veil = ctx.createBiquadFilter(); this.veil.type = 'lowpass'; this.veil.frequency.value = 18000; this.veil.Q.value = 0.3;
      this.veil.connect(this.out);
      this.music = g(this.vol.music); this.sfxBus = g(this.vol.sfx); this.voiceBus = g(this.vol.voice);
      this.music.connect(this.veil); this.sfxBus.connect(this.veil);
      this.space = ctx.createConvolver(); this.space.buffer = this.room(2.4, 2.6);
      const wet = g(0.55); this.space.connect(wet); wet.connect(this.veil);
      this.sendMusic = g(0.35); this.music.connect(this.sendMusic); this.sendMusic.connect(this.space);
      this.sendSfx = g(0.22); this.sfxBus.connect(this.sendSfx); this.sendSfx.connect(this.space);

      /* A telephone passes 300 to 3400 Hz, roughly, and not kindly. */
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 340; hp.Q.value = 0.7;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3300; lp.Q.value = 0.8;
      const peak = ctx.createBiquadFilter(); peak.type = 'peaking'; peak.frequency.value = 1500; peak.gain.value = 5; peak.Q.value = 0.8;
      const bite = ctx.createWaveShaper(); const curve = new Float32Array(257);
      for (let i = 0; i < 257; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); }
      bite.curve = curve;
      this.phone = hp; hp.connect(lp); lp.connect(bite); bite.connect(peak); peak.connect(this.voiceBus);
      this.voiceBus.connect(this.out);
      const vs = g(0.12); this.voiceBus.connect(vs); vs.connect(this.space);

      this.noise = this.makeNoise(2);
      this.strings = {};
      this.ready = true;
    }
    get t() { return this.ctx ? this.ctx.currentTime : 0; }
    setVolume(which, v) {
      this.vol[which] = clamp(v, 0, 1);
      if (!this.ready) return;
      const node = { all: this.out, music: this.music, sfx: this.sfxBus, voice: this.voiceBus }[which];
      node.gain.setTargetAtTime(this.vol[which], this.t, 0.05);
    }

    makeNoise(sec) {
      const n = Math.floor(this.ctx.sampleRate * sec), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1;
      return b;
    }
    room(sec, fall) {
      const sr = this.ctx.sampleRate, n = Math.floor(sr * sec), b = this.ctx.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c); let low = 0;
        for (let i = 0; i < n; i++) {
          const t = i / n, k = lerp(0.55, 0.06, t);
          low += (rnd() * 2 - 1 - low) * k;
          d[i] = low * Math.pow(1 - t, fall) * (i < sr * 0.012 ? i / (sr * 0.012) : 1) * 0.9;
        }
      }
      return b;
    }

    /* ---- building blocks ---- */
    env(node, t, a, peak, d, sus, len, r) {
      const p = node.gain; p.cancelScheduledValues(t); p.setValueAtTime(0.0001, t);
      p.linearRampToValueAtTime(peak, t + a);
      p.setTargetAtTime(Math.max(peak * sus, 0.0001), t + a, d);
      p.setTargetAtTime(0.0001, t + Math.max(len, a), r);
    }
    osc(type, f, t, stop, dest, gain, detune) {
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
      g.gain.value = gain === undefined ? 1 : gain; o.connect(g); g.connect(dest); o.start(t); o.stop(stop);
      return o;
    }
    hiss(t, len, dest, type, f, q, gain) {
      const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noise; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q || 0.7; g.gain.value = 0;
      s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, rnd() * 1.5); s.stop(t + len + 0.05);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(0.008, len / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      return { s, fl, g };
    }
    pan(dest, p) {
      if (!this.ctx.createStereoPanner) return dest;
      const n = this.ctx.createStereoPanner(); n.pan.value = clamp(p || 0, -1, 1); n.connect(dest); return n;
    }

    /* Plucked wire, worked out once per pitch (Karplus and Strong's trick). */
    string(n, bright) {
      const key = n + '/' + bright;
      if (this.strings[key]) return this.strings[key];
      const sr = this.ctx.sampleRate, f = midi(n), len = Math.floor(sr * clamp(2.6 - (n - 40) * 0.022, 0.7, 2.8));
      const buf = this.ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), P = sr / f, N = Math.floor(P), frac = P - N;
      const line = new Float32Array(N + 2); let low = 0;
      for (let i = 0; i < N + 2; i++) { low += (rnd() * 2 - 1 - low) * bright; line[i] = low; }
      let idx = 0, last = 0; const M = N + 1, keep = 0.9965 - Math.max(0, n - 60) * 0.00006;
      for (let i = 0; i < len; i++) {
        const a = line[idx], b = line[(idx + 1) % M], v = a + (b - a) * (1 - frac);
        const y = (v * 0.5 + last * 0.5) * keep; last = v; line[idx] = y; d[i] = v; idx = (idx + 1) % M;
      }
      let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
      for (let i = 0; i < len; i++) d[i] = (d[i] / (peak || 1)) * Math.min(1, (len - i) / (sr * 0.05));
      return (this.strings[key] = buf);
    }

    /* ---- instruments: play(note, time, length, loudness, destination) ---- */
    inst(name, n, t, len, vel, dest) {
      const c = this.ctx, f = midi(n), v = vel === undefined ? 0.7 : vel;
      const amp = c.createGain(); amp.gain.value = 0; amp.connect(dest);
      const lp = (freq, q) => { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(freq, t); b.Q.value = q || 0.5; b.connect(amp); return b; };
      switch (name) {
        case 'bell': {            // Dot: a small bright bell
          const end = t + 1.6;
          this.osc('sine', f, t, end, amp, 0.75);
          const m = c.createGain(); m.gain.setValueAtTime(0, t);
          const o2 = this.osc('sine', f * 3.01, t, end, amp, 0.001);
          const g2 = c.createGain(); g2.gain.setValueAtTime(0.28 * v, t); g2.gain.exponentialRampToValueAtTime(0.0005, t + 0.35); g2.connect(amp); o2.disconnect(); o2.connect(g2);
          const g3 = c.createGain(); g3.gain.setValueAtTime(0.13 * v, t); g3.gain.exponentialRampToValueAtTime(0.0005, t + 0.12); g3.connect(amp);
          const o3 = c.createOscillator(); o3.type = 'sine'; o3.frequency.value = f * 6.27; o3.connect(g3); o3.start(t); o3.stop(t + 0.2);
          this.env(amp, t, 0.003, 0.34 * v, 0.3, 0.12, Math.max(len, 0.12), 0.35);
          return end;
        }
        case 'reed': {            // Dash: a warm low reed
          const end = t + len + 0.5, b = lp(clamp(f * 5, 500, 2600), 1.1);
          b.frequency.linearRampToValueAtTime(clamp(f * (4 + 4 * v), 600, 3600), t + 0.09);
          const o = this.osc('square', f, t, end, b, 0.34), o2 = this.osc('triangle', f, t, end, b, 0.5);
          this.osc('sawtooth', f * 0.5, t, end, b, 0.1);
          const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.1; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + 0.35);
          vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency); vib.start(t); vib.stop(end);
          this.env(amp, t, 0.035, 0.3 * v, 0.2, 0.75, len, 0.09);
          return end;
        }
        case 'pluck': case 'wire': {
          const s = c.createBufferSource(), nn = clamp(Math.round(n), 30, 96); s.buffer = this.string(nn, name === 'wire' ? 0.85 : 0.42);
          s.connect(amp); s.start(t); amp.gain.setValueAtTime(0.5 * v, t);
          if (len < 2) amp.gain.setTargetAtTime(0.0001, t + Math.max(len, 0.15), 0.25);
          return t + 2.8;
        }
        case 'pad': {
          const end = t + len + 1.8, b = lp(300 + 700 * v, 0.4); b.frequency.linearRampToValueAtTime(600 + 1500 * v, t + len * 0.6);
          for (const d of [-9, 0, 8]) this.osc('sawtooth', f, t, end, b, 0.2, d);
          this.osc('sine', f, t, end, amp, 0.35);
          this.env(amp, t, Math.min(0.9, len * 0.4), 0.17 * v, 1, 0.9, len, 0.55);
          return end;
        }
        case 'glass': {           // held, breathy, for wide quiet places
          const end = t + len + 1.6;
          this.osc('sine', f, t, end, amp, 0.6); this.osc('sine', f * 2.002, t, end, amp, 0.16); this.osc('triangle', f * 0.999, t, end, amp, 0.2);
          this.env(amp, t, Math.min(0.5, len * 0.4), 0.22 * v, 1, 0.85, len, 0.5);
          return end;
        }
        case 'bass': {
          const end = t + len + 0.3, b = lp(420 + 500 * v, 0.8);
          this.osc('triangle', f, t, end, b, 0.8); this.osc('sine', f, t, end, amp, 0.5); this.osc('square', f, t, end, b, 0.12);
          this.env(amp, t, 0.012, 0.42 * v, 0.25, 0.6, len, 0.07);
          return end;
        }
        case 'keys': {            // soft electric piano
          const end = t + len + 0.9, mod = c.createOscillator(), mg = c.createGain(), car = c.createOscillator();
          mod.frequency.value = f; mg.gain.setValueAtTime(f * 1.5 * v, t); mg.gain.exponentialRampToValueAtTime(f * 0.08 + 0.01, t + 0.5);
          car.frequency.value = f; mod.connect(mg); mg.connect(car.frequency); car.connect(amp); this.osc('sine', f * 2, t, end, amp, 0.1);
          mod.start(t); car.start(t); mod.stop(end); car.stop(end);
          this.env(amp, t, 0.006, 0.3 * v, 0.55, 0.3, len, 0.18);
          return end;
        }
        case 'choir': {
          const end = t + len + 1.4;
          for (const [ff, gg] of [[620, 1], [1080, 0.5], [2500, 0.12]]) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = 5; const g = c.createGain(); g.gain.value = gg; b.connect(g); g.connect(amp); for (const d of [-7, 6]) this.osc('sawtooth', f, t, end, b, 0.5, d); }
          this.env(amp, t, Math.min(0.6, len * 0.45), 0.34 * v, 1, 0.9, len, 0.4);
          return end;
        }
      }
      return t;
    }
    drum(name, t, v, dest) {
      const c = this.ctx;
      switch (name) {
        case 'kick': { const g = c.createGain(); g.connect(dest); const o = c.createOscillator(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11); o.connect(g); g.gain.setValueAtTime(0.7 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); o.start(t); o.stop(t + 0.3); return; }
        case 'snare': this.hiss(t, 0.16, dest, 'bandpass', 1900, 0.6, 0.4 * v); this.hiss(t, 0.06, dest, 'highpass', 4500, 0.5, 0.2 * v); return;
        case 'hat': this.hiss(t, 0.045, dest, 'highpass', 7800, 0.7, 0.17 * v); return;
        case 'brush': this.hiss(t, 0.13, dest, 'bandpass', 3600, 0.4, 0.16 * v); return;
        case 'relay': { this.hiss(t, 0.018, dest, 'bandpass', 2600, 2.4, 0.5 * v); this.hiss(t + 0.021, 0.02, dest, 'bandpass', 1500, 3, 0.3 * v); return; }
        case 'tock': { const g = c.createGain(); g.connect(dest); const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(620, t + 0.04); o.connect(g); g.gain.setValueAtTime(0.32 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.start(t); o.stop(t + 0.1); return; }
        case 'thud': { const g = c.createGain(); g.connect(dest); const o = c.createOscillator(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.09); o.connect(g); g.gain.setValueAtTime(0.5 * v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.start(t); o.stop(t + 0.2); this.hiss(t, 0.05, dest, 'lowpass', 500, 0.6, 0.35 * v); return; }
      }
    }

    /* ---- the sequencer ----
       A score is { bpm, beats, bars, layers: { name: { inst, gain, pan, bar(i, ctx) } } }.
       bar(i) returns notes as [beat, length, pitch, loudness]. Layers come and go on the bar. */
    play(score, on, fade) {
      if (!this.ready) { this.pending = { score, on, fade }; return; }
      if (this.score === score) { this.mix(on); return; }
      this.stopMusic(fade === undefined ? 1.2 : fade);
      if (!score) return;
      this.score = score; this.bar = 0; this.barAt = this.t + 0.12; this.beatLen = 60 / score.bpm;
      this.layers = {}; this.group = this.ctx.createGain(); this.group.gain.value = score.gain || 1; this.group.connect(this.music);
      for (const name in score.layers) {
        const l = score.layers[name], g = this.ctx.createGain(); g.gain.value = 0;
        g.connect(this.pan(this.group, l.pan || 0)); this.layers[name] = { def: l, g, on: 0 };
      }
      this.mix(on);
    }
    mix(on) {
      this.want = {};
      if (Array.isArray(on)) for (const n of on) this.want[n] = 1; else Object.assign(this.want, on || {});
      if (!on && this.score) for (const n in this.score.layers) this.want[n] = 1;
    }
    stopMusic(fade) {
      if (!this.score || !this.group) return;
      const g = this.group, f = fade === undefined ? 1 : fade;
      g.gain.setTargetAtTime(0.0001, this.t, Math.max(f / 3, 0.01));
      setTimeout(() => { try { g.disconnect(); } catch (e) { /* gone already */ } }, f * 1000 + 3500);
      this.score = null; this.layers = {}; this.group = null;
    }
    /* Call often. Books notes a little ahead of time so that they never stumble. */
    pump(ahead) {
      if (!this.ready || !this.score) return;
      const until = this.t + (ahead || 0.18), s = this.score;
      if (this.barAt < this.t - 1) this.barAt = this.t + 0.05;       // the tab was asleep
      while (this.barAt < until) {
        const i = this.bar, t0 = this.barAt, b = this.beatLen;
        for (const name in this.layers) {
          const l = this.layers[name], w = this.want[name] || 0;
          if (w !== l.on) { l.g.gain.setTargetAtTime(w * (l.def.gain === undefined ? 1 : l.def.gain), t0, w > l.on ? 0.25 : 0.5); l.on = w; l.quietAt = w ? 0 : t0 + 2; }
          if (!w && !(l.quietAt && t0 < l.quietAt)) continue;
          const notes = l.def.bar(i, s) || [];
          for (const [beat, len, n, v] of notes) {
            const at = t0 + beat * b;
            if (typeof n === 'string' && !/^[A-G][#b]?-?\d$/.test(n)) this.drum(n, at, v === undefined ? 0.8 : v, l.g);
            else this.inst(l.def.inst, pitch(n), at, len * b, v === undefined ? 0.7 : v, l.g);
          }
        }
        this.bar++; this.barAt += s.beats * b;
        if (s.bars && this.bar >= s.bars && !s.once) this.bar = s.loopFrom || 0;
      }
    }
    get beat() { return this.score ? (this.t - this.barAt) / this.beatLen + this.score.beats : 0; }

    /* ---- voices on the line ---- */
    /* Each syllable is a buzz through two moving resonances, with a little breath for the consonant. */
    babble(who, text, opts) {
      if (!this.ready) return;
      const o = Object.assign({ mood: 'plain', at: 0, dest: null }, opts), c = this.ctx;
      const V = {
        lou: { f0: 205, range: 1.32, rate: 0.082, shift: 1.12, tone: 'sawtooth' },
        frankie: { f0: 126, range: 1.22, rate: 0.098, shift: 0.94, tone: 'sawtooth' },
        dot: { f0: 520, range: 1.4, rate: 0.06, shift: 1.6, tone: 'triangle' },
        dash: { f0: 150, range: 1.2, rate: 0.12, shift: 0.9, tone: 'triangle' },
        other: { f0: 165, range: 1.3, rate: 0.085, shift: 1.02, tone: 'square' },
      }[who] || {};
      const M = { plain: [1, 1, 1], bright: [1.12, 1.35, 0.92], low: [0.88, 0.7, 1.25], sharp: [1.2, 1.25, 0.8], soft: [0.95, 0.8, 1.18], laugh: [1.25, 1.6, 0.85] }[o.mood] || [1, 1, 1];
      const VOW = { a: [800, 1200], e: [500, 1850], i: [300, 2250], o: [470, 900], u: [330, 1000], y: [320, 2000] };
      const dest = o.dest || this.phone, loud = (o.gain || 1) * (o.mood === 'soft' ? 0.7 : o.mood === 'sharp' ? 1.15 : 1);
      let t = this.t + 0.02 + o.at; const t0 = t;
      const words = String(text).toLowerCase().split(/\s+/).filter(Boolean);
      const asks = /\?\s*$/.test(text), f0 = V.f0 * M[0];
      let k = 0; const total = words.length || 1;
      for (const w of words) {
        const syl = (w.match(/[aeiouy]+/g) || ['a']).slice(0, 5), long = /(.)\1\1/.test(w) ? 3 : 1;
        syl.forEach((v, i) => {
          const last = k === total - 1 && i === syl.length - 1;
          const d = V.rate * M[2] * (last ? 1.7 : 1) * long * (0.88 + rnd() * 0.24);
          const drift = 1 - 0.16 * (k / total), rise = last ? (asks ? 1.35 : 0.8) : 1;
          const f = f0 * drift * (1 + (rnd() - 0.5) * 0.24 * V.range * M[1]);
          const [F1, F2] = VOW[v[0]] || VOW.a;
          const g = c.createGain(); g.connect(dest); this.env(g, t, 0.012, 0.5 * loud, 0.05, 0.75, d * 0.72, 0.022);
          const src = c.createOscillator(); src.type = V.tone; src.frequency.setValueAtTime(f, t); src.frequency.linearRampToValueAtTime(f * rise, t + d); src.start(t); src.stop(t + d + 0.14);
          for (const [ff, gg, q] of [[F1 * V.shift, 1.1, 6], [F2 * V.shift, 0.75, 9], [2700 * V.shift, 0.2, 8]]) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = ff; b.Q.value = q; const bg = c.createGain(); bg.gain.value = gg; src.connect(b); b.connect(bg); bg.connect(g); }
          if (i === 0 && /^[bcdfghjkpqstvxz]/.test(w)) this.hiss(t - 0.012, /^[sfhz]/.test(w) ? 0.06 : 0.022, dest, 'bandpass', /^[sz]/.test(w) ? 3100 : 1700, 0.8, 0.16 * loud);
          t += d;
        });
        t += V.rate * M[2] * (/[.,!?…]$/.test(w) ? 2.4 : 0.55); k++;
      }
      return t - t0;
    }

    /* How much the silence has closed in, 0 to 1. */
    muffle(v) {
      this.muffled = v;
      if (this.ready) this.veil.frequency.setTargetAtTime(v <= 0 ? 18000 : lerp(5200, 260, Math.pow(v, 0.6)), this.t, 0.12);
    }
  }

  G.audio = new Audio();
  G.Audio = Audio;
  G.pitch = pitch; G.midi = midi;
})(globalThis.G = globalThis.G || {});
