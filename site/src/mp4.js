// A small MP4 writer. The browser does the encoding (H.264), this puts the frames in a file every player opens.
const text = (s) => [...s].map((c) => c.charCodeAt(0)),
  u16 = (...all) => all.flatMap((v) => [(v >> 8) & 255, v & 255]),
  u32 = (...all) =>
    all.flatMap((v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]),
  none = (n) => Array(n).fill(0);
const box = (name, ...parts) => {
  const body = parts.flat();
  return [...u32(body.length + 8), ...text(name), ...body];
};
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000),
  FPS = 60;

const settings = (size) => ({
  codec: "avc1.64002a",
  width: size,
  height: size,
  bitrate: Math.round(size * size * FPS * 0.16),
  framerate: FPS,
  avc: { format: "avc" },
});
/** Whether this browser can make one. */
export const able = async () => {
  try {
    return (await VideoEncoder.isConfigSupported(settings(1024))).supported;
  } catch {
    return false;
  }
};
/** Give it one canvas after another, then take the file. */
export const mp4 = (size) => {
  const frames = [];
  let setup, broken;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      frames.push({ data, key: chunk.type === "key" });
      setup ??= meta?.decoderConfig?.description;
    },
    error: (e) => (broken = e),
  });
  encoder.configure(settings(size));
  let n = 0;
  return {
    async add(canvas) {
      if (broken) throw broken;
      const f = new VideoFrame(canvas, { timestamp: (n * 1e6) / FPS, duration: 1e6 / FPS });
      encoder.encode(f, { keyFrame: n++ % FPS === 0 });
      f.close();
      while (encoder.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 2));
    },
    stop: () => encoder.state !== "closed" && encoder.close(),
    async end() {
      await encoder.flush();
      encoder.close();
      if (broken) throw broken;
      const count = frames.length,
        s = new Uint8Array(setup.buffer ?? setup, setup.byteOffset ?? 0, setup.byteLength),
        head = box("ftyp", text("isom"), u32(512), text("isomiso2avc1mp41"));
      // Where the pictures start depends on how long everything before them is, so it's written twice.
      const index = (at) =>
        box(
          "moov",
          box(
            "mvhd",
            u32(0, 0, 0, FPS, count, 0x10000),
            u16(0x100),
            none(10),
            MATRIX,
            none(24),
            u32(2),
          ),
          box(
            "trak",
            box("tkhd", u32(3, 0, 0, 1, 0, count), none(16), MATRIX, u32(size << 16, size << 16)),
            box(
              "mdia",
              box("mdhd", u32(0, 0, 0, FPS, count), u16(0x55c4, 0)),
              box("hdlr", u32(0, 0), text("vide"), none(12), text("Tinyprops"), [0]),
              box(
                "minf",
                box("vmhd", u32(1), none(8)),
                box("dinf", box("dref", u32(0, 1), box("url ", u32(1)))),
                box(
                  "stbl",
                  box(
                    "stsd",
                    u32(0, 1),
                    box(
                      "avc1",
                      none(6),
                      u16(1),
                      none(16),
                      u16(size, size),
                      u32(0x480000, 0x480000, 0),
                      u16(1),
                      none(32),
                      u16(24, 0xffff),
                      box("avcC", [...s]),
                    ),
                  ),
                  box("stts", u32(0, 1, count, 1)),
                  box(
                    "stss",
                    u32(0, frames.filter((f) => f.key).length),
                    frames.flatMap((f, i) => (f.key ? u32(i + 1) : [])),
                  ),
                  box("stsc", u32(0, 1, 1, count, 1)),
                  box(
                    "stsz",
                    u32(0, 0, count),
                    frames.flatMap((f) => u32(f.data.length)),
                  ),
                  box("stco", u32(0, 1, at)),
                ),
              ),
            ),
          ),
        );
      const before = head.length + index(0).length + 8,
        total = frames.reduce((n, f) => n + f.data.length, 8);
      return new Blob(
        [
          new Uint8Array([...head, ...index(before), ...u32(total), ...text("mdat")]),
          ...frames.map((f) => f.data),
        ],
        { type: "video/mp4" },
      );
    },
  };
};
export { FPS };
