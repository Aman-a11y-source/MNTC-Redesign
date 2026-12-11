"use client";

/**
 * ParticleHero: "living maths" in the home hero.
 *
 * Tens of thousands of points (cyan → purple) morph between five real mathematical objects:
 * the Lorenz attractor, the lemniscate (∞), a Möbius strip, a trefoil knot and a Fibonacci
 * sphere. All shapes are uploaded once; the vertex shader blends between two of them, so the
 * CPU only updates a few uniforms per frame.
 *
 * - The cursor repels nearby particles; a click sends a shock-wave and morphs to the next shape.
 * - Particles fly in from a scattered cloud when the hero appears.
 * - Scrolling away spreads the cloud out and fades it.
 * - Plain WebGL 1, DPR capped, paused off-screen and in background tabs.
 */

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { decode } from "./decode";

export const SHAPES = [
  { name: "Lorenz attractor", formula: "σ = 10 · ρ = 28 · β = 8⁄3" },
  { name: "Lemniscate of Bernoulli", formula: "(x² + y²)² = a²(x² − y²)" },
  { name: "Möbius strip", formula: "one surface · one edge" },
  { name: "Trefoil knot", formula: "x = sin t + 2 sin 2t" },
  { name: "Fibonacci sphere", formula: "θ = 2πi / φ²" },
];

const AUTO_MS = 7000;

// ───────────────────────── shape generators (all roughly within radius 1) ─────────────────────────

const rand = (a = -1, b = 1) => a + Math.random() * (b - a);

function lorenz(n: number) {
  const out = new Float32Array(n * 3);
  let x = 0.1, y = 0, z = 0;
  const s = 10, r = 28, b = 8 / 3, dt = 0.004;
  for (let i = 0; i < 2000; i++) {
    const dx = s * (y - x), dy = x * (r - z) - y, dz = x * y - b * z;
    x += dx * dt; y += dy * dt; z += dz * dt;
  }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) {
      const dx = s * (y - x), dy = x * (r - z) - y, dz = x * y - b * z;
      x += dx * dt; y += dy * dt; z += dz * dt;
    }
    out[i * 3] = x / 22 + rand() * 0.008;
    out[i * 3 + 1] = (z - 24) / 22 + rand() * 0.008;
    out[i * 3 + 2] = y / 22 + rand() * 0.008;
  }
  return out;
}

function lemniscate(n: number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = Math.random() * Math.PI * 2;
    const d = 1 + Math.sin(t) ** 2;
    const a = 1.35;
    const r = 0.13 * Math.sqrt(Math.random());
    const ang = Math.random() * Math.PI * 2;
    out[i * 3] = (a * Math.cos(t)) / d;
    out[i * 3 + 1] = (a * Math.sin(t) * Math.cos(t)) / d + Math.cos(ang) * r * 0.6;
    out[i * 3 + 2] = Math.sin(ang) * r;
  }
  return out;
}

function mobius(n: number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = rand(-1, 1) * 0.55;
    const w = 1 + (v / 2) * Math.cos(u / 2);
    const px = w * Math.cos(u), py = w * Math.sin(u), pz = (v / 2) * Math.sin(u / 2);
    // tilt so both the twist and the loop are visible
    out[i * 3] = px * 0.95;
    out[i * 3 + 1] = (py * 0.5 + pz * 0.86) * 0.95;
    out[i * 3 + 2] = (-py * 0.86 + pz * 0.5) * 0.95;
  }
  return out;
}

function trefoil(n: number) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = Math.random() * Math.PI * 2;
    const r = 0.09 * Math.sqrt(Math.random());
    const a = Math.random() * Math.PI * 2;
    out[i * 3] = (Math.sin(t) + 2 * Math.sin(2 * t)) / 3 + Math.cos(a) * r;
    out[i * 3 + 1] = (Math.cos(t) - 2 * Math.cos(2 * t)) / 3 + Math.sin(a) * r;
    out[i * 3 + 2] = -Math.sin(3 * t) / 3 + rand() * r;
  }
  return out;
}

function fibonacciSphere(n: number) {
  const out = new Float32Array(n * 3);
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = phi * i;
    const s = 0.95 + rand(0, 0.03);
    out[i * 3] = Math.cos(th) * r * s;
    out[i * 3 + 1] = y * s;
    out[i * 3 + 2] = Math.sin(th) * r * s;
  }
  return out;
}

const GENERATORS = [lorenz, lemniscate, mobius, trefoil, fibonacciSphere];

// ───────────────────────── shaders ─────────────────────────

