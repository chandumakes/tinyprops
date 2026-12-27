// Every sound is made on the spot from notes and filtered noise. There are no audio files.
let ac, noise;
/** Wakes the browser's sound up. Browsers stay silent until the first tap or key on a page. */
export const wakeSound = () => {
  if (typeof AudioContext === "undefined" || navigator.userActivation?.hasBeenActive === false)
    return null;
  ac ??= new AudioContext({ latencyHint: "interactive" });
  if (ac.state !== "running") ac.resume();
  return ac;
};
/** Seconds between asking for a sound and hearing it. Wireless headphones are the slow ones. */
export const soundLag = () => Math.min(0.25, ac?.outputLatency || ac?.baseLatency || 0);
/** One prop's sound, with its own volume, so it can be faded out alone. */
export const speak = (volume) => {
  if (!wakeSound()) return null;
  const bus = ac.createGain();
  bus.gain.value = volume;
  bus.connect(ac.destination);
  const out = (len, vol, at, soft) => {
    const g = ac.createGain(),
      n = ac.currentTime + at;
    g.gain.setValueAtTime(0.0001, n);
    g.gain.linearRampToValueAtTime(vol, n + soft);
    g.gain.exponentialRampToValueAtTime(0.0001, n + len);
    g.connect(bus);
    return [g, n];
  };
  return {
    /** A note that slides from one pitch to another. `soft` is how long it takes to swell up. */
    tone(from, to, len, vol = 0.12, at = 0, type = "sine", soft = 0.003) {
      const [g, n] = out(len, vol, at, soft),
        o = ac.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(from, n);
      o.frequency.exponentialRampToValueAtTime(to, n + len);
      o.connect(g);
      o.start(n);
      o.stop(n + len);
    },
    /** A puff of filtered noise: paper, air, sparks. */
    hiss(pitch, len, vol = 0.1, at = 0, to = pitch, soft = 0.003) {
      if (!noise) {
        noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const [g, n] = out(len, vol, at, soft),
        s = ac.createBufferSource(),
        f = ac.createBiquadFilter();
      s.buffer = noise;
      s.loop = true;
      f.type = "bandpass";
      f.Q.value = 0.8;
      f.frequency.setValueAtTime(pitch, n);
      f.frequency.exponentialRampToValueAtTime(to, n + len);
      s.connect(f).connect(g);
      s.start(n, Math.random());
      s.stop(n + len);
    },
    stop() {
      bus.gain.setTargetAtTime(0, ac.currentTime, 0.035);
      setTimeout(() => bus.disconnect(), 400);
    },
  };
};
