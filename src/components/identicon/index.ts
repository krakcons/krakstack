import type { IdenticonVariant } from "./schema";

const palettes: readonly (readonly [string, string, string, string])[] = [
  ["#efe9fa", "#523b80", "#9178c3", "#d584ad"],
  ["#e2f2eb", "#245e55", "#55a78f", "#d3aa57"],
  ["#f9e9df", "#923f39", "#d78066", "#8f76ad"],
  ["#e5eef9", "#325b8c", "#639ccb", "#d38a79"],
  ["#f8eed6", "#7b512b", "#cb944e", "#569287"],
  ["#f7e7ef", "#863e62", "#cc7d9e", "#8173b5"],
];

const seededPick = (seed: string) => {
  // FNV-1a over UTF-16 code units, then Mulberry32 for successive choices.
  let state = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    state = Math.imul(state ^ seed.charCodeAt(i), 0x01000193);
  }
  return (count: number) => {
    state = (state + 0x6d2b79f5) | 0;
    let bits = Math.imul(state ^ (state >>> 15), state | 1);
    bits ^= bits + Math.imul(bits ^ (bits >>> 7), bits | 61);
    return Math.floor((((bits ^ (bits >>> 14)) >>> 0) / 0x100000000) * count);
  };
};

const square = (x: number, y: number) => `M${x} ${y}h4v4h-4z`;

const pixelPath = (pick: (count: number) => number) => {
  let d = "";
  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 3; column++) {
      if (pick(2) === 0) continue;
      const y = 4 + row * 5;
      d += square(4 + column * 5, y);
      if (column !== 2) d += square(24 - column * 5, y);
    }
  }
  return d || square(14, 14);
};

const tiles = [
  "m2 0h6q2 0 2 2v6q0 2-2 2h-6q-2 0-2-2v-6q0-2 2-2z",
  "m0 10 10-10v10z",
  "m0 5 5-5 5 5-5 5z",
  "h10a10 10 0 0 1-10 10z",
  "m10 0v10h-10a10 10 0 0 0 10-10z",
  "m5 0a5 5 0 1 1 0 10a5 5 0 1 1 0-10z",
];

const circle = (x: number, y: number, radius: number, sweep = 0) =>
  `M${x - radius} ${y}a${radius} ${radius} 0 1 ${sweep} ${radius * 2} 0a${radius} ${radius} 0 1 ${sweep} ${-radius * 2} 0z`;

const userHeads = [
  circle(16, 11, 5),
  "M16 5.5c2.8 0 4.6 2 4.6 5.2S18.7 16 16 16s-4.6-2.1-4.6-5.3 1.8-5.2 4.6-5.2z",
  "M16 6c4 0 5.5 1.6 5.5 5s-1.5 5-5.5 5-5.5-1.6-5.5-5 1.5-5 5.5-5z",
  `${circle(19.5, 6.5, 2.25)}${circle(15.5, 11, 5)}`,
];

const userShoulders = [
  "M6 25c0-4 4.5-7 10-7s10 3 10 7q0 1.5-1.5 1.5h-17Q6 26.5 6 25z",
  "M6 25q0-4.5 6.5-6.5l3.5 4 3.5-4q6.5 2 6.5 6.5 0 1.5-1.5 1.5h-17Q6 26.5 6 25z",
  "M7 25q0-4 5-7l1.5 2h5l1.5-2q5 3 5 7 0 1.5-1.5 1.5h-15Q7 26.5 7 25z",
  "M7 25q0-5 5.5-6.5 3.5 4.5 7 0Q25 20 25 25q0 1.5-1.5 1.5h-15Q7 26.5 7 25z",
];

const botAntennas = [
  `M15 6v5h2V6z${circle(16, 5, 2)}`,
  `M11 6v5h2V6zM19 6v5h2V6z${circle(12, 5, 2)}${circle(20, 5, 2)}`,
  "M11 5h10v2h-4v4h-2V7h-4z",
];

const botEyes = [
  `${circle(12, 17, 2)}${circle(20, 17, 2)}`,
  "M11 15h2q1 0 1 1v2q0 1-1 1h-2q-1 0-1-1v-2q0-1 1-1zM19 15h2q1 0 1 1v2q0 1-1 1h-2q-1 0-1-1v-2q0-1 1-1z",
  "M11.5 15.5h9a1.5 1.5 0 0 1 0 3h-9a1.5 1.5 0 0 1 0-3z",
];

const faceMouths = (y: number) => [
  `M11.5 ${y}q4.5 1.1 9 0c-.5 2.8-2.1 4.3-4.5 4.3s-4-1.5-4.5-4.3z`,
  `M11.5 ${y}q4.5 3 8.8-.7a.8.8 0 0 1 1 1.1q-4.7 4.6-10.5.9a.75.75 0 0 1 .7-1.3z`,
  `M12.5 ${y}q3.5 1.9 7 0a.75.75 0 0 1 .7 1.3q-4.2 2.4-8.4 0a.75.75 0 0 1 .7-1.3z`,
];

