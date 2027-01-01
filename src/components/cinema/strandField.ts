/**
 * The opening act's picture: a field of glowing strands, drawn in WebGL2.
 *
 * One instanced triangle strip per strand. The centre-line is integrated in
 * the vertex shader by walking arc length and turning a heading, which is
 * what lets a single field become a fan, a gathered wall, a beam and finally
 * a ring without ever swapping geometry. Every shape in the act is the same
 * 400 strands under different numbers.
 *
 * Light adds up (ONE, ONE), then a tone curve `1 - exp(-c * 0.95)` lands it
 * on the stage colour, so crossing strands bloom toward white instead of
 * clipping to a flat green. Bloom is two downsampled Gaussian levels.
 *
 * Nothing here is required to read the page: the canvas sits behind real
 * HTML, and every caller must keep its text legible with this file absent.
 */

export type FieldUniforms = {
  originX: number;
  originY: number;
  spread: number;
  length: number;
  droop: number;
  curl: number;
  waveAmp: number;
  reveal: number;
  density: number;
  camZ: number;
  focus: number;
  dof: number;
  width: number;
  alpha: number;
  ring: number;
  ringRadius: number;
  twist: number;
  /* 0 holds the shape, 1 has let every strand go. */
  shed: number;
  base: number;
};

const SEGMENTS = 72;
const STRANDS = 420;
const STEPS = 18;

const VERT = `#version 300 es
precision highp float;

in float aSide;
in float aT;
in vec4 aSeedA;
in vec4 aSeedB;

uniform vec2 uViewport;
uniform float uDpr;
uniform float uTime;
uniform vec2 uOrigin;
uniform float uSpread, uLength, uDroop, uCurl, uWaveAmp;
uniform float uReveal, uDensity, uCamZ, uFocus, uDof, uWidth;
uniform float uRing, uRingRadius, uTwist, uBase;
uniform float uShed;

out float vX;        // -1..1 across the ribbon
out float vFade;     // tip fade and reveal
out float vDepth;    // 0 near, 1 far — picks the colour
out float vHot;      // core brightness

const float HALF_H = 0.2679491924;  // tan(30deg / 2), the camera's half-height at z = 1

/* Where the strand is, as a fraction u of its own length. */
/* How far this strand has let go. Its own moment inside the ramp comes from
   a hash of its seeds, so the ring frays in no particular order. Both the
   position and the fade need it, and they live in different scopes. */
float shedAmount() {
  float mine = fract(aSeedA.y * 7.13 + aSeedB.x * 3.77);
  return clamp((uShed - mine * 0.78) / 0.22, 0.0, 1.0);
}

vec3 curve(float u) {
  float targetAngle = (aSeedA.x - 0.5) * uSpread;
  float phase = aSeedA.y * 6.2831853;
  float freq = 1.6 + aSeedA.z * 2.0;
  float speed = 0.6 + aSeedA.w * 0.8;
  float s0 = 0.18 + aSeedB.x * 0.22;

  vec2 local = vec2(0.0);
  float ds = (uLength * (0.7 + aSeedB.y * 0.6)) * u / float(${STEPS});
  float heading = 0.0;

  for (int i = 0; i < ${STEPS}; i++) {
    float s = (float(i) + 0.5) / float(${STEPS}) * u;

    /* A trumpet mouth near the origin, blended with a later bend, so the
       bundle opens the way a brush of hair does and not like a paper fan. */
    float trumpet = 1.0 - exp(-s / s0);
    float late = 1.0 - exp(-(s / s0) * (s / s0));
    float bend = mix(trumpet, late, aSeedB.z);

    float wave = sin(s * freq + phase - uTime * speed * 1.4)
               * uWaveAmp * smoothstep(0.0, 0.35, s);
    float droop = -uDroop * s * s * (0.6 + aSeedB.w * 0.8);
    float curl = aSeedB.x * (1.0 - aSeedA.z) * targetAngle * 0.55 * uCurl * s;

    heading = targetAngle * bend + wave + curl + droop;
    heading = max(heading, -1.62);   // never curl back under itself
    local += vec2(cos(heading), sin(heading)) * ds;
  }

  float cb = cos(uBase), sb = sin(uBase);
  vec2 p = uOrigin + vec2(local.x * cb - local.y * sb, local.x * sb + local.y * cb);

  /* The act ends on a closed loop, so the same strands are pulled onto a
     ring. Blending position (not geometry) is what keeps the move reversible. */
  float a = aSeedA.x * 6.2831853 + uTwist * u;
  vec2 ringP = vec2(cos(a), sin(a) * 0.62) * uRingRadius * (0.88 + aSeedB.y * 0.24)
             + vec2(0.0, 0.02);
  p = mix(p, ringP, uRing);

  /* Letting go. Each strand picks its own moment from a hash of its seeds,
     then drifts out of the shape and spins a little loose, so the ring
     unravels thread by thread instead of dimming as one block. */
  float shed = shedAmount();
  vec2 away = p - uOrigin;
  float awayLen = max(length(away), 1e-4);
  vec2 awayDir = away / awayLen;
  /* How far a freed strand travels is measured against the ring it left,
     not in fixed world units: on a phone the ring is a third of the size
     it is on a laptop, and a fixed drift threw every strand clean off the
     screen before the circle had finished coming apart. */
  float fling = mix(0.95, uRingRadius * 0.82, uRing);
  p += awayDir * shed * shed * fling * (0.5 + aSeedB.y);
  p += vec2(-awayDir.y, awayDir.x) * shed * (aSeedB.z - 0.5) * fling * 0.95;

  /* A slight azimuth spreads the bundle in depth so it reads as 3D. */
  float az = (aSeedB.z - 0.5) * 1.4;
  float w = uCamZ + az * 0.55 + aSeedA.w * 0.3;
  return vec3(p, w);
}

void main() {
  /* Density thins the field without moving anything that stays. */
  float keep = step(aSeedA.y, uDensity);

  float grow = clamp(uReveal * 1.12 - aSeedB.w * 0.12, 0.0, 1.0);
  float u = aT * grow;

  vec3 c = curve(u);
  float du = 1.0 / float(${SEGMENTS});
  vec3 cPrev = curve(max(u - du, 0.0));
  vec3 cNext = curve(min(u + du, 1.0));

  vec2 tangent = normalize(cNext.xy - cPrev.xy + vec2(1e-6, 0.0));
  vec2 normal = vec2(-tangent.y, tangent.x);

  float w = max(c.z, 0.35);
  float persp = 6.0 / w;

  /* Out of focus reads as wide and faint, never as a blur filter. */
  float blur = abs(w - uFocus) * uDof;
  float halfW = (uWidth * uDpr * persp * (0.55 + aSeedA.z * 0.9) + blur * uDpr)
             * 0.0016;

  vec2 pos = c.xy + normal * aSide * halfW;

  /* World to clip, with the stage mirrored so the fan opens to the right. */
  float hh = HALF_H * w;
  float hw = hh * (uViewport.x / uViewport.y);
  gl_Position = vec4(pos.x / hw, pos.y / hh, 0.0, 1.0);

  float tipFade = smoothstep(1.0, 0.94, aT) * smoothstep(0.0, 0.02, aT);
  vX = aSide;
  vFade = tipFade * keep * (1.0 / (1.0 + blur * 0.9)) * pow(1.0 - shedAmount(), 1.5);
  vDepth = clamp((w - 4.2) / 4.0, 0.0, 1.0);
  vHot = 0.7 + aSeedB.y * 1.2;
}`;

