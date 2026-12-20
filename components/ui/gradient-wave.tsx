"use client";

// Gradient Wave (21st.dev): a WebGL mesh whose vertices ripple with simplex noise and blend between colours.
// Adapted for Zythex: sized to its container (not the window), paused when off screen or in a hidden tab,
// and drawn as a single still frame under reduced motion. If WebGL is unavailable nothing is drawn, so keep
// a CSS background behind it as the fallback.

import { useEffect, useRef } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */

function normalizeColor(hex: number): number[] {
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (255 & hex) / 255];
}

class MiniGl {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  meshes: any[] = [];
  commonUniforms: any;
  width = 1;
  height = 1;
  Material: any;
  Uniform: any;
  PlaneGeometry: any;
  Mesh: any;
  Attribute: any;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl", { antialias: true, premultipliedAlpha: false });
    if (!gl) throw new Error("WebGL not supported");
    this.gl = gl;
    const context = gl;
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const mini = this;

    this.Uniform = class {
      type = "float";
      value: any;
      typeFn: string;
      excludeFrom?: string;
      transpose?: boolean;
      constructor(e: any) {
        Object.assign(this, e);
        const map: Record<string, string> = { float: "1f", int: "1i", vec2: "2fv", vec3: "3fv", vec4: "4fv", mat4: "Matrix4fv" };
        this.typeFn = map[this.type] || "1f";
      }
      update(location: any) {
        if (this.value === undefined || location === null) return;
        const fn = `uniform${this.typeFn}`;
        if (this.typeFn.indexOf("Matrix") === 0) (context as any)[fn](location, this.transpose || false, this.value);
        else (context as any)[fn](location, this.value);
      }
      getDeclaration(name: string, type: string, length?: number): string {
        if (this.excludeFrom === type) return "";
        if (this.type === "array") return this.value[0].getDeclaration(name, type, this.value.length) + `\nconst int ${name}_length = ${this.value.length};`;
        if (this.type === "struct") {
          let n = name.replace("u_", "");
          n = n.charAt(0).toUpperCase() + n.slice(1);
          const fields = Object.entries(this.value).map(([k, u]: [string, any]) => u.getDeclaration(k, type).replace(/^uniform/, "")).join("");
          return `uniform struct ${n}\n{\n${fields}\n} ${name}${length ? `[${length}]` : ""};`;
        }
        return `uniform ${this.type} ${name}${length ? `[${length}]` : ""};`;
      }
    };

    this.Attribute = class {
      type: number = context.FLOAT;
      normalized = false;
      buffer: WebGLBuffer;
      target!: number;
      size!: number;
      values?: Float32Array | Uint16Array;
      constructor(e: any) {
        this.buffer = context.createBuffer()!;
        Object.assign(this, e);
      }
      update() {
        if (!this.values) return;
        context.bindBuffer(this.target, this.buffer);
        context.bufferData(this.target, this.values, context.STATIC_DRAW);
      }
      attach(e: string, t: WebGLProgram) {
        const n = context.getAttribLocation(t, e);
        if (this.target === context.ARRAY_BUFFER) {
          context.bindBuffer(this.target, this.buffer);
          context.enableVertexAttribArray(n);
          context.vertexAttribPointer(n, this.size, this.type, this.normalized, 0, 0);
        }
        return n;
      }
      use(e: number) {
        context.bindBuffer(this.target, this.buffer);
        if (this.target === context.ARRAY_BUFFER) {
          context.enableVertexAttribArray(e);
          context.vertexAttribPointer(e, this.size, this.type, this.normalized, 0, 0);
        }
      }
    };