const faceGlasses = (left: number, y: number, radius: number) =>
  `${circle(left, y, radius)}${circle(left, y, radius - 1.35, 1)}` +
  `${circle(32 - left, y, radius)}${circle(32 - left, y, radius - 1.35, 1)}` +
  `M${left + radius - 0.4} ${y - 0.45}v1.15H${32 - left - radius + 0.4}v-1.15z`;

const faceEyes = (left: number, y: number, expression: number) => {
  const right = 32 - left;
  const open = (x: number) =>
    `M${x - 1.35} ${y}a1.35 1.9 0 1 0 2.7 0a1.35 1.9 0 1 0-2.7 0z`;
  const smiling = (x: number) =>
    `M${x - 2} ${y + 0.5}q2-4.2 4 0a.65.65 0 0 1-1.1.65q-.9-2.1-1.8 0a.65.65 0 0 1-1.1-.65z`;
  return expression === 0
    ? open(left) + open(right)
    : smiling(left) + smiling(right);
};

type Artwork = {
  background: string;
  paths: ReadonlyArray<{ d: string; fill: string; part?: "eyes" }>;
};

export const identiconArtwork = (
  seed: string,
  variant: IdenticonVariant = "geometric",
): Artwork => {
  const pick = seededPick(seed);
  const [background, ink, mid, accent] = palettes[pick(palettes.length)];

  switch (variant) {
    case "bot":
      return {
        background,
        paths: [
          { d: botAntennas[pick(botAntennas.length)], fill: ink },
          {
            d: `${circle(7, 18, 3)}${circle(25, 18, 3)}`,
            fill: pick(2) ? mid : accent,
          },
          {
            d: "M11 10h10q4 0 4 4v7q0 4-4 4H11q-4 0-4-4v-7q0-4 4-4z",
            fill: ink,
          },
          { d: botEyes[pick(botEyes.length)], fill: background, part: "eyes" },
          {
            d: "M14 21.5h4a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1 0-1.5z",
            fill: background,
          },
        ],
      };
    case "face": {
      const faceMouthShapes = faceMouths(19.5);
      const mouth = faceMouthShapes[pick(faceMouthShapes.length)];
      const expression = pick(2);
      const glasses = pick(2) === 0;
      const eyeX = 9.5;
      const eyeY = 12;
      return {
        background,
        paths: [
          ...(glasses ? [{ d: faceGlasses(eyeX, eyeY, 4.75), fill: ink }] : []),
          {
            d: faceEyes(eyeX, eyeY, expression),
            fill: ink,
            part: "eyes",
          },
          { d: mouth, fill: ink },
        ],
      };
    }
    case "pixel":
      return { background, paths: [{ d: pixelPath(pick), fill: ink }] };
    case "user": {
      const head = userHeads[pick(userHeads.length)];
      const shirt = pick(2) === 0 ? mid : accent;
      return {
        background,
        paths: [
          { d: head, fill: ink },
          {
            d: userShoulders[pick(userShoulders.length)],
            fill: shirt,
          },
        ],
      };
    }
    case "rings": {
      const layout = pick(3);
      const dx = pick(2) === 0 ? -1 : 1;
      const dy = pick(2) === 0 ? -1 : 1;
      if (layout === 0) {
        const center = 16;
        const innerRadius = pick(2) === 0 ? 7 : 8;
        return {
          background,
          paths: [
            { d: circle(center, center, 11), fill: ink },
            { d: circle(center, center, innerRadius), fill: background },
            { d: circle(center, center, 4.5), fill: accent },
          ],
        };
      }
      if (layout === 1) {
        const x = 16 - dx * 3;
        const y = 16 - dy * 2;
        const moonX = 16 + dx * 8;
        const moonY = 16 + dy * 7;
        return {
          background,
          paths: [
            { d: circle(x, y, 9), fill: ink },
            { d: circle(x, y, 6), fill: background },
            { d: circle(x, y, 3.5), fill: mid },
            { d: circle(moonX, moonY, 4), fill: accent },
            { d: circle(moonX, moonY, 2), fill: background },
          ],
        };
      }
      const x = 16 + dx * pick(3);
      const y = 16 + dy * pick(3);
      return {
        background,
        paths: [
          { d: circle(x, y, 11), fill: ink },
          { d: circle(x + dx, y + dy, 8), fill: mid },
          { d: circle(x + dx * 2, y + dy * 2, 4.5), fill: background },
          { d: circle(x + dx * 2, y + dy * 2, 2.5), fill: accent },
        ],
      };
    }
    case "geometric": {
      const colors = [ink, mid, accent];
      const offset = pick(colors.length);
      return {
        background,
        paths: [0, 1, 2, 3].map((index) => ({
          d: `M${5 + (index % 2) * 12} ${5 + Math.floor(index / 2) * 12}${tiles[pick(tiles.length)]}`,
          fill: colors[(index + offset) % colors.length],
        })),
      };
    }
  }
};

/** A local image source for components that accept an image but not a view. */
export const identiconImage = (seed: string, variant?: IdenticonVariant) => {
  const { background, paths } = identiconArtwork(seed, variant);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${background}"/>${paths.map(({ d, fill }) => `<path d="${d}" fill="${fill}"/>`).join("")}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