const VERT = /* glsl */ `
precision highp float;
attribute vec3 a0; attribute vec3 a1; attribute vec3 a2; attribute vec3 a3; attribute vec3 a4;
attribute vec4 aRand;
uniform float uFrom, uTo, uT, uTime, uAspect, uScale, uSpread, uAssemble, uPx, uRotX, uRotY;
uniform vec2 uMouse; uniform float uMouseOn;
uniform vec3 uShock; // xy = position (ndc), z = start time
varying vec3 vColor; varying float vAlpha;

vec3 shape(float i) {
  if (i < 0.5) return a0;
  if (i < 1.5) return a1;
  if (i < 2.5) return a2;
  if (i < 3.5) return a3;
  return a4;
}

void main() {
  float p = smoothstep(0.0, 1.0, clamp(uT * 1.6 - aRand.x * 0.6, 0.0, 1.0));
  vec3 pos = mix(shape(uFrom), shape(uTo), p);
  vec3 jitter = aRand.yzw - 0.5;
  pos += jitter * sin(p * 3.14159) * 0.9;                  // swirl outward mid-morph
  pos += jitter * 0.012 * sin(uTime * 1.3 + aRand.x * 40.0); // breathing
  pos = mix(jitter * vec3(7.0, 5.0, 1.6), pos, uAssemble);  // intro: fly in from a wide, flat cloud
  pos *= 1.0 + uSpread * (1.2 + aRand.x);                   // scroll away: spread out

  float cy = cos(uRotY), sy = sin(uRotY), cx = cos(uRotX), sx = sin(uRotX);
  pos = vec3(cy * pos.x + sy * pos.z, pos.y, -sy * pos.x + cy * pos.z);
  pos = vec3(pos.x, cx * pos.y - sx * pos.z, sx * pos.y + cx * pos.z);

  float w = max(pos.z + 3.2, 1.2);
  vec2 ndc = vec2(pos.x * uScale / uAspect, pos.y * uScale) * (3.2 / w);

  vec2 d = ndc - uMouse; d.x *= uAspect;
  float l = length(d) + 1e-4;
  ndc += (d / l) * 0.10 * exp(-l * l / 0.035) * uMouseOn * vec2(1.0 / uAspect, 1.0);

  float age = uTime - uShock.z;
  vec2 ds = ndc - uShock.xy; ds.x *= uAspect;
  float ls = length(ds) + 1e-4;
  float ring = exp(-pow((ls - age * 1.4) * 7.0, 2.0)) * max(0.0, 1.0 - age / 1.6);
  ndc += (ds / ls) * ring * 0.12 * vec2(1.0 / uAspect, 1.0);

  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = min(uPx * (0.6 + aRand.y * 1.2) * (3.2 / w), uPx * 4.0);

  vec3 cyan = vec3(0.0, 1.0, 0.875), purple = vec3(0.486, 0.227, 0.929), ice = vec3(0.62, 1.0, 0.95);
  vColor = mix(cyan, purple, smoothstep(0.15, 0.85, aRand.z * 0.7 + (pos.x + 1.0) * 0.18));
  if (aRand.w > 0.97) vColor = ice;
  vAlpha = (0.35 + aRand.y * 0.55) * (1.0 - uSpread * 0.85) * clamp(1.8 - w * 0.35, 0.25, 1.0) + ring * 0.5;
}`;