const FRAG = `#version 300 es
precision highp float;

in float vX;
in float vFade;
in float vDepth;
in float vHot;

uniform vec3 uBody;
uniform vec3 uDeep;
uniform vec3 uHot;
uniform float uAlpha;

out vec4 outColor;

void main() {
  float x = vX;
  float body = exp(-x * x * 2.4);
  float core = exp(-x * x * 14.0);

  vec3 tint = mix(uBody, uDeep, vDepth);
  vec3 c = tint * body + uHot * core * vHot * 0.34;

  outColor = vec4(c * vFade * uAlpha, 1.0);
}`;

/* ---- post: downsample, separable blur, composite ---- */

const QUAD_VERT = `#version 300 es
precision highp float;
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const BLUR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
out vec4 outColor;
void main() {
  vec4 sum = texture(uTex, vUv) * 0.2270270270;
  sum += (texture(uTex, vUv + uStep * 1.3846153846)
        + texture(uTex, vUv - uStep * 1.3846153846)) * 0.3162162162;
  sum += (texture(uTex, vUv + uStep * 3.2307692308)
        + texture(uTex, vUv - uStep * 3.2307692308)) * 0.0702702703;
  outColor = sum;
}`;

const COMPOSITE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uSharp;
uniform sampler2D uBlurA;
uniform sampler2D uBlurB;
uniform vec3 uStage;
out vec4 outColor;
void main() {
  vec3 c = texture(uSharp, vUv).rgb
         + texture(uBlurA, vUv).rgb * 0.26
         + texture(uBlurB, vUv).rgb * 0.34;
  /* The curve is what stops a bright crossing from clipping to flat green. */
  vec3 toned = 1.0 - exp(-c * 0.95);
  vec3 srgb = pow(max(toned + uStage, 0.0), vec3(1.0 / 2.2));
  outColor = vec4(srgb, 1.0);
}`;

type Target = { fb: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number };

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("shader");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
  }
  return sh;
}

function link(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram();
  if (!p) throw new Error("program");
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, "aPos");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(p) ?? "link");
  }
  return p;
}

const srgbToLinear = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [16, 8, 0].map((shift) => {
    const c = ((n >> shift) & 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
};

export type Field = {
  resize: (w: number, h: number, dpr: number) => void;
  draw: (u: FieldUniforms, time: number) => void;
  dispose: () => void;
};

export function createStrandField(
  canvas: HTMLCanvasElement,
  palette: { body: string; deep: string; hot: string; stage: string },
): Field | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const float = gl.getExtension("EXT_color_buffer_float");
  const linearFloat = gl.getExtension("OES_texture_float_linear");
  const internal = float && linearFloat ? gl.RGBA16F : gl.RGBA8;
  const texType = float && linearFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

  let strandProg: WebGLProgram;
  let blurProg: WebGLProgram;
  let compProg: WebGLProgram;
  try {
    strandProg = link(gl, VERT, FRAG);
    blurProg = link(gl, QUAD_VERT, BLUR_FRAG);
    compProg = link(gl, QUAD_VERT, COMPOSITE_FRAG);
  } catch (error) {
    console.warn("[act] the strand field could not start:", error);
    return null;
  }

  /* ---- geometry: one strip, reused by every instance ---- */
  const verts = (SEGMENTS + 1) * 2;
  const side = new Float32Array(verts);
  const along = new Float32Array(verts);
  for (let i = 0; i <= SEGMENTS; i += 1) {
    side[i * 2] = -1;
    side[i * 2 + 1] = 1;
    along[i * 2] = i / SEGMENTS;
    along[i * 2 + 1] = i / SEGMENTS;
  }

  const seedA = new Float32Array(STRANDS * 4);
  const seedB = new Float32Array(STRANDS * 4);
  for (let i = 0; i < STRANDS; i += 1) {
    /* More strands on the outer bands, so the fan has edges rather than a
       uniform smear; a signed power curve keeps it symmetric. */
    const r = Math.random() * 2 - 1;
    seedA[i * 4] = 0.5 + Math.sign(r) * Math.abs(r) ** 0.72 * 0.5;
    seedA[i * 4 + 1] = Math.random();
    seedA[i * 4 + 2] = Math.random();
    seedA[i * 4 + 3] = Math.random();
    seedB[i * 4] = Math.random();
    seedB[i * 4 + 1] = Math.random();
    seedB[i * 4 + 2] = Math.random();
    seedB[i * 4 + 3] = Math.random();
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = (data: Float32Array, loc: number, size: number, divisor = 0) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    if (divisor) gl.vertexAttribDivisor(loc, divisor);
    return b;
  };
  buf(side, gl.getAttribLocation(strandProg, "aSide"), 1);
  buf(along, gl.getAttribLocation(strandProg, "aT"), 1);
  buf(seedA, gl.getAttribLocation(strandProg, "aSeedA"), 4, 1);
  buf(seedB, gl.getAttribLocation(strandProg, "aSeedB"), 4, 1);
  gl.bindVertexArray(null);

  const quadVao = gl.createVertexArray();
  gl.bindVertexArray(quadVao);
  const qb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const qLoc = gl.getAttribLocation(blurProg, "aPos");
  gl.enableVertexAttribArray(qLoc);
  gl.vertexAttribPointer(qLoc, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const makeTarget = (w: number, h: number): Target => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, texType, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fb, tex, w, h };
  };

  let targets: Target[] = [];
  let vw = 1;
  let vh = 1;
  let dpr = 1;

  const dropTargets = () => {
    for (const t of targets) {
      gl.deleteFramebuffer(t.fb);
      gl.deleteTexture(t.tex);
    }
    targets = [];
  };

  const resize = (w: number, h: number, nextDpr: number) => {
    dpr = Math.min(nextDpr, 1.6);
    vw = Math.max(1, Math.round(w * dpr));
    vh = Math.max(1, Math.round(h * dpr));
    canvas.width = vw;
    canvas.height = vh;
    dropTargets();
    targets = [
      makeTarget(vw, vh),                                           // sharp
      makeTarget(Math.ceil(vw / 4), Math.ceil(vh / 4)),             // quarter
      makeTarget(Math.ceil(vw / 4), Math.ceil(vh / 4)),             // quarter ping
      makeTarget(Math.ceil(vw / 8), Math.ceil(vh / 8)),             // eighth
      makeTarget(Math.ceil(vw / 8), Math.ceil(vh / 8)),             // eighth ping
    ];
  };

  const body = srgbToLinear(palette.body);
  const deep = srgbToLinear(palette.deep);
  const hot = srgbToLinear(palette.hot);
  const stage = srgbToLinear(palette.stage);

  const uni = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  const S = {
    viewport: uni(strandProg, "uViewport"),
    dpr: uni(strandProg, "uDpr"),
    time: uni(strandProg, "uTime"),
    origin: uni(strandProg, "uOrigin"),
    spread: uni(strandProg, "uSpread"),
    length: uni(strandProg, "uLength"),
    droop: uni(strandProg, "uDroop"),
    curl: uni(strandProg, "uCurl"),
    waveAmp: uni(strandProg, "uWaveAmp"),
    reveal: uni(strandProg, "uReveal"),
    density: uni(strandProg, "uDensity"),
    camZ: uni(strandProg, "uCamZ"),
    focus: uni(strandProg, "uFocus"),
    dof: uni(strandProg, "uDof"),
    width: uni(strandProg, "uWidth"),
    ring: uni(strandProg, "uRing"),
    ringRadius: uni(strandProg, "uRingRadius"),
    twist: uni(strandProg, "uTwist"),
    shed: uni(strandProg, "uShed"),
    base: uni(strandProg, "uBase"),
    bodyC: uni(strandProg, "uBody"),
    deepC: uni(strandProg, "uDeep"),
    hotC: uni(strandProg, "uHot"),
    alpha: uni(strandProg, "uAlpha"),
  };
  const B = { tex: uni(blurProg, "uTex"), step: uni(blurProg, "uStep") };
  const C = {
    sharp: uni(compProg, "uSharp"),
    blurA: uni(compProg, "uBlurA"),
    blurB: uni(compProg, "uBlurB"),
    stage: uni(compProg, "uStage"),
  };

  const blit = (from: Target, to: Target, sx: number, sy: number) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
    gl.viewport(0, 0, to.w, to.h);
    gl.useProgram(blurProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, from.tex);
    gl.uniform1i(B.tex, 0);
    gl.uniform2f(B.step, sx / from.w, sy / from.h);
    gl.bindVertexArray(quadVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const draw = (u: FieldUniforms, time: number) => {
    if (targets.length === 0) return;
    const [sharp, qa, qb2, ea, eb] = targets;

    gl.bindFramebuffer(gl.FRAMEBUFFER, sharp.fb);
    gl.viewport(0, 0, vw, vh);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    gl.useProgram(strandProg);
    gl.uniform2f(S.viewport, vw, vh);
    gl.uniform1f(S.dpr, dpr);
    gl.uniform1f(S.time, time);
    gl.uniform2f(S.origin, u.originX, u.originY);
    gl.uniform1f(S.shed, u.shed);
    gl.uniform1f(S.spread, u.spread);
    gl.uniform1f(S.length, u.length);
    gl.uniform1f(S.droop, u.droop);
    gl.uniform1f(S.curl, u.curl);
    gl.uniform1f(S.waveAmp, u.waveAmp);
    gl.uniform1f(S.reveal, u.reveal);
    gl.uniform1f(S.density, u.density);
    gl.uniform1f(S.camZ, u.camZ);
    gl.uniform1f(S.focus, u.focus);
    gl.uniform1f(S.dof, u.dof);
    gl.uniform1f(S.width, u.width);
    gl.uniform1f(S.ring, u.ring);
    gl.uniform1f(S.ringRadius, u.ringRadius);
    gl.uniform1f(S.twist, u.twist);
    gl.uniform1f(S.base, u.base);
    gl.uniform3f(S.bodyC, body[0], body[1], body[2]);
    gl.uniform3f(S.deepC, deep[0], deep[1], deep[2]);
    gl.uniform3f(S.hotC, hot[0], hot[1], hot[2]);
    gl.uniform1f(S.alpha, u.alpha);

    gl.bindVertexArray(vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, verts, STRANDS);

    gl.disable(gl.BLEND);
    blit(sharp, qa, 1, 0);
    blit(qa, qb2, 0, 1);
    blit(qb2, ea, 1, 0);
    blit(ea, eb, 0, 1);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, vw, vh);
    gl.useProgram(compProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sharp.tex);
    gl.uniform1i(C.sharp, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, qb2.tex);
    gl.uniform1i(C.blurA, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, eb.tex);
    gl.uniform1i(C.blurB, 2);
    gl.uniform3f(C.stage, stage[0], stage[1], stage[2]);
    gl.bindVertexArray(quadVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  return {
    resize,
    draw,
    dispose: () => {
      dropTargets();
      gl.deleteProgram(strandProg);
      gl.deleteProgram(blurProg);
      gl.deleteProgram(compProg);
    },
  };
}
