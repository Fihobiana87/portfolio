// Tiny dependency-free value-noise/fbm, used to displace procedural planet
// geometry (Mars) so it doesn't read as a perfect, flat-looking sphere.
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return s - Math.floor(s);
}
function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
export function valueNoise3(x: number, y: number, z: number) {
  const xi = Math.floor(x),
    yi = Math.floor(y),
    zi = Math.floor(z);
  const xf = x - xi,
    yf = y - yi,
    zf = z - zi;
  const u = smooth(xf),
    v = smooth(yf),
    w = smooth(zf);
  const c000 = hash(xi, yi, zi),
    c100 = hash(xi + 1, yi, zi);
  const c010 = hash(xi, yi + 1, zi),
    c110 = hash(xi + 1, yi + 1, zi);
  const c001 = hash(xi, yi, zi + 1),
    c101 = hash(xi + 1, yi, zi + 1);
  const c011 = hash(xi, yi + 1, zi + 1),
    c111 = hash(xi + 1, yi + 1, zi + 1);
  const x00 = lerp(c000, c100, u),
    x10 = lerp(c010, c110, u);
  const x01 = lerp(c001, c101, u),
    x11 = lerp(c011, c111, u);
  const y0 = lerp(x00, x10, v),
    y1 = lerp(x01, x11, v);
  return lerp(y0, y1, w);
}
export function fbm3(x: number, y: number, z: number, octaves: number) {
  let total = 0,
    amp = 0.5,
    freq = 1,
    sum = 0;
  for (let i = 0; i < octaves; i++) {
    total += valueNoise3(x * freq, y * freq, z * freq) * amp;
    sum += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return total / sum;
}
