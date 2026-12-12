// Seeded randomness for Emberwick: every run is reproducible from its seed,
// and screenshot scenes use fixed seeds so they render identically each time.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  // mulberry32: tiny, fast, good enough for shuffling a deck of cards.
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngInt(rng, lo, hi) {
  return lo + Math.floor(rng() * (hi - lo + 1));
}

export function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function rngChance(rng, probability) {
  return rng() < probability;
}

export function shuffle(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Weighted choice over [value, weight] pairs.
export function weightedPick(rng, pairs) {
  let total = 0;
  for (const pair of pairs) total += pair[1];
  let roll = rng() * total;
  for (const pair of pairs) {
    roll -= pair[1];
    if (roll <= 0) return pair[0];
  }
  return pairs[pairs.length - 1][0];
}

export function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value));
}
