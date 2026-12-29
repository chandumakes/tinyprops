import { flat, ID, lens, local, lookAt, mul } from "./maths.js";
import { FS, VS } from "./shaders.js";

const EYE = [0, 2.75, 8.6],
  AIM = [0, 0.95, 0],
  REACH = 2.15,
  SM = 640;
/** Canvas size compared with the element, so things can fly out of the frame. */
export const ROOM = 1.6;
let gl, prog, u, maps, floor, broken;
const shapes = new WeakMap();
const boot = () => {
  const canvas = document.createElement("canvas");
  gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return false;
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    gl = null;
  });
  const sh = (t, s) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw Error(gl.getShaderInfoLog(o));
    return o;
  };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(prog, k)) });
  // Two depth maps: one seen from the sun, one from straight above.
  maps = [0, 1].map(() => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
    gl.drawBuffers([gl.NONE]);
    return { tex, fbo };
  });
  [1, 0, 0].forEach((compare, unit) => {
    const s = gl.createSampler();
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.samplerParameteri(s, k, compare ? gl.LINEAR : gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.samplerParameteri(s, k, gl.CLAMP_TO_EDGE);
    if (compare) {
      gl.samplerParameteri(s, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.samplerParameteri(s, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    }
    gl.bindSampler(unit, s);
  });
  gl.uniform1i(u.H, 0);
  gl.uniform1i(u.D, 1);
  gl.uniform1i(u.A, 2);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  floor = {
    p: [-4, 0, -4, 4, 0, -4, 4, 0, 4, -4, 0, 4],
    n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    t: [0, 1, 2, 0, 2, 3],
  };
  return true;
};
const ready = () => {
  if (gl) return true;
  if (broken) return false;
  try {
    return boot();
  } catch (e) {
    console.error(e);
    broken = true;
    gl = null;
    return false;
  }
};
const put = (s, upto = 1) => {
  let v = shapes.get(s);
  if (v?.gl !== gl) {
    const a = gl.createVertexArray();
    gl.bindVertexArray(a);
    [s.p, s.n].forEach((d, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(s.t), gl.STATIC_DRAW);
    shapes.set(s, (v = { gl, a, c: s.t.length }));
  }
  gl.bindVertexArray(v.a);
  gl.drawElements(gl.TRIANGLES, Math.round((v.c * upto) / 3) * 3, gl.UNSIGNED_SHORT, 0);
};

/** Draws a scene into a 2D canvas. One hidden WebGL canvas serves every object on the page. */
export const draw = (root, ctx, lamp, look = [1, 1], night = 0) => {
  if (!ready()) return false;
  const px = ctx.canvas.width,
    list = [];
  if (!px) return true;
  if (Math.min(gl.canvas.width, gl.canvas.height) < px) gl.canvas.width = gl.canvas.height = px;
  const walk = (o, m) => {
    if (!o.show || !o.sx) return;
    const w = mul(m, o.matrix ?? local(o));
    if (o.shape) list.push([o, w]);
    o.kids.forEach((k) => walk(k, w));
  };
  walk(root, ID);
  const S = mul(flat(2.9, 0.1, 12), lookAt([-2.48, 5.57, 3], [0, 1, 0])),
    U = mul(flat(2.9, 0.1, 12), lookAt([0, 6, 0.01], [0, 0, 0])),
    V = mul(lens(REACH, Math.hypot(EYE[1] - AIM[1], EYE[2]), 3, 16), lookAt(EYE, AIM));
  const bind = (on) =>
    [0, 0, 1].forEach((m, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, on ? maps[m].tex : null);
    });
  gl.uniform2fv(u.look, look);
  gl.uniform1f(u.night, night);
  gl.uniform3fv(u.eye, EYE);
  gl.uniform4f(u.P, ...(lamp?.at ?? [0, 0, 0]), lamp?.power ?? 0);
  gl.uniform3fv(u.PC, lamp?.c ?? [0, 0, 0]);
  gl.uniformMatrix4fv(u.S, false, S);
  gl.uniformMatrix4fv(u.U, false, U);
  // The maps can't be read while they're being written.
  bind(false);
  gl.viewport(0, 0, SM, SM);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.uniform1f(u.ground, 0);
  [S, U].forEach((from, i) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, maps[i].fbo);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.V, false, from);
    for (const [o, w] of list)
      if (!o.mat.q[3] && !o.noShadow && o.mat.f[0] < 9) {
        gl.uniformMatrix4fv(u.M, false, w);
        put(o.shape, o.drawn);
      }
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, px, px);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(u.V, false, V);
  bind(true);
  const one = ([o, w]) => {
    gl.uniformMatrix4fv(u.M, false, w);
    gl.uniform3fv(u.C, o.mat.c);
    gl.uniform3fv(u.E, o.mat.glow);
    gl.uniform4fv(u.Q, o.mat.q);
    gl.uniform4fv(u.F, o.mat.f);
    put(o.shape, o.drawn);
  };
  list.filter((l) => !l[0].mat.q[3]).forEach(one);
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  gl.uniform1f(u.ground, 1);
  gl.uniformMatrix4fv(u.M, false, ID);
  put(floor);
  gl.uniform1f(u.ground, 0);
  list.filter((l) => l[0].mat.q[3]).forEach(one);
  ctx.clearRect(0, 0, px, px);
  ctx.drawImage(gl.canvas, 0, gl.canvas.height - px, px, px, 0, 0, px, px);
  return true;
};