    this.Material = class {
      uniforms: any;
      uniformInstances: any[] = [];
      program!: WebGLProgram;
      constructor(vertexShaders: string, fragments: string, uniforms: any = {}) {
        const shader = (type: number, src: string) => {
          const s = context.createShader(type)!;
          context.shaderSource(s, src);
          context.compileShader(s);
          if (!context.getShaderParameter(s, context.COMPILE_STATUS)) throw new Error(context.getShaderInfoLog(s) || "Shader compilation error");
          return s;
        };
        const decl = (u: any, type: string) => Object.entries(u).map(([k, v]: [string, any]) => v.getDeclaration(k, type)).join("\n");
        this.uniforms = uniforms;
        const prefix = "precision highp float;";
        const vertexSource = `${prefix}\nattribute vec4 position;\nattribute vec2 uv;\nattribute vec2 uvNorm;\n${decl(mini.commonUniforms, "vertex")}\n${decl(uniforms, "vertex")}\n${vertexShaders}`;
        const fragmentSource = `${prefix}\n${decl(mini.commonUniforms, "fragment")}\n${decl(uniforms, "fragment")}\n${fragments}`;
        this.program = context.createProgram()!;
        context.attachShader(this.program, shader(context.VERTEX_SHADER, vertexSource));
        context.attachShader(this.program, shader(context.FRAGMENT_SHADER, fragmentSource));
        context.linkProgram(this.program);
        if (!context.getProgramParameter(this.program, context.LINK_STATUS)) throw new Error(context.getProgramInfoLog(this.program) || "Program linking error");
        context.useProgram(this.program);
        this.attachUniforms(undefined, mini.commonUniforms);
        this.attachUniforms(undefined, this.uniforms);
      }
      attachUniforms(name: string | undefined, uniforms: any): void {
        if (name === undefined) Object.entries(uniforms).forEach(([n, u]) => this.attachUniforms(n, u));
        else if (uniforms.type === "array") uniforms.value.forEach((u: any, i: number) => this.attachUniforms(`${name}[${i}]`, u));
        else if (uniforms.type === "struct") Object.entries(uniforms.value).forEach(([u, i]) => this.attachUniforms(`${name}.${u}`, i));
        else this.uniformInstances.push({ uniform: uniforms, location: context.getUniformLocation(this.program, name) });
      }
    };

    this.PlaneGeometry = class {
      attributes: any;
      vertexCount = 0;
      xSegCount = 0;
      ySegCount = 0;
      constructor() {
        this.attributes = {
          position: new mini.Attribute({ target: context.ARRAY_BUFFER, size: 3 }),
          uv: new mini.Attribute({ target: context.ARRAY_BUFFER, size: 2 }),
          uvNorm: new mini.Attribute({ target: context.ARRAY_BUFFER, size: 2 }),
          index: new mini.Attribute({ target: context.ELEMENT_ARRAY_BUFFER, size: 3, type: context.UNSIGNED_SHORT }),
        };
      }
      setTopology(xSegs = 1, ySegs = 1) {
        this.xSegCount = xSegs;
        this.ySegCount = ySegs;
        this.vertexCount = (xSegs + 1) * (ySegs + 1);
        const quads = xSegs * ySegs * 2;
        const uv = new Float32Array(2 * this.vertexCount), un = new Float32Array(2 * this.vertexCount), idx = new Uint16Array(3 * quads);
        for (let y = 0; y <= ySegs; y++) {
          for (let x = 0; x <= xSegs; x++) {
            const i = y * (xSegs + 1) + x;
            uv[2 * i] = x / xSegs;
            uv[2 * i + 1] = 1 - y / ySegs;
            un[2 * i] = (x / xSegs) * 2 - 1;
            un[2 * i + 1] = 1 - (y / ySegs) * 2;
            if (x < xSegs && y < ySegs) {
              const s = y * xSegs + x;
              idx[6 * s] = i; idx[6 * s + 1] = i + 1 + xSegs; idx[6 * s + 2] = i + 1;
              idx[6 * s + 3] = i + 1; idx[6 * s + 4] = i + 1 + xSegs; idx[6 * s + 5] = i + 2 + xSegs;
            }
          }
        }
        this.attributes.uv.values = uv; this.attributes.uvNorm.values = un; this.attributes.index.values = idx;
        this.attributes.uv.update(); this.attributes.uvNorm.update(); this.attributes.index.update();
      }
      setSize(width = 1, height = 1) {
        const pos = new Float32Array(3 * this.vertexCount);
        const ox = width / -2, oy = height / -2, sw = width / this.xSegCount, sh = height / this.ySegCount;
        for (let y = 0; y <= this.ySegCount; y++) {
          for (let x = 0; x <= this.xSegCount; x++) {
            const i = y * (this.xSegCount + 1) + x;
            pos[3 * i] = ox + x * sw;
            pos[3 * i + 1] = -(oy + y * sh);
            pos[3 * i + 2] = 0;
          }
        }
        this.attributes.position.values = pos;
        this.attributes.position.update();
      }
    };

    this.Mesh = class {
      geometry: any;
      material: any;
      attributeInstances: any[] = [];
      constructor(geometry: any, material: any) {
        this.geometry = geometry;
        this.material = material;
        Object.entries(geometry.attributes).forEach(([e, a]: [string, any]) => this.attributeInstances.push({ attribute: a, location: a.attach(e, material.program) }));
        mini.meshes.push(this);
      }
      draw() {
        context.useProgram(this.material.program);
        this.material.uniformInstances.forEach(({ uniform, location }: any) => uniform.update(location));
        this.attributeInstances.forEach(({ attribute, location }: any) => attribute.use(location));
        context.drawElements(context.TRIANGLES, this.geometry.attributes.index.values.length, context.UNSIGNED_SHORT, 0);
      }
    };

