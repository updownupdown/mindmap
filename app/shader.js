// The program that lights the glass. It knows each pebble's outline, works out how the dome of glass
// bends what is behind it, and looks up the light there.
export const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec3 hue; layout(location=2) in vec3 sec; layout(location=3) in vec3 far; layout(location=4) in vec4 seed; layout(location=5) in float id; layout(location=6) in float level;
uniform vec3 view; uniform vec2 size; uniform int only, halo;
out vec2 q, w; flat out vec3 A, S, B; flat out vec4 u; flat out float lit, mean; flat out int row;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  q = c * (halo > 0 ? a.z + a.w * 1.5 : a.z + 1.); w = a.xy + q; A = hue; S = sec; B = far; u = seed; lit = level; mean = a.w; row = int(id);
  vec2 p = (w - view.xy) * view.z / size * 2. - 1.;
  gl_Position = (only >= 0 && only != row) || (halo > 0 && level < .3) ? vec4(2., 2., 2., 1.) : vec4(p.x, -p.y, 0., 1.);
}`;

const LIGHT = `vec4 n4(vec2 p) { return texture(noise, p / 32.); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
/* Where the light is as seen through the glass: it lags behind as you scroll, so it reads as further away. */
vec2 behind(vec2 p) { return p - from * .15; }
/* The light behind the glass: a net of bright lines that drifts and folds, like sun on the floor of a pool. */
float cells(vec2 p, float t) { /* how far to the nearest of a crowd of drifting points */
  vec2 c = floor(p), f = p - c; float d = 9.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 k = vec2(x, y); vec4 r = texelFetch(noise, ivec2(mod((c + k) * 8. + 3., 256.)), 0); vec2 o = k + .5 + .46 * sin(t + TAU * 2. * r.xy) - f;
    float e = dot(o, o); d = -log(exp(-9. * d) + exp(-9. * e)) / 9.;
  }
  return sqrt(max(d, 0.));
}
float light(vec2 p) {
  p = behind(p); p += 9. * (vec2(n4(p * .03 + time * .10).r, n4(p * .03 - time * .08 + 5.).g) - .5); float slow = smoothstep(.2, .8, n4(p * .012 + time * .05).r);
  float a = cells(p / 23., time * .75), b = cells(turn(.8) * p / 33. + 4., -time * .6 + 2.);
  return .09 + (2.1 * pow(a, 5.) + 1.5 * pow(b, 4.) + 2.6 * pow(a * b, 3.)) * (.35 + 1.15 * slow) + .20 * slow;
}
`;

/** The program for one pixel of glass. m: how many numbers describe a pebble's edge. */
export const FRAG = (m) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define M ${m}
in vec2 q, w; flat in vec3 A, S, B; flat in vec4 u; flat in float lit, mean; flat in int row;
uniform sampler2D edges, noise; uniform float time, px; uniform vec2 from; uniform float dim; uniform int halo;
out vec4 color;
const float TAU = 6.2831853;
float edge(int k) { return texelFetch(edges, ivec2((k % M + M) % M, row), 0).r; }
/* How far the edge is in this direction, and how fast that changes. */
vec2 reach(float t) {
  float f = fract(t / TAU) * float(M); int i = int(f); f -= float(i);
  float a = edge(i - 1), b = edge(i), c = edge(i + 1), d = edge(i + 2);
  float k1 = .5 * (c - a), k2 = a - 2.5 * b + 2. * c - .5 * d, k3 = .5 * (d - a) + 1.5 * (b - c);
  return vec2(((k3 * f + k2) * f + k1) * f + b, ((3. * k3 * f + 2. * k2) * f + k1) * float(M) / TAU);
}
vec3 show(vec3 c) { /* bright light rolls off softly: it keeps its colour, then warms towards white as film does */
  float m = max(max(c.r, c.g), max(c.b, 1e-4)); vec3 held = c * (1. - exp(-m * 1.25)) / m, film = 1. - exp(-c * 1.25 - m * m * .010);
  return pow(mix(held, film, .62), vec3(1. / 2.2));
}
${LIGHT}
struct Glass { float rho, d, cover, dome; vec2 n; vec3 tint; };
Glass shape() {
  Glass g; float r = length(q), t = atan(q.y, q.x); vec2 R = reach(t), e = r > .001 ? q / r : vec2(1., 0.);
  g.rho = r / R.x; g.n = normalize(e - vec2(-e.y, e.x) * R.y / R.x + 1e-5); /* points outwards */
  g.d = (R.x - r) / sqrt(1. + R.y * R.y / (R.x * R.x)); g.cover = clamp(g.d / px + .5, 0., 1.);
  float k = clamp(g.d / (mean * .62), 0., 1.); g.dome = sqrt(1. - (1. - k) * (1. - k));
  vec2 dir = vec2(cos(u.x * TAU), sin(u.x * TAU)); float m = smoothstep(-.75, .85, dot(q, dir) / mean + (u.y - .5) * .5);
  g.tint = mix(A, u.z < .3 ? mix(S, B, .75) : S, m * .75);
  return g;
}
vec3 body(Glass g) {
  float got = smoothstep(.3, 1., lit); /* a pebble not collected yet is darker, and holds only a trace of the light */
  /* The dome bends light most near its rim, and bends blue a little more than red. */
  float bend = pow(1. - g.dome, 1.5) * 1.2; vec2 off = -g.n * bend * mean;
  vec3 L = vec3(light(w + off)); if (bend > .015 && got > .0) { L.r = light(w + off * .90); L.b = light(w + off * 1.12); }
  L = mix(vec3(.17) + L * .20, L, got);
  /* Colour deepens where the glass is thick, and the body gathers a little light at the far side. */
  vec3 tint = g.tint / max(max(g.tint.r, g.tint.g), g.tint.b); float thick = .55 + .75 * g.dome;
  vec3 through = pow(max(tint, vec3(.010)), vec3(thick * 1.2));
  float gather = .5 + .5 * dot(q / mean, vec2(.42, .72)) * (1. - .35 * g.dome);
  vec3 c = through * (L * 1.15 * (.62 + .76 * gather) + .115);
  c += mix(through, mix(tint, vec3(1., .93, .82), .55), .5) * pow(max(L - .75, 0.), vec3(1.5)) * .9;
  c *= .16 + .84 * smoothstep(0., mean * .34, g.d + .6);
  /* A hair of light caught on the edge, only where light is passing. */
  float rim = exp(-pow((g.d - 1.25) / .75, 2.)); c += rim * mix(tint, vec3(1.), .25) * pow(max(0., dot(g.n, vec2(.5, .86))), 1.6) * L.g * .7;
  c += rim * tint * pow(max(0., dot(g.n, vec2(-.5, -.86))), 2.) * .10;
  c += through * g.dome * .34 * got; /* a collected pebble keeps a light of its own */
  return c * mix(dim * (lit > .1 ? 1.35 : 1.), 1., got);
}
/* A collected pebble lights the ground around it: a bright hem, then a wide soft pool that moves with the light. */
vec3 around(Glass g) {
  float away = max(-g.d, 0.) / mean, far = 1. - smoothstep(.55, 1.4, away);
  vec3 tint = pow(g.tint / max(max(g.tint.r, g.tint.g), g.tint.b), vec3(1. / 2.2));
  return tint * far * smoothstep(.3, 1., lit) * (.17 * exp(-away * 9.) + .11 * exp(-away * 2.6)) * (.6 + .8 * n4(behind(w) * .05 + time * .04).b);
}

void main() {
  Glass g = shape();
  if (halo > 0) { color = vec4(around(g), 0.); return; }
  if (g.cover <= 0.) discard;
  color = vec4(show(body(g)) * g.cover, g.cover);
}`;

