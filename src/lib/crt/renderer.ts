import type { CRTEffectMode } from "@/types/teletext";
import { TEXT_H, TEXT_W } from "@/lib/teletext/raster";
import { BLUR, PERSISTENCE, SCREEN, VERTEX } from "./shaders";

export interface ScreenGeometry {
  /** Tube size relative to the text area, horizontally and vertically. */
  border: readonly [number, number];
}

interface CrtLook {
  curve: readonly [number, number];
  lines: number;
  mask: number;
  bloom: number;
  converge: number;
  noise: number;
  decay: number;
}

const LOOKS: Record<CRTEffectMode, CrtLook> = {
  full: { curve: [0.028, 0.04], lines: 0.62, mask: 0.3, bloom: 0.4, converge: 0.55, noise: 0.05, decay: 0.72 },
  scanlines: { curve: [0, 0], lines: 0.5, mask: 0, bloom: 0.15, converge: 0, noise: 0, decay: 0 },
  none: { curve: [0, 0], lines: 0, mask: 0, bloom: 0, converge: 0, noise: 0, decay: 0 },
};

/** Where a point of the flat picture (0-1) ends up on the curved tube. */
export function project(x: number, y: number, mode: CRTEffectMode): [number, number] {
  const [curveX, curveY] = LOOKS[mode].curve;
  const targetX = x * 2 - 1;
  const targetY = y * 2 - 1;
  let screenX = targetX;
  let screenY = targetY;
  for (let i = 0; i < 4; i++) {
    const nextX = targetX / (1 + curveX * screenY * screenY);
    screenY = targetY / (1 + curveY * screenX * screenX);
    screenX = nextX;
  }
  return [(screenX + 1) / 2, (screenY + 1) / 2];
}

interface Target {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

class Program {
  private readonly locations = new Map<string, WebGLUniformLocation | null>();
  readonly handle: WebGLProgram;

  constructor(
    private readonly gl: WebGLRenderingContext,
    fragment: string,
  ) {
    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("WebGL context is lost");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader) ?? "Shader did not compile");
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Program did not link");
    }
    this.handle = program;
  }

  use(): this {
    this.gl.useProgram(this.handle);
    return this;
  }

  private at(name: string): WebGLUniformLocation | null {
    if (!this.locations.has(name)) {
      this.locations.set(name, this.gl.getUniformLocation(this.handle, name));
    }
    return this.locations.get(name) ?? null;
  }

  float(name: string, value: number): this {
    this.gl.uniform1f(this.at(name), value);
    return this;
  }

  vec2(name: string, [x, y]: readonly [number, number]): this {
    this.gl.uniform2f(this.at(name), x, y);
    return this;
  }

  texture(name: string, unit: number, texture: WebGLTexture): this {
    this.gl.activeTexture(this.gl.TEXTURE0 + unit);
    this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
    this.gl.uniform1i(this.at(name), unit);
    return this;
  }
}

/** Shows teletext frames on a simulated picture tube. */
export class CrtRenderer {
  private readonly persistence: Program;
  private readonly blur: Program;
  private readonly screen: Program;
  private readonly frame: WebGLTexture;
  private readonly quad: WebGLBuffer;
  private phosphor: [Target, Target];
  private readonly glow: [Target, Target];

  private constructor(private readonly gl: WebGLRenderingContext) {
    this.persistence = new Program(gl, PERSISTENCE);
    this.blur = new Program(gl, BLUR);
    this.screen = new Program(gl, SCREEN);
    this.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.frame = this.createTexture(TEXT_W, TEXT_H);
    this.phosphor = [this.createTarget(TEXT_W, TEXT_H), this.createTarget(TEXT_W, TEXT_H)];
    this.glow = [
      this.createTarget(TEXT_W / 2, TEXT_H / 2),
      this.createTarget(TEXT_W / 2, TEXT_H / 2),
    ];
  }

  /** Returns null when the browser has no usable WebGL. */
  static create(canvas: HTMLCanvasElement): CrtRenderer | null {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
    if (!gl) return null;
    try {
      return new CrtRenderer(gl);
    } catch (error) {
      console.error("CRT renderer:", error);
      return null;
    }
  }

  private createTexture(width: number, height: number): WebGLTexture {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  private createTarget(width: number, height: number): Target {
    const { gl } = this;
    const texture = this.createTexture(width, height);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    return { texture, framebuffer, width, height };
  }

  private drawTo(target: Target | null): void {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    gl.viewport(
      0,
      0,
      target?.width ?? gl.drawingBufferWidth,
      target?.height ?? gl.drawingBufferHeight,
    );
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  upload(pixels: Uint8Array): void {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.frame);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, TEXT_W, TEXT_H, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  }

  render(options: {
    mode: CRTEffectMode;
    geometry: ScreenGeometry;
    /** Canvas pixels per CSS pixel. */
    scale: number;
    /** Seconds; drives noise and hum. */
    time: number;
    power: number;
    /** Keep the picture perfectly still. */
    still: boolean;
  }): void {
    const { gl } = this;
    const look = LOOKS[options.mode];
    const [previous, current] = this.phosphor;

    this.persistence
      .use()
      .texture("uFrame", 0, this.frame)
      .texture("uPrevious", 1, previous.texture)
      .float("uDecay", options.still ? 0 : look.decay);
    this.drawTo(current);
    this.phosphor = [current, previous];

    const [first, second] = this.glow;
    this.blur.use();
    let source = current.texture;
    // The second round blurs the first one, which hides the gaps between samples.
    for (const spread of [1, 1.8]) {
      this.blur.texture("uSource", 0, source).vec2("uStep", [spread / first.width, 0]);
      this.drawTo(first);
      this.blur.texture("uSource", 0, first.texture).vec2("uStep", [0, spread / first.height]);
      this.drawTo(second);
      source = second.texture;
    }

    this.screen
      .use()
      .texture("uPicture", 0, current.texture)
      .texture("uGlow", 1, second.texture)
      .vec2("uResolution", [gl.drawingBufferWidth, gl.drawingBufferHeight])
      .vec2("uBorder", options.geometry.border)
      .vec2("uCurve", look.curve)
      .float("uLines", look.lines)
      .float("uMask", look.mask)
      .float("uMaskPitch", 3 * options.scale)
      .float("uBloom", look.bloom)
      .float("uConverge", look.converge)
      .float("uNoise", options.still ? 0 : look.noise)
      .float("uPower", options.power)
      .float("uTime", options.time % 1000);
    this.drawTo(null);
  }

  dispose(): void {
    const { gl } = this;
    for (const program of [this.persistence, this.blur, this.screen]) gl.deleteProgram(program.handle);
    for (const target of [...this.phosphor, ...this.glow]) {
      gl.deleteFramebuffer(target.framebuffer);
      gl.deleteTexture(target.texture);
    }
    gl.deleteTexture(this.frame);
    gl.deleteBuffer(this.quad);
  }
}
