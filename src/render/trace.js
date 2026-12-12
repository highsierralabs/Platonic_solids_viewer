// trace: the renderer's own GLSL for the main program (the "host" piece of
// architecture.md §3 "GLSL assembly"). Owner: T01 (plans/T01-renderer.md).
//
// The mirror room is traced from the face planes alone (architecture.md §3, idea 1):
//   - outside, the primary ray meets the setting (scn_hit) or the solid (psv_enter),
//     nearest wins; a glossy surface adds a second, shorter trace of its reflected ray, so
//     the floor shows the lamp;
//   - at the glass from outside: a frame band along every edge (dark, opaque), else a weak
//     Fresnel reflection of scn_env and the room behind the glass;
//   - in the room: the wall ahead (psv_exit); its two nearest real edges (adjacency
//     masks, so a plane that is not a neighbour never makes a phantom edge); the light of
//     those edges' LEDs along the segment just travelled; the frame band ends the ray;
//     the glass lets a little scn_env through, reflects, and loses light by uRndRefl.
// LEDs are lights in the room, not paint on the wall: a strip is a glowing capsule on the
// edge and a dot a glowing ball centred on the edge, both found by the closest approach of
// the ray's line, so a dot reads as round from every side and a strip keeps its width at a
// grazing angle. A light is counted on the segment whose line passes it ahead of the
// segment's start; past the wall it is its own mirror image (a point on a mirror is its own
// image), so it is counted once.
// Against shimmer: every width is at least the pixel's footprint at that path length
// (uPixel times the path), with the brightness scaled down by the same ratio (energy kept);
// dots merge into an even line once they are closer together than about a pixel; and once
// an edge spans only a few pixels the lattice is replaced by its average (the lamp's
// average colour times the light per unit of wall), with the rest of the bounces summed as
// a geometric series. Far reflections become even light.
//
// Uniforms (set by src/render/index.js): uRndStyle (0 strip, 1 dots), uRndLeds (LEDs an
// edge), uRndRefl (mirror reflectance), uRndBounces, uRndBright, uRndAdj[20] (each face's
// neighbours as a bit mask, held in a float), uRndDensity (edge length per unit of face
// area), uRndFrameShare (the share of a face the frame band covers), uRndEnc (1: the target
// is 8-bit, so the output is encoded c / (1 + c)), uRndDebug (bits: 1 widths stop growing
// past the lamp's distance, 2 no far average, 4 the far average everywhere; for checks).
// No backtick anywhere in the text.

