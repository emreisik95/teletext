export const VERTEX = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

/** Phosphor afterglow: a dot never fades faster than uDecay per pass. */
export const PERSISTENCE = `
precision mediump float;
uniform sampler2D uFrame;
uniform sampler2D uPrevious;
uniform float uDecay;
varying vec2 vUv;
void main() {
  // The frame is uploaded top row first, textures start at the bottom.
  vec3 now = texture2D(uFrame, vec2(vUv.x, 1.0 - vUv.y)).rgb;
  vec3 before = max(texture2D(uPrevious, vUv).rgb * uDecay - 0.012, 0.0);
  gl_FragColor = vec4(max(now, before), 1.0);
}`;

export const BLUR = `
precision mediump float;
uniform sampler2D uSource;
uniform vec2 uStep;
varying vec2 vUv;

/** Nothing glows outside the text area. */
vec3 at(vec2 uv) {
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return texture2D(uSource, uv).rgb * inside.x * inside.y;
}

void main() {
  vec3 sum = at(vUv) * 0.1964;
  sum += (at(vUv + uStep * 1.41) + at(vUv - uStep * 1.41)) * 0.2969;
  sum += (at(vUv + uStep * 3.29) + at(vUv - uStep * 3.29)) * 0.0945;
  sum += (at(vUv + uStep * 5.18) + at(vUv - uStep * 5.18)) * 0.0104;
  gl_FragColor = vec4(sum, 1.0);
}`;

export const SCREEN = `
precision highp float;
uniform sampler2D uPicture;
uniform sampler2D uGlow;
uniform vec2 uResolution;
uniform vec2 uBorder;      // tube size relative to the text area
uniform vec2 uCurve;
uniform float uLines;      // scan line depth
uniform float uMask;       // aperture grille depth
uniform float uMaskPitch;  // width of one RGB triad in canvas pixels
uniform float uBloom;
uniform float uConverge;   // colour misregistration
uniform float uNoise;
uniform float uPower;      // 0 = off, 1 = warmed up
uniform float uTime;
varying vec2 vUv;

const vec2 TEXT_SIZE = vec2(480.0, 500.0);
const float FIELD_LINES = 250.0;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 bend(vec2 uv) {
  vec2 c = uv * 2.0 - 1.0;
  c *= 1.0 + uCurve * c.yx * c.yx;
  return c * 0.5 + 0.5;
}

vec3 picture(vec2 uv) {
  vec2 inside = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return texture2D(uPicture, uv).rgb * inside.x * inside.y;
}

/** The electron spot is a little wider than one teletext pixel. */
vec3 beam(vec2 uv) {
  float dx = 0.55 / TEXT_SIZE.x;
  return picture(uv) * 0.56 + (picture(uv - vec2(dx, 0.0)) + picture(uv + vec2(dx, 0.0))) * 0.22;
}

void main() {
  vec2 tube = bend(vUv);

  // Warming up: the picture opens from a bright horizontal line.
  float open = clamp(uPower * 1.35 - 0.2, 0.004, 1.0);
  vec2 raster = vec2(tube.x, (tube.y - 0.5) / open + 0.5);
  vec2 uv = (raster - 0.5) * uBorder + 0.5;

  // The three guns drift apart towards the edges.
  float drift = uConverge * (0.35 + 1.3 * abs(tube.x - 0.5)) / TEXT_SIZE.x;
  vec3 color = vec3(
    beam(uv + vec2(drift, 0.0)).r,
    beam(uv).g,
    beam(uv - vec2(drift, 0.0)).b
  );
  color = pow(color, vec3(2.2));

  // Bright beams are fatter and fill more of the gap between scan lines.
  float level = max(color.r, max(color.g, color.b));
  float gap = 0.5 + 0.5 * cos(6.28318 * uv.y * FIELD_LINES);
  color *= 1.0 - uLines * (1.0 - 0.35 * level) * gap;

  vec3 phase = vec3(0.0, 0.3333, 0.6667);
  vec3 grille = 0.5 + 0.5 * cos(6.28318 * (gl_FragCoord.x / uMaskPitch - phase));
  color *= 1.0 - uMask * (1.0 - grille);
  color *= 1.0 + 0.55 * uLines + 0.5 * uMask;

  vec3 glow = texture2D(uGlow, clamp(uv, 0.0, 1.0)).rgb;
  float outside = length(max(abs(uv - 0.5) - 0.5, 0.0));
  color += pow(glow, vec3(1.7)) * uBloom * exp(-outside * 95.0);

  color += vec3(0.9, 0.95, 1.0) * (1.0 - smoothstep(0.0, 0.006, abs(tube.y - 0.5)))
    * smoothstep(0.02, 0.15, uPower) * (1.0 - smoothstep(0.15, 0.4, uPower));
  color *= smoothstep(0.0, 0.25, uPower) * (1.0 + 0.6 * (1.0 - uPower));

  // Mains hum: a barely visible band that wanders through the picture.
  color *= 1.0 - uNoise * 0.5 * (0.5 + 0.5 * sin(6.28318 * (tube.y * 0.8 + uTime * 0.17)));
  color += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * uNoise * 0.22 * (0.15 + level);

  // Glass: unlit phosphor is dark grey, and the corners fall off.
  vec2 c = tube * 2.0 - 1.0;
  float curved = step(0.0001, uCurve.x);
  color += vec3(0.0016, 0.0018, 0.0021) * curved;
  color += vec3(0.0030, 0.0034, 0.0042) * curved * smoothstep(1.5, 0.2, distance(c, vec2(-0.75, 0.95)));
  color *= 1.0 - 0.24 * curved * pow(max(abs(c.x), abs(c.y)), 6.0) - 0.10 * curved * dot(c, c) * 0.5;

  // Rounded edge of the tube.
  vec2 corner = abs(c) - (1.0 - vec2(0.06, 0.08) * curved);
  float edge = length(max(corner / vec2(0.75, 1.0), 0.0)) - 0.08 * curved;
  float soft = 3.0 / uResolution.y;
  color *= curved > 0.5 ? 1.0 - smoothstep(-soft, soft, edge) : 1.0;

  gl_FragColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;
