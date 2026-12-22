// The programs that light the glass, one for each look. They share the pebble's shape and the way
// light bends at its edges, and differ in what is behind the glass and how it shines through.
export const LOOKS = [
  { id: 'beams', name: 'Sunbeams', about: 'Clear glass, with shafts of light sweeping past behind it.' },
  { id: 'water', name: 'Rippling light', about: 'Light dancing behind the glass, as it does under water.' },
  { id: 'lamps', name: 'Drifting lamps', about: 'Soft sea glass, with lamps wandering about behind it. One follows your finger or mouse.' },
  { id: 'worlds', name: 'Little Saturns', about: 'Each pebble is a banded world, slowly turning.' },
  { id: 'saturn', name: 'One great Saturn', about: 'Every pebble is a window onto the same huge planet rolling past.' },
];

export const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 a; layout(location=1) in vec3 hue; layout(location=2) in vec3 sec; layout(location=3) in vec3 far; layout(location=4) in vec4 seed; layout(location=5) in float id; layout(location=6) in float level;
uniform vec3 view; uniform vec2 size; uniform int only;
out vec2 q, w; flat out vec3 A, S, B; flat out vec4 u; flat out float lit, mean; flat out int row; flat out vec2 mid;
void main() {
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  q = c * (a.z + 5.); w = a.xy + q; A = hue; S = sec; B = far; u = seed; lit = level; mean = a.w; row = int(id); mid = a.xy;
  vec2 p = (w - view.xy) * view.z / size * 2. - 1.;
  gl_Position = only >= 0 && only != row ? vec4(2., 2., 2., 1.) : vec4(p.x, -p.y, 0., 1.);
}`;

const HEAD = (m) => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define M ${m}
in vec2 q, w; flat in vec3 A, S, B; flat in vec4 u; flat in float lit, mean; flat in int row; flat in vec2 mid;
uniform sampler2D edges, noise; uniform float time, px; uniform vec3 view, lamp; uniform vec2 size;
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
float soft(vec2 p) { return n4(p).r * .6 + n4(p * 2.03 + 7.).g * .28 + n4(p * 4.1 + 3.).b * .12; }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec3 show(vec3 c) { /* bright light rolls off softly: it keeps its colour, then warms towards white as film does */
  float m = max(max(c.r, c.g), max(c.b, 1e-4)); vec3 held = c * (1. - exp(-m * 1.25)) / m, film = 1. - exp(-c * 1.25 - m * m * .010);
  return pow(mix(held, film, .62), vec3(1. / 2.2));
}
/* Where the light is as seen through the glass: it lags behind as you scroll, so it reads as further away. */
vec2 behind(vec2 p) { return p - view.xy * .38; }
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
`;

// The shared body of a clear pebble: light(p) says how bright the light behind point p is.
const CLEAR = (o) => `
vec3 body(Glass g) {
  /* The dome bends light most near its rim, and bends blue a little more than red. */
  float bend = pow(1. - g.dome, 1.5) * ${o.bend}; vec2 off = -g.n * bend * mean;
  vec3 L = vec3(light(w + off)); if (bend > .015) { L.r = light(w + off * .90); L.b = light(w + off * 1.12); }
  /* Colour deepens where the glass is thick, and the body gathers a little light at the far side. */
  vec3 tint = g.tint / max(max(g.tint.r, g.tint.g), g.tint.b); float thick = .55 + .75 * g.dome;
  vec3 through = pow(max(tint, vec3(.010)), vec3(thick * ${o.deep}));
  float gather = .5 + .5 * dot(q / mean, vec2(.42, .72)) * (1. - .35 * g.dome);
  vec3 c = through * (L * ${o.gain} * (.62 + .76 * gather) + ${o.base});
  c += mix(through, mix(tint, vec3(1., .93, .82), .55), .5) * pow(max(L - ${o.hot}, 0.), vec3(1.5)) * ${o.core};
  c *= .16 + .84 * smoothstep(0., mean * .34, g.d + .6);
  /* A hair of light caught on the edge, only where light is passing. */
  float rim = exp(-pow((g.d - 1.25) / .75, 2.)); c += rim * mix(tint, vec3(1.), .25) * pow(max(0., dot(g.n, vec2(.5, .86))), 1.6) * L.g * ${o.rim};
  c += rim * tint * pow(max(0., dot(g.n, vec2(-.5, -.86))), 2.) * .10;
  c += through * g.dome * .34 * smoothstep(.5, 1., lit); /* a collected pebble keeps a light of its own */
  return c * mix(.075, 1., lit * lit * .4 + lit * .6);
}
vec3 around(Glass g) { return lit > .5 ? g.tint * exp(g.d / 1.8) * .10 * (lit - .5) * 2. * light(w) : vec3(0.); }
`;