/* The dark behind the pebbles is never quite black: a breath of each category's colour drifts through it. */
export const GROUND_VERT = `#version 300 es
precision highp float;
uniform vec3 view; uniform vec2 size; out vec2 w;
void main() { vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); w = view.xy + c * size / view.z; gl_Position = vec4(c.x * 2. - 1., 1. - c.y * 2., 0., 1.); }`;
export const GROUND_FRAG = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 w; uniform sampler2D noise, hues; uniform float time, tall; uniform vec2 from; out vec4 color;
void main() {
  vec2 p = (w - from * .15) / 32.; vec3 hue = texture(hues, vec2(.5, w.y / tall)).rgb;
  mat2 turn = mat2(.80, .60, -.60, .80);
  float a = texture(noise, p * .017 + vec2(time * .0016, -time * .0010)).r, b = texture(noise, turn * p * .029 + vec2(-time * .0013, time * .0008) + .4).g, c = texture(noise, turn * turn * p * .047 + .7).b;
  float mist = smoothstep(.28, .82, a * .45 + b * .33 + c * .22);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; /* keeps the fade free of steps */
  color = vec4(vec3(.0235, .0275, .0314) + hue * mist * .085 + grain / 255., 1.);
}`;

/** The light behind a page of reading: the same rippling net, far out of focus. */
export const AURA_FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec2 w; uniform sampler2D noise; uniform float time, warm; uniform vec2 from, size; uniform vec3 one, two; out vec4 color;
const float TAU = 6.2831853;
${LIGHT}
void main() {
  vec2 p = w / 4.6; float down = gl_FragCoord.y / size.y; /* 1 at the top of the page */
  float net = min(light(p), 1.6), pool = .5 * n4(p * .05 + vec2(time * .03, -time * .02)).b + .5 * n4(turn(.9) * p * .083 - time * .02).r;
  vec3 hue = mix(one, two, smoothstep(.35, .75, .5 * n4(p * .04 - time * .02 + 9.).a + .5 * n4(turn(.7) * p * .07 + 3.).g) * .8);
  float a = (.022 + .062 * net) * (.35 + .9 * pool) * mix(.42, 1., smoothstep(.1, 1., down)) * (1. + .55 * warm);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
  color = vec4(vec3(.0235, .0275, .0314) + hue * a + grain / 255., 1.);
}`;