    const id = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    this.commonUniforms = {
      projectionMatrix: new this.Uniform({ type: "mat4", value: id }),
      modelViewMatrix: new this.Uniform({ type: "mat4", value: id }),
      resolution: new this.Uniform({ type: "vec2", value: [1, 1] }),
      aspectRatio: new this.Uniform({ type: "float", value: 1 }),
    };
  }

  /** w/h in CSS px (the scene's units); `scale` sets the backing store's pixels per CSS px. */
  setSize(w: number, h: number, scale = 1) {
    this.width = w; this.height = h;
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
    this.canvas.width = cw; this.canvas.height = ch;
    this.gl.viewport(0, 0, cw, ch);
    this.commonUniforms.resolution.value = [w, h];
    this.commonUniforms.aspectRatio.value = w / h;
    this.commonUniforms.projectionMatrix.value = [2 / w, 0, 0, 0, 0, 2 / h, 0, 0, 0, 0, -0.001, 0, 0, 0, 0, 1];
  }

  render() {
    this.gl.clearColor(0, 0, 0, 0);
    this.gl.clearDepth(1);
    this.meshes.forEach((m) => m.draw());
  }
}

const VERTEX = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
vec3 blendNormal(vec3 base, vec3 blend, float opacity) { return (blend * opacity + base * (1.0 - opacity)); }
varying vec3 v_color;
void main() {
  float time = u_time * u_global.noiseSpeed;
  vec2 noiseCoord = resolution * uvNorm * u_global.noiseFreq;
  float tilt = resolution.y / 2.0 * uvNorm.y;
  float incline = resolution.x * uvNorm.x / 2.0 * u_vertDeform.incline;
  float offset = resolution.x / 2.0 * u_vertDeform.incline * mix(u_vertDeform.offsetBottom, u_vertDeform.offsetTop, uv.y);
  float noise = snoise(vec3(
    noiseCoord.x * u_vertDeform.noiseFreq.x + time * u_vertDeform.noiseFlow,
    noiseCoord.y * u_vertDeform.noiseFreq.y,
    time * u_vertDeform.noiseSpeed + u_vertDeform.noiseSeed
  )) * u_vertDeform.noiseAmp;
  noise *= 1.0 - pow(abs(uvNorm.y), 2.0);
  noise = max(0.0, noise);
  vec3 pos = vec3(position.x, position.y + tilt + incline + noise - offset, position.z);
  v_color = u_baseColor;
  for (int i = 0; i < u_waveLayers_length; i++) {
    WaveLayers layer = u_waveLayers[i];
    float layerNoise = smoothstep(layer.noiseFloor, layer.noiseCeil, snoise(vec3(
      noiseCoord.x * layer.noiseFreq.x + time * layer.noiseFlow,
      noiseCoord.y * layer.noiseFreq.y,
      time * layer.noiseSpeed + layer.noiseSeed
    )) / 2.0 + 0.5);
    v_color = blendNormal(v_color, layer.color, pow(layerNoise, 4.));
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`;

/** The gradient is all soft blends, so half the pixels look identical and cost a quarter of the fill. */
const PX_SCALE = 0.5;

const FRAGMENT = `
varying vec3 v_color;
void main() {
  vec3 color = v_color;
  if (u_darken_top == 1.0) {
    vec2 st = gl_FragCoord.xy / (resolution.xy * u_px_scale);
    color.g -= pow(st.y + sin(-12.0) * st.x, u_shadow_power) * 0.4;
  }
  gl_FragColor = vec4(color, 1.0);
}`;

type Deform = { incline?: number; offsetTop?: number; offsetBottom?: number; noiseFreq?: [number, number]; noiseAmp?: number; noiseSpeed?: number; noiseFlow?: number; noiseSeed?: number };

class Gradient {
  minigl: MiniGl;
  mesh: any;
  time = 0;
  last = 0;
  raf = 0;
  playing = false;

  constructor(canvas: HTMLCanvasElement, colors: string[], o: { shadowPower: number; darkenTop: boolean; noiseSpeed: number; noiseFrequency: [number, number]; deform: Deform; seed: number }) {
    this.minigl = new MiniGl(canvas);
    const mg = this.minigl;
    const c = colors.map((h) => normalizeColor(parseInt(h.replace("#", ""), 16)));
    const U = (value: any, type?: string, excludeFrom?: string) => new mg.Uniform({ value, ...(type ? { type } : {}), ...(excludeFrom ? { excludeFrom } : {}) });
    const deform = { incline: 0, offsetTop: -0.5, offsetBottom: -0.5, noiseFreq: [3, 4], noiseAmp: 320, noiseSpeed: 10, noiseFlow: 3, noiseSeed: 5, ...o.deform };
    const uniforms: any = {
      u_time: U(o.seed),
      u_shadow_power: U(o.shadowPower),
      u_darken_top: U(o.darkenTop ? 1 : 0),
      u_px_scale: U(PX_SCALE),
      u_global: U({ noiseFreq: U(o.noiseFrequency, "vec2"), noiseSpeed: U(o.noiseSpeed) }, "struct"),
      u_vertDeform: U(Object.fromEntries(Object.entries(deform).map(([k, v]) => [k, Array.isArray(v) ? U(v, "vec2") : U(v)])), "struct", "fragment"),
      u_baseColor: U(c[0], "vec3", "fragment"),
      u_waveLayers: U([], "array", "fragment"),
    };
    for (let i = 1; i < c.length; i++) {
      uniforms.u_waveLayers.value.push(U({
        color: U(c[i], "vec3"),
        noiseFreq: U([2 + i / c.length, 3 + i / c.length], "vec2"),
        noiseSpeed: U(11 + 0.3 * i),
        noiseFlow: U(6.5 + 0.3 * i),
        noiseSeed: U(5 + 10 * i),
        noiseFloor: U(0.1),
        noiseCeil: U(0.63 + 0.07 * i),
      }, "struct"));
    }
    this.time = o.seed;
    this.mesh = new mg.Mesh(new mg.PlaneGeometry(), new mg.Material(VERTEX, FRAGMENT, uniforms));
  }

  resize(w: number, h: number) {
    this.minigl.setSize(w, h, PX_SCALE);
    this.mesh.geometry.setTopology(Math.max(2, Math.ceil(w * 0.02)), Math.max(2, Math.ceil(h * 0.05)));
    this.mesh.geometry.setSize(w, h);
    this.draw();
  }

  draw() {
    this.mesh.material.uniforms.u_time.value = this.time;
    this.minigl.render();
  }

  tick = (t: number) => {
    if (!this.playing) return;
    // hold the wave still while the page scrolls (the scroll gets every frame)
    if (document.documentElement.classList.contains("zx-scrolling")) { this.last = t; this.raf = requestAnimationFrame(this.tick); return; }
    this.time += Math.min(t - this.last, 1000 / 15);
    this.last = t;
    this.draw();
    this.raf = requestAnimationFrame(this.tick);
  };

  play() {
    if (this.playing) return;
    this.playing = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  pause() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
  }
}

interface GradientWaveProps {
  /** First colour is the base; each later colour is a wave layer (up to 4 layers). */
  colors?: string[];
  isPlaying?: boolean;
  className?: string;
  shadowPower?: number;
  darkenTop?: boolean;
  noiseSpeed?: number;
  noiseFrequency?: [number, number];
  deform?: Deform;
  /** Start time, so the still frame (reduced motion) shows a composed wave rather than a flat field. */
  seed?: number;
}

const DEFAULT_COLORS = ["#38bdf8", "#ffffff", "#38bdf8", "#ffffff"];
const DEFAULT_FREQ: [number, number] = [0.0001, 0.0009];
const DEFAULT_DEFORM: Deform = { incline: 0.5, noiseAmp: 250, noiseFlow: 5 };

export function GradientWave({
  colors = DEFAULT_COLORS,
  isPlaying = true,
  className = "",
  shadowPower = 8,
  darkenTop = false,
  noiseSpeed = 0.00001,
  noiseFrequency = DEFAULT_FREQ,
  deform = DEFAULT_DEFORM,
  seed = 12000,
}: GradientWaveProps) {
  const box = useRef<HTMLDivElement>(null);
  // the scene is built once; later prop changes would need a remount (key) to apply
  const opts = useRef({ colors, shadowPower, darkenTop, noiseSpeed, noiseFrequency, deform, seed });
  const playRef = useRef(isPlaying);
  playRef.current = isPlaying;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const canvas = document.createElement("canvas");
    Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", opacity: "0", transition: "opacity .8s ease" });
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);

    let g: Gradient;
    try {
      const o = opts.current;
      g = new Gradient(canvas, o.colors.slice(0, 5), o);
    } catch (e) {
      console.warn("GradientWave: WebGL unavailable, keeping the CSS background.", e);
      canvas.remove();
      return;
    }

    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const sync = () => (playRef.current && visible && !document.hidden && !reduce.matches ? g.play() : g.pause());
    const size = () => {
      const r = el.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
      if (w !== g.minigl.width || h !== g.minigl.height) g.resize(w, h);
    };
    size();
    requestAnimationFrame(() => (canvas.style.opacity = "1"));
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    sync();

    return () => {
      g.pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
      g.minigl.gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={box} aria-hidden className={`pointer-events-none absolute inset-0 z-0 h-full w-full overflow-hidden ${className}`} />;
}