const FRAG = /* glsl */ `
precision mediump float;
varying vec3 vColor; varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

// ───────────────────────── component ─────────────────────────

/** Fills its (relative) parent and sets data-fx="on" on it once WebGL is running, so a fallback image can hide. */
export default function ParticleHero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLSpanElement>(null);
  const nextRef = useRef<() => void>(() => {});
  const [shape, setShape] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    gsap.registerPlugin(ScrollTrigger);
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!gl || gl.isContextLost()) {
      canvas.style.display = "none";
      return;
    }

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const N = mobile ? 11000 : 24000;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
    } catch (err) {
      console.warn("ParticleHero disabled:", err);
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(prog);

    const attrib = (name: string, data: Float32Array, size: number) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
      return buf;
    };
    const buffers = GENERATORS.map((g, i) => attrib(`a${i}`, g(N), 3));
    const r = new Float32Array(N * 4);
    for (let i = 0; i < r.length; i++) r[i] = Math.random();
    buffers.push(attrib("aRand", r, 4));

    const U: Record<string, WebGLUniformLocation | null> = {};
    for (const n of ["uFrom", "uTo", "uT", "uTime", "uAspect", "uScale", "uSpread", "uAssemble", "uPx", "uRotX", "uRotY", "uMouse", "uMouseOn", "uShock"])
      U[n] = gl.getUniformLocation(prog, n);

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    // ── state
    const s = {
      from: 0, to: 0, t: 1,
      assemble: 0, spread: 0,
      rotY: 0, rotX: -0.25, tiltX: 0, tiltY: 0,
      mouse: [9, 9] as [number, number], mouseOn: 0, mouseGoal: 0,
      shock: [9, 9, -99] as [number, number, number],
    };
    let w = 0, h = 0;
    let visible = true;
    let lastAuto = performance.now();
    const t0 = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const goTo = (next: number) => {
      if (next === s.to && s.t < 1) return;
      s.from = s.to;
      s.to = next;
      s.t = 0;
      lastAuto = performance.now();
      gsap.to(s, { t: 1, duration: 2.2, ease: "power2.inOut", overwrite: true });
      setShape(next);
    };
    const next = () => {
      let n = s.to;
      while (n === s.to) n = Math.floor(Math.random() * SHAPES.length);
      goTo(n);
    };
    nextRef.current = () => {
      const now = (performance.now() - t0) / 1000;
      s.shock = [s.mouseOn > 0.5 ? s.mouse[0] : 0, s.mouseOn > 0.5 ? s.mouse[1] : 0, now];
      next();
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      s.mouse = [x, y];
      s.mouseGoal = Math.abs(x) < 1.1 && Math.abs(y) < 1.1 ? 1 : 0;
      s.tiltY = x * 0.35;
      s.tiltX = y * 0.2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    // Fly in once the intro (if any) has finished.
    const assemble = () => gsap.to(s, { assemble: 1, duration: 2.4, ease: "expo.out" });
    let failsafe = 0;
    if (document.documentElement.classList.contains("intro-playing")) {
      window.addEventListener("mntc:intro-done", assemble, { once: true });
      failsafe = window.setTimeout(assemble, 4600);
    } else assemble();

    const st = { trigger: wrap.closest("section") ?? wrap, start: "top top", end: "bottom top", scrub: true };
    const spread = gsap.to(s, { spread: 1, ease: "none", scrollTrigger: st });

    const render = (_t: number, dtMs: number) => {
      if (!visible || document.hidden) return;
      const now = performance.now();
      if (now - lastAuto > AUTO_MS && s.t >= 1) next();
      const dt = Math.min(dtMs, 50) / 1000;
      s.rotY += dt * 0.18 + (s.tiltY - 0) * dt * 0.4;
      s.rotX += ((-0.25 - s.tiltX) - s.rotX) * 0.04;
      s.mouseOn += (s.mouseGoal - s.mouseOn) * 0.08;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uFrom, s.from);
      gl.uniform1f(U.uTo, s.to);
      gl.uniform1f(U.uT, s.t);
      gl.uniform1f(U.uTime, (now - t0) / 1000);
      gl.uniform1f(U.uAspect, w / h);
      gl.uniform1f(U.uScale, (Math.min(w, h * 1.1) / h) * 0.62);
      gl.uniform1f(U.uSpread, s.spread);
      gl.uniform1f(U.uAssemble, s.assemble);
      gl.uniform1f(U.uPx, (mobile ? 2.4 : 2.6) * dpr);
      gl.uniform1f(U.uRotX, s.rotX);
      gl.uniform1f(U.uRotY, s.rotY);
      gl.uniform2f(U.uMouse, s.mouse[0], s.mouse[1]);
      gl.uniform1f(U.uMouseOn, s.mouseOn);
      gl.uniform3f(U.uShock, s.shock[0], s.shock[1], s.shock[2]);
      gl.drawArrays(gl.POINTS, 0, N);
    };
    gsap.ticker.add(render);
    const host = wrap.parentElement;
    host?.setAttribute("data-fx", "on");

    return () => {
      host?.removeAttribute("data-fx");
      gsap.ticker.remove(render);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("mntc:intro-done", assemble);
      window.clearTimeout(failsafe);
      spread.scrollTrigger?.kill();
      spread.kill();
      gsap.killTweensOf(s);
      ro.disconnect();
      io.disconnect();
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(prog);
    };
  }, []);

  useEffect(() => {
    if (captionRef.current) decode(captionRef.current, { duration: 800 });
  }, [shape]);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas ref={canvasRef} aria-hidden="true" className="absolute -inset-[30%] w-[160%] h-[160%] pointer-events-none" />
      <button
        type="button"
        onClick={() => nextRef.current()}
        aria-label={`Showing the ${SHAPES[shape].name}. Show another shape`}
        className="absolute inset-[8%] rounded-full cursor-target focus-visible:outline-2 focus-visible:outline-[#00FFDF]"
      />
      <p className="absolute left-0 right-0 -bottom-2 sm:bottom-0 text-center pointer-events-none select-none">
        <span ref={captionRef} className="block text-[0.7rem] sm:text-xs font-bold tracking-[0.3em] uppercase text-[#9FFFF3]/80">
          {SHAPES[shape].name}
        </span>
        <span className="block mt-1 text-[0.7rem] font-mono text-white/35">{SHAPES[shape].formula}</span>
      </p>
    </div>
  );
}
