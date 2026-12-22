// The program that lights the glass. It knows each pebble's outline, works out how the dome of glass
// bends what is behind it, and looks up the light there.
export const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec3 hue; layout(location=2) in vec3 sec; layout(location=3) in vec3 far; layout(location=4) in vec4 seed; layout(location=5) in float id; layout(location=6) in float level;
uniform vec3 view; uniform vec2 size; uniform int only;
out vec2 q, w; flat out vec3 A, S, B; flat out vec4 u; flat out float lit, mean; flat out int row;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  q = c * (a.z + 5.); w = a.xy + q; A = hue; S = sec; B = far; u = seed; lit = level; mean = a.w; row = int(id);
  vec2 p = (w - view.xy) * view.z / size * 2. - 1.;
  gl_Position = only >= 0 && only != row ? vec4(2., 2., 2., 1.) : vec4(p.x, -p.y, 0., 1.);
}`;

/** The program for one pixel of glass. m: how many numbers describe a pebble's edge. */
export const FRAG = (m) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define M ${m}
in vec2 q, w; flat in vec3 A, S, B; flat in vec4 u; flat in float lit, mean; flat in int row;
uniform sampler2D edges, noise; uniform float time, px; uniform vec2 from; uniform float dim;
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
vec4 n4(vec2 p) { return texture(noise, p / 32.); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec3 show(vec3 c) { /* bright light rolls off softly: it keeps its colour, then warms towards white as film does */
  float m = max(max(c.r, c.g), max(c.b, 1e-4)); vec3 held = c * (1. - exp(-m * 1.25)) / m, film = 1. - exp(-c * 1.25 - m * m * .010);
  return pow(mix(held, film, .62), vec3(1. / 2.2));
}
/* Where the light is as seen through the glass: it lags behind as you scroll, so it reads as further away. */
vec2 behind(vec2 p) { return p - from * .28; }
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
vec3 body(Glass g) {
  /* The dome bends light most near its rim, and bends blue a little more than red. */
  float bend = pow(1. - g.dome, 1.5) * 1.2; vec2 off = -g.n * bend * mean;
  vec3 L = vec3(light(w + off)); if (bend > .015) { L.r = light(w + off * .90); L.b = light(w + off * 1.12); }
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
  c += through * g.dome * .34 * smoothstep(.5, 1., lit); /* a collected pebble keeps a light of its own */
  return c * mix(dim, 1., lit * lit * .4 + lit * .6);
}
vec3 around(Glass g) { return lit > .5 ? g.tint * exp(g.d / 1.8) * .10 * (lit - .5) * 2. * light(w) : vec3(0.); }

void main() {
  Glass g = shape();
  if (g.cover <= 0.) { vec3 h = around(g); if (dot(h, h) < 1e-7) discard; color = vec4(h, 0.); return; }
  float on = lit; vec3 c = body(g);
  if (on > .4 && on < .5) c *= 1. + .22 * sin(time * 1.4 + u.x * 40.); /* ready to read: a slow pulse */
  color = vec4(show(c) * g.cover, g.cover);
}`;
