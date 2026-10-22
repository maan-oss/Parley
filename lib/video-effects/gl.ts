// Small pieces of WebGL2 the effects renderer is built from: a shader program with its uniforms looked up by name,
// a texture you can draw into (a render target), and the one triangle that covers the whole picture.

export type GL = WebGL2RenderingContext;

// A compiled vertex + fragment shader pair. Uniform locations are looked up once and kept.
export class Program {
  readonly handle: WebGLProgram;
  private readonly locations = new Map<string, WebGLUniformLocation | null>();

  constructor(
    private readonly gl: GL,
    vertexSource: string,
    fragmentSource: string,
    readonly name: string,
  ) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSource, name);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource, name);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    // The triangle's corners always come in at attribute 0.
    gl.bindAttribLocation(program, 0, "a_pos");
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
      const log = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error(`video effects: program "${name}" failed to link: ${log ?? ""}`);
    }
    this.handle = program;
  }

  use(): void {
    this.gl.useProgram(this.handle);
  }

  private at(name: string): WebGLUniformLocation | null {
    let loc = this.locations.get(name);
    if (loc === undefined) {
      loc = this.gl.getUniformLocation(this.handle, name);
      this.locations.set(name, loc);
    }
    return loc;
  }

  float(name: string, x: number): void {
    this.gl.uniform1f(this.at(name), x);
  }

  vec2(name: string, x: number, y: number): void {
    this.gl.uniform2f(this.at(name), x, y);
  }

  vec3(name: string, x: number, y: number, z: number): void {
    this.gl.uniform3f(this.at(name), x, y, z);
  }

  vec4(name: string, x: number, y: number, z: number, w: number): void {
    this.gl.uniform4f(this.at(name), x, y, z, w);
  }

  ivec2(name: string, x: number, y: number): void {
    this.gl.uniform2i(this.at(name), x, y);
  }

  // Binds a texture to a unit and points the sampler uniform at it.
  texture(name: string, unit: number, texture: WebGLTexture): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(this.at(name), unit);
  }

  dispose(): void {
    this.gl.deleteProgram(this.handle);
  }
}

function compileShader(gl: GL, type: number, source: string, name: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("video effects: could not create a shader (is the GPU context lost?)");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`video effects: shader "${name}" failed to compile: ${log ?? ""}`);
  }
  return shader;
}

// An RGBA texture that passes draw into: 8-bit, or half float (for values outside 0 to 1, such as the edge filter's
// coefficients; needs EXT_color_buffer_float). Sampled with linear filtering and clamped edges.
export interface Target {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
  mipmaps: boolean;
  float: boolean;
}

export function createTarget(gl: GL, width: number, height: number, mipmaps = false, float = false): Target {
  const texture = gl.createTexture();
  const framebuffer = gl.createFramebuffer();
  const target: Target = { texture, framebuffer, width: 0, height: 0, mipmaps, float };
  sizeTarget(gl, target, width, height);
  return target;
}

// Gives the target a new size (its contents are lost). Does nothing when the size is unchanged.
export function sizeTarget(gl: GL, target: Target, width: number, height: number): void {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (target.width === w && target.height === h) return;
  target.width = w;
  target.height = h;
  gl.bindTexture(gl.TEXTURE_2D, target.texture);
  if (target.float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, target.mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (target.mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target.texture, 0);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

export function deleteTarget(gl: GL, target: Target): void {
  gl.deleteTexture(target.texture);
  gl.deleteFramebuffer(target.framebuffer);
}

// A plain texture for pictures that come from outside (camera frames, background photos).
export function createImageTexture(gl: GL, mipmaps: boolean): WebGLTexture {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindTexture(gl.TEXTURE_2D, null);
  return texture;
}

// Copies a picture into a texture the way it is stored: its top row ends up at texture row 0. The unpack settings are
// set every time because the segmenter shares this context and may leave its own.
export function uploadImage(gl: GL, texture: WebGLTexture, source: TexImageSource, mipmaps: boolean): void {
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
  gl.bindTexture(gl.TEXTURE_2D, null);
}

// One triangle larger than the screen: every pass draws it once to touch every pixel of its target.
export function createCoverTriangle(gl: GL): { vao: WebGLVertexArrayObject; buffer: WebGLBuffer } {
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return { vao, buffer };
}
