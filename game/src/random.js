// A small seeded random generator (mulberry32), so a screenshot seed always
// stages the same board and the same tide. No library: this is the whole thing.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A copy of `items` shuffled with `random`, leaving the original untouched. */
export function shuffled(items, random) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}

/** One item of `items`, picked with `random`. */
export function pickOne(items, random) {
  return items[Math.floor(random() * items.length)];
}
