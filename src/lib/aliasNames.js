const ADJECTIVES = [
  "hollow",
  "quiet",
  "fading",
  "still",
  "lost",
  "broken",
  "distant",
  "empty",
  "aching",
  "restless",
  "wandering",
  "silent",
  "fragile",
  "heavy",
  "numb",
  "searching",
  "weary",
  "gentle",
  "bare",
  "tender",
  "dim",
  "pale",
  "raw",
  "open",
  "tired",
  "soft",
  "dark",
  "cold",
  "warm",
  "lone",
];
const NOUNS = [
  "echo",
  "storm",
  "ember",
  "water",
  "tide",
  "shadow",
  "flame",
  "river",
  "window",
  "letter",
  "night",
  "dawn",
  "fog",
  "smoke",
  "rain",
  "moon",
  "thread",
  "voice",
  "pulse",
  "breath",
  "shore",
  "road",
  "door",
  "light",
  "glass",
  "stone",
  "wing",
  "wave",
  "hour",
  "dream",
];

export function generateNames(count = 5) {
  const names = new Set();
  while (names.size < count) {
    const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
    names.add(`${adj} ${noun}`);
  }
  return [...names];
}