export const TRACE_GLSL = `
uniform int uRndStyle;
uniform float uRndLeds;
uniform float uRndRefl;
uniform int uRndBounces;
uniform float uRndBright;
uniform float uRndAdj[PSV_MAX_PLANES];
uniform float uRndDensity;
uniform float uRndFrameShare;
uniform float uRndEnc;
uniform int uRndDebug;
out vec4 rnd_out;

const float RND_FRAME = 0.034;
const float RND_STRIP = 0.014;
const float RND_DOT = 0.0125;
const float RND_AA = 0.75;
const vec3 RND_FRAME_COL = vec3(0.0035, 0.0035, 0.005);
const vec3 RND_TINT = vec3(0.975, 0.985, 1.0);
// light per unit of edge length of a strip and of a row of dots (core and glow, integrated
// across the line); the far average is this times uRndDensity
const float RND_STRIP_CORE = 1.9;
const float RND_STRIP_HALO = 0.05;
const float RND_STRIP_HW = 0.035;
const float RND_DOT_CORE = 3.6;
const float RND_DOT_GLOW = 0.16;
const float RND_DOT_GW = 0.022;

float rnd_aaLen(float len) {
  return (uRndDebug & 1) != 0 ? min(len, 3.4) : len;
}

// a footprint-aware profile: 1 at the centre for a feature of half width r, its width at
// least the footprint aa, its height scaled so that its integral across stays the same
float rnd_line(float D, float r, float aa) {
  float re = max(r, aa);
  return (1.0 - smoothstep(re - aa, re + aa, D)) * (r / re);
}

// light from the edge of faces a and b along the segment o + d t (t > 0); dist0 is the
// path length before o
vec3 rnd_edgeLight(vec3 o, vec3 d, float dist0, int a, int b) {
  if (a == b) return vec3(0.0);
  int lo = min(a, b);
  int hi = max(a, b);
  vec3 nl = uPlaneN[lo];
  vec3 nh = uPlaneN[hi];
  vec3 e = normalize(cross(nl, nh));
  vec3 m = (nl + nh) * uInradius / (1.0 + dot(nl, nh));
  float edge = float(lo * 20 + hi);
  float L = uEdgeLen;
  vec3 w = o - m;
  float bb = dot(d, e);
  float wd = dot(w, d);
  float we = dot(w, e);
  float den = max(1.0 - bb * bb, 1e-4);
  float t = (bb * we - wd) / den;
  float s = clamp(we + bb * t, -0.5 * L, 0.5 * L);
  vec3 c = m + e * s;
  t = dot(c - o, d);
  if (t <= 0.0) return vec3(0.0);
  float D = length(o + d * t - c);
  float aa = max(uPixel * rnd_aaLen(dist0 + t) * RND_AA, 1e-6);
  float u = s / L + 0.5;
  if (uRndStyle == 0) {
    float hw = max(RND_STRIP_HW, aa);
    float halo = RND_STRIP_HALO * (RND_STRIP_HW / hw) / (1.0 + (D / hw) * (D / hw));
    float k = RND_STRIP_CORE * rnd_line(D, RND_STRIP, aa) + halo;
    if (k < 1e-5) return vec3(0.0);
    return led_color(c, edge, u) * k * uRndBright;
  }
  float n = max(uRndLeds, 1.0);
  float sp = L / n;
  float gd = smoothstep(0.3, 0.8, aa / sp);
  vec3 acc = vec3(0.0);
  if (gd < 1.0) {
    float x = (s + 0.5 * L) / sp - 0.5;
    float k0 = clamp(floor(x + 0.5), 0.0, n - 1.0);
    float k1 = clamp(k0 + (x > k0 ? 1.0 : -1.0), 0.0, n - 1.0);
    for (int i = 0; i < 2; i++) {
      if (i == 1 && k1 == k0) break;
      float kk = i == 0 ? k0 : k1;
      float uu = (kk + 0.5) / n;
      vec3 cc = m + e * (uu - 0.5) * L;
      float tc = dot(cc - o, d);
      if (tc <= 0.0) continue;
      float Dc = length(o + d * tc - cc);
      float a2 = max(uPixel * rnd_aaLen(dist0 + tc) * RND_AA, 1e-6);
      float re = max(RND_DOT, a2);
      float core = (1.0 - smoothstep(re - a2, re + a2, Dc)) * (RND_DOT * RND_DOT) / (re * re);
      float gw = max(RND_DOT_GW, a2);
      float q = 1.0 + (Dc / gw) * (Dc / gw);
      float glow = RND_DOT_GLOW * (RND_DOT_GW * RND_DOT_GW) / (gw * gw) / (q * q);
      float kd = RND_DOT_CORE * core + glow;
      if (kd > 1e-5) acc += led_color(cc, edge, uu) * kd;
    }
  }
  if (gd > 0.0) {
    // the row as an even line of the same light per unit length
    float e1 = (RND_DOT_CORE * RND_DOT * RND_DOT + RND_DOT_GLOW * RND_DOT_GW * RND_DOT_GW) * PSV_PI / sp;
    float k = e1 / (2.0 * RND_DOT) * rnd_line(D, RND_DOT, aa);
    if (k > 1e-5) acc = mix(acc, led_color(c, edge, u) * k, gd);
    else acc *= 1.0 - gd;
  }
  return acc * uRndBright;
}

// the wall point q on face f: its two nearest real edges (the neighbour faces) and the
// distances to them, in the face's plane
void rnd_near2(vec3 q, int f, out int j1, out float d1, out int j2, out float d2) {
  vec3 nf = uPlaneN[f];
  int mask = int(uRndAdj[f] + 0.5);
  d1 = 1e9;
  d2 = 1e9;
  j1 = f;
  j2 = f;
  for (int j = 0; j < PSV_MAX_PLANES; j++) {
    if (j >= uPlaneCount) break;
    if (((mask >> j) & 1) == 0) continue;
    float c = dot(nf, uPlaneN[j]);
    float dj = (uInradius - dot(q, uPlaneN[j])) / sqrt(max(1.0 - c * c, 1e-6));
    if (dj < d1) { d2 = d1; j2 = j1; d1 = dj; j1 = j; }
    else if (dj < d2) { d2 = dj; j2 = j; }
  }
}

float rnd_avgLight() {
  float e = uRndStyle == 0
    ? RND_STRIP_CORE * 2.0 * RND_STRIP + RND_STRIP_HALO * RND_STRIP_HW * PSV_PI
    : (RND_DOT_CORE * RND_DOT * RND_DOT + RND_DOT_GLOW * RND_DOT_GW * RND_DOT_GW) * PSV_PI * max(uRndLeds, 1.0) / uEdgeLen;
  return e * uRndDensity;
}

// the room seen along d from p (inside the solid); dist: the path length before p
vec3 rnd_room(vec3 p, vec3 d, float dist, int bounces) {
  vec3 col = vec3(0.0);
  vec3 thr = vec3(1.0);
  float R = uRndRefl;
  vec3 avg = uLamp * rnd_avgLight();
  for (int b = 0; b < 64; b++) {
    if (b >= bounces) break;
    int f;
    float t = psv_exit(p, d, f);
    if (t > 1e8) break;
    vec3 q = p + d * t;
    float len = dist + t;
    float la = rnd_aaLen(len);
    float aa = uPixel * la * RND_AA;
    float ppe = uEdgeLen / max(uPixel * la, 1e-7);
    float g = 1.0 - smoothstep(4.0, 14.0, ppe);
    if ((uRndDebug & 2) != 0) g = 0.0;
    if ((uRndDebug & 4) != 0) g = 1.0;
    int j1;
    int j2;
    float d1;
    float d2;
    rnd_near2(q, f, j1, d1, j2, d2);
    vec3 lit = vec3(0.0);
    if (g < 0.999) {
      lit = rnd_edgeLight(p, d, dist, f, j1);
      if (d2 < 0.1 + 6.0 * aa) lit += rnd_edgeLight(p, d, dist, f, j2);
    }
    col += thr * mix(lit, avg, g);
    float fm = 1.0 - smoothstep(RND_FRAME - aa, RND_FRAME + aa, d1);
    fm = mix(fm, uRndFrameShare, g);
    col += thr * fm * RND_FRAME_COL;
    thr *= 1.0 - fm;
    vec3 env = (1.0 - R) * 0.35 * scn_env(d);
    col += thr * env;
    thr *= R * RND_TINT;
    if (g >= 0.999) {
      // the rest of the bounces, all at the average: a geometric series
      float n = float(bounces - b - 1);
      vec3 k = (1.0 - uRndFrameShare) * R * RND_TINT;
      vec3 sum = (1.0 - pow(k, vec3(n))) / max(1.0 - k, vec3(1e-3));
      col += thr * sum * (avg + (1.0 - uRndFrameShare) * env);
      break;
    }
    d = reflect(d, uPlaneN[f]);
    p = q;
    dist = len;
    if (max(thr.x, max(thr.y, thr.z)) < 0.002) break;
  }
  return col;
}

// the glass seen from outside at ro + rd t on face f
vec3 rnd_glass(vec3 ro, vec3 rd, float t, int f, float dist0, int bounces) {
  vec3 p = ro + rd * t;
  int j1;
  int j2;
  float d1;
  float d2;
  rnd_near2(p, f, j1, d1, j2, d2);
  float len = dist0 + t;
  float aa = uPixel * rnd_aaLen(len) * RND_AA;
  float fm = 1.0 - smoothstep(RND_FRAME - aa, RND_FRAME + aa, d1);
  vec3 n = uPlaneN[f];
  float ci = clamp(dot(-rd, n), 0.0, 1.0);
  float fr = 0.04 + 0.5 * pow(1.0 - ci, 5.0);
  vec3 r = reflect(rd, n);
  vec3 envR = scn_env(r);
  vec3 frame = RND_FRAME_COL + 0.12 * envR;
  if (fm > 0.999) return frame;
  vec3 glass = fr * envR * 1.2 + (1.0 - fr) * 0.85 * rnd_room(p, rd, len, bounces);
  return mix(glass, frame, fm);
}

void main() {
  vec3 ro = uCamPos;
  vec3 rd = psv_ray(gl_FragCoord.xy);
  vec3 col;
  if (psv_inside(ro)) {
    col = rnd_room(ro, rd, 0.0, uRndBounces);
  } else {
    float tl;
    int f;
    bool lamp = psv_enter(ro, rd, tl, f);
    ScnHit h;
    h.t = 1e9;
    h.n = vec3(0.0, 1.0, 0.0);
    h.color = vec3(0.0);
    h.gloss = 0.0;
    bool sh = scn_hit(ro, rd, h);
    if (sh && (!lamp || h.t < tl)) {
      vec3 p = ro + rd * h.t + h.n * 1e-3;
      vec3 r = reflect(rd, h.n);
      vec3 seen = vec3(0.0);
      float t2;
      int f2;
      if (h.gloss > 0.001) {
        if (psv_enter(p, r, t2, f2)) seen = rnd_glass(p, r, t2, f2, h.t, min(uRndBounces, 10));
        else seen = scn_env(r);
      }
      col = h.color + h.gloss * seen;
    } else if (lamp) {
      col = rnd_glass(ro, rd, tl, f, 0.0, uRndBounces);
    } else {
      col = scn_background(ro, rd);
    }
  }
  col = max(col, vec3(0.0));
  if (any(isnan(col)) || any(isinf(col))) col = vec3(0.0);
  col = min(col, vec3(6.0e4));
  rnd_out = vec4(uRndEnc > 0.5 ? col / (1.0 + col) : col, 1.0);
}
`;
