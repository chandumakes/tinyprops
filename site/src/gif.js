// A small GIF writer. All frames share one palette, and only the part that changed is stored again.

/** Picks up to 255 colours that suit every frame, by halving the busiest box of colours over and over. */
export const palette = (samples) => {
  const seen = new Map();
  for (const d of samples)
    for (let i = 0; i < d.length; i += 4)
      if (d[i + 3] > 127) {
        const k = ((d[i] >> 2) << 12) | ((d[i + 1] >> 2) << 6) | (d[i + 2] >> 2);
        seen.set(k, (seen.get(k) ?? 0) + 1);
      }
  const box = (list) => {
      let wide = 0,
        side = 12,
        n = 0;
      for (const s of [12, 6, 0]) {
        let lo = 63,
          hi = 0;
        for (const [k] of list) {
          const v = (k >> s) & 63;
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
        if (hi - lo > wide) {
          wide = hi - lo;
          side = s;
        }
      }
      for (const e of list) n += e[1];
      // Big flat areas count for less, so small bright details keep their colour.
      return { list, side, wide, weight: wide * Math.sqrt(n) };
    },
    boxes = [box([...seen])];
  while (boxes.length < 255) {
    boxes.sort((a, b) => b.weight - a.weight);
    const { list, side, wide } = boxes[0];
    if (!wide) break;
    list.sort((a, b) => ((a[0] >> side) & 63) - ((b[0] >> side) & 63));
    let half = list.reduce((n, e) => n + e[1], 0) / 2,
      at = 0;
    while (at < list.length - 1 && half > 0) half -= list[at++][1];
    boxes.splice(0, 1, box(list.slice(0, Math.max(1, at))), box(list.slice(Math.max(1, at))));
  }
  return boxes.map(({ list }) => {
    const sum = [0, 0, 0];
    let n = 0;
    for (const [k, c] of list) {
      [12, 6, 0].forEach((s, i) => (sum[i] += ((((k >> s) & 63) * 255) / 63) * c));
      n += c;
    }
    return sum.map((v) => Math.min(255, Math.round(v / (n || 1))));
  });
};

const lzw = (px, out) => {
  const MIN = 8,
    CLEAR = 256,
    SLOTS = 8192,
    keys = new Int32Array(SLOTS),
    codes = new Uint16Array(SLOTS);
  let size = MIN + 1,
    next = CLEAR + 2,
    bits = 0,
    held = 0,
    block = [];
  const put = (code) => {
      bits |= code << held;
      held += size;
      while (held >= 8) {
        block.push(bits & 255);
        bits >>>= 8;
        held -= 8;
        if (block.length === 255) flush();
      }
    },
    flush = () => {
      if (block.length) out.push(block.length, ...block);
      block = [];
    };
  out.push(MIN);
  keys.fill(-1);
  put(CLEAR);
  let was = px[0];
  for (let i = 1; i < px.length; i++) {
    const key = (was << 8) | px[i];
    let slot = (key * 2654435761) >>> 19;
    while (keys[slot] !== -1 && keys[slot] !== key) slot = (slot + 1) & (SLOTS - 1);
    if (keys[slot] === key) {
      was = codes[slot];
      continue;
    }
    put(was);
    if (next < 4096) {
      if (next === 1 << size && size < 12) size++;
      keys[slot] = key;
      codes[slot] = next++;
    } else {
      put(CLEAR);
      keys.fill(-1);
      size = MIN + 1;
      next = CLEAR + 2;
    }
    was = px[i];
  }
  put(was);
  if (next === 1 << size && size < 12) size++;
  put(CLEAR + 1);
  if (held) block.push(bits & 255);
  flush();
  out.push(0);
};

/** Frames go in one at a time as RGBA pixels, each with how long it stays (in hundredths of a second). */
export const gif = (size, colors, clear) => {
  const NONE = 255,
    chunks = [],
    near = new Uint8Array(1 << 18).fill(NONE),
    word = (v) => [v & 255, v >> 8];
  let before;
  const table = colors.flat();
  while (table.length < 768) table.push(0);
  chunks.push(
    Uint8Array.from([
      ...new TextEncoder().encode("GIF89a"),
      ...word(size),
      ...word(size),
      0xf7,
      0,
      0,
      ...table,
      0x21,
      0xff,
      11,
      ...new TextEncoder().encode("NETSCAPE2.0"),
      3,
      1,
      0,
      0,
      0,
    ]),
  );
  const closest = (r, g, b) => {
    const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
    if (near[k] !== NONE) return near[k];
    let best = 0,
      far = 1e9;
    for (let i = 0; i < colors.length; i++) {
      const c = colors[i],
        d = 3 * (c[0] - r) ** 2 + 5 * (c[1] - g) ** 2 + 2 * (c[2] - b) ** 2;
      if (d < far) {
        far = d;
        best = i;
      }
    }
    return (near[k] = best);
  };
  return {
    add(d, delay) {
      const now = new Uint8Array(size * size);
      for (let i = 0, j = 0; j < now.length; i += 4, j++)
        now[j] = d[i + 3] > 127 ? closest(d[i], d[i + 1], d[i + 2]) : NONE;
      let l = 0,
        t = 0,
        r = size - 1,
        b = size - 1;
      const same = clear ? null : before;
      if (same) {
        l = t = size;
        r = b = -1;
        for (let y = 0, j = 0; y < size; y++)
          for (let x = 0; x < size; x++, j++)
            if (now[j] !== same[j]) {
              if (x < l) l = x;
              if (x > r) r = x;
              if (y < t) t = y;
              if (y > b) b = y;
            }
        if (r < 0) l = t = r = b = 0;
      }
      const w = r - l + 1,
        h = b - t + 1,
        px = new Uint8Array(w * h);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const j = (y + t) * size + x + l;
          px[y * w + x] = same && now[j] === same[j] ? NONE : now[j];
        }
      const out = [0x21, 0xf9, 4, clear ? 9 : 5, ...word(delay), NONE, 0];
      out.push(0x2c, ...word(l), ...word(t), ...word(w), ...word(h), 0);
      lzw(px, out);
      chunks.push(Uint8Array.from(out));
      before = now;
    },
    end: () => new Blob([...chunks, Uint8Array.of(0x3b)], { type: "image/gif" }),
  };
};