const BODY = {
  // Three broad shafts of light at a slant, each with soft streaks inside it.
  beams: `
float shaft(vec2 p, float a, float speed, float gap, float wide, float seed) {
  p = turn(a) * p; float x = p.x + time * speed + 20. * (n4(vec2(p.y * .012, time * .04 + seed)).r - .5);
  float k = abs(fract(x / gap) - .5) * gap, streak = .45 + 1.1 * smoothstep(.2, .8, n4(vec2(x * .17, p.y * .003 + time * .06 + seed)).g);
  return (.8 * exp(-pow(k / wide, 2.)) + .35 * exp(-k / wide)) * streak;
}
float light(vec2 p) { p = behind(p); return shaft(p, .56, 16., 300., 26., 1.) * 1.35 + shaft(p, .44, -10., 214., 11., 5.) * 1.05 + shaft(p, .68, 25., 460., 44., 9.) * .7 + .05; }
${CLEAR({ bend: '1.5', deep: '1.25', gain: '1.25', base: '.13', hot: '.95', core: '.9', rim: '.9' })}`,
  // A net of bright lines that drifts and folds, like sun on the floor of a pool.
  water: `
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
${CLEAR({ bend: '1.2', deep: '1.2', gain: '1.15', base: '.115', hot: '.75', core: '.9', rim: '.7' })}`,
  // Lamps on slow loops. Frosted glass spreads them out; each pebble gathers them like a lens.
  lamps: `
float light(vec2 p) {
  vec2 s = behind(p); float L = .07; vec2 cell = vec2(120., 132.), c = floor(s / cell);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 k = c + vec2(x, y); vec4 r = texture(noise, (k + .5) * vec2(.137, .271)); float a = time * (.16 + .16 * r.r) + r.g * 40.;
    vec2 at = (k + .5 + .62 * vec2(cos(a), sin(a * .77 + r.b * 9.))) * cell; float d = length(s - at);
    L += (1.9 * exp(-d * d / 330.) + .42 * exp(-d / 30.)) * (.45 + 1.1 * smoothstep(.3, .7, n4(k * 3.7 + time * .10).a));
  }
  float d = length(p - lamp.xy); return L + lamp.z * (2.2 * exp(-d * d / 420.) + .6 * exp(-d / 38.));
}
${CLEAR({ bend: '-1.25', deep: '1.2', gain: '1.2', base: '.125', hot: '.70', core: '1.1', rim: '.5' })}`,
  // Each pebble is a planet with its own tilt, bands and weather.
  worlds: `
float light(vec2 p) { p = behind(p); return .55 + .75 * n4(p * .011 + vec2(time * .05, -time * .03)).r; }
vec3 body(Glass g) {
  float z = sqrt(max(0., 1. - g.rho * g.rho)); vec2 p = turn((u.x - .5) * 1.7) * normalize(q + 1e-4) * min(g.rho, 1.);
  float nod = (u.y - .5) * 1.1; vec3 s = vec3(p.x, p.y * cos(nod) - z * sin(nod), p.y * sin(nod) + z * cos(nod));
  float lat = asin(clamp(s.y, -1., 1.)), lon = atan(s.x, s.z), seed = u.w * 31.;
  /* Neighbouring bands slide past each other. Two copies fade in and out so they never smear. */
  float jet = (n4(vec2(lat * 2.2 + seed, seed)).b - .5) * 1.6 + .3, v = 0., fine = 0.;
  for (int k = 0; k < 2; k++) {
    float ph = fract(time * .040 + float(k) * .5 + u.y), f = 1. - abs(2. * ph - 1.); vec2 m = vec2(lon + jet * (ph - .5) * 8., lat);
    vec2 fold = vec2(n4(vec2(m.x * 1.1 + seed, m.y * 3.)).r, n4(vec2(m.x * 3.1, m.y * 7. + seed)).g) - .5;
    float y = lat + fold.x * .20 + fold.y * .07;
    v += (n4(vec2(y * 2.7 + seed, seed)).r * .66 + n4(vec2(y * 6., seed + 5.)).g * .34) * f; fine += n4(vec2(y * 24., seed + 2. + m.x * .3)).b * f;
  }
  vec3 deep = pow(A, vec3(1.25)) * .38, gold = mix(S, vec3(1., .74, .42), .42);
  vec3 c = mix(deep, A, smoothstep(.22, .52, v)); c = mix(c, S * 1.05, smoothstep(.42, .66, v) * .8); c = mix(c, gold * 1.25, smoothstep(.54, .92, v) * .75);
  c *= .78 + .44 * fine;
  /* A low sun travels round each world, and light glows up from inside. */
  float day = clamp(dot(vec3(p, z), normalize(vec3(cos(time * .32 + u.x * 6.3), sin(time * .19 + u.y * 6.3) * .6 - .2, .75))), 0., 1.);
  c *= (.07 + 2.3 * pow(day, 1.7)) * light(w) * 1.3; c += mix(A, S, .5) * pow(z, 3.) * .16 * light(w);
  c += mix(A, vec3(1., .8, .6), .3) * pow(1. - z, 3.) * smoothstep(0., 2., g.d) * day * 1.1;
  c *= .3 + .7 * smoothstep(0., 2.6, g.d);
  return c * mix(.075, 1., lit * lit * .4 + lit * .6);
}
vec3 around(Glass g) { return lit > .5 ? A * exp(g.d / 2.2) * .13 * (lit - .5) * 2. : vec3(0.); }`,
  // One planet behind everything: broad curved bands with storms, crossed by the fine lines of its rings.
  saturn: `
float light(vec2 p) { return 1.; }
vec3 field(vec2 p) { /* x: broad bands, y: fine ones, z: edges of eddies */
  float y = p.y + .0010 * (p.x - 40.) * (p.x - 40.) + p.x * .18, jet = (n4(vec2(y * .026, 3.)).b - .5) * 2.; vec3 o = vec3(0.);
  for (int k = 0; k < 2; k++) {
    float ph = fract(time * .02 + float(k) * .5), f = 1. - abs(2. * ph - 1.), x = p.x + (jet * 110. + 50.) * (ph - .5) + float(k) * 71.;
    vec2 f1 = vec2(n4(vec2(x * .011, y * .034)).r, n4(vec2(x * .016 + 9., y * .05)).g) - .5; float f2 = n4(vec2(x * .035 + f1.y * 3., y * .10 + f1.x * 3.)).b - .5;
    float yy = y + f1.x * 34. + f2 * 9.;
    o += vec3(n4(vec2(yy * .040, 1.)).r * .60 + n4(vec2(yy * .095, 4.)).g * .40, n4(vec2(yy * .42, 6. + x * .006)).a, pow(1. - min(1., abs(f2 + f1.y * .6) * 5.), 3.)) * f;
  }
  return o;
}
vec3 body(Glass g) {
  vec2 p = behind(w - g.n * pow(1. - g.dome, 1.6) * mean * 1.2); p.y += time * 2.6; vec3 b = field(p); float v = b.x;
  /* Colour runs through its range again and again from pole to pole, so no stretch of it is ever flat. */
  float run = v * 3.1 + b.z * .22, fold = abs(fract(run) * 2. - 1.), k = smoothstep(.0, 1., fold), turnover = smoothstep(.3, .7, n4(vec2(v * 9., 14.)).r);
  vec3 deep = pow(A, vec3(1.3)) * .30, gold = mix(A, S, .7) * 1.3 + vec3(.13, .08, .04);
  vec3 c = mix(deep, A, smoothstep(.05, .50, k)); c = mix(c, mix(S, gold * 1.25, turnover), smoothstep(.45, .95, k) * .9);
  c *= .58 + .84 * b.y; c += mix(S, B, .35) * b.z * .30;
  /* Sunlight comes and goes across the whole planet. */
  float sun = smoothstep(.18, .86, n4(behind(w) * .0095 + vec2(-time * .055, time * .025)).g); c *= .30 + 1.8 * sun * sun;
  /* The rings: hundreds of fine arcs about a far-off centre. */
  vec2 at = behind(w - g.n * (1. - g.dome) * mean * .9) - vec2(-380., 240. + 70. * sin(time * .05)); float r = length(at) - time * 6.;
  float line = .35 + .65 * smoothstep(.25, .75, n4(vec2(r * .55, 2.)).r) * (.4 + .6 * n4(vec2(r * .17, 8.)).g), band = smoothstep(.52, .66, n4(vec2(r * .016, 12.)).b);
  c = mix(c, c * .6 + (gold * 1.1 + vec3(.09, .07, .05)) * line * line * (.12 + 1.9 * sun * sun), band * .75);
  float rim = exp(-pow((g.d - 1.25) / .75, 2.)); c *= .18 + .82 * smoothstep(0., mean * .3, g.d + .6); c += rim * gold * pow(max(0., dot(g.n, vec2(.5, .86))), 1.6) * sun * .7;
  return c * mix(.075, 1.05, lit * lit * .4 + lit * .6);
}
vec3 around(Glass g) { return lit > .5 ? A * exp(g.d / 2.2) * .12 * (lit - .5) * 2. : vec3(0.); }`,
};

const TAIL = `
void main() {
  Glass g = shape();
  if (g.cover <= 0.) { vec3 h = around(g); if (dot(h, h) < 1e-7) discard; color = vec4(h, 0.); return; }
  float on = lit; vec3 c = body(g);
  if (on > .4 && on < .5) c *= 1. + .22 * sin(time * 1.4 + u.x * 40.); /* ready to read: a slow pulse */
  color = vec4(show(c) * g.cover, g.cover);
}`;

export const frag = (look, m) => HEAD(m) + BODY[look] + TAIL;
