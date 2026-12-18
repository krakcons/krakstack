import { Context, Effect, Layer, Redacted } from "effect";
import { QRCodeCapacityError, type QRCodeProps } from "./schema";

export { QRCodeCapacityError } from "./schema";

// QR Model 2, byte mode, error correction level L (ISO/IEC 18004).
// Indexed by version, with index zero unused.
const eccWordsPerBlock = [
  0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28,
  28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  30, 30,
];
const eccBlockCount = [
  0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10,
  12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
];

const alignmentCount = (version: number) =>
  version === 1 ? 0 : Math.floor(version / 7) + 2;

const totalWords = (version: number) => {
  // Count the available modules before rounding down to whole codewords.
  let modules = (16 * version + 128) * version + 64;
  const alignments = alignmentCount(version);
  if (alignments > 0) modules -= (25 * alignments - 10) * alignments - 55;
  if (version >= 7) modules -= 36; // Two copies of the version information.
  return Math.floor(modules / 8);
};

const dataWordCount = (version: number) =>
  totalWords(version) - eccWordsPerBlock[version] * eccBlockCount[version];

const countBits = (version: number) => (version < 10 ? 8 : 16);

const utf8EciBits = 12;
const needsUtf8Eci = (text: string) => /[\u0080-\uFFFF]/.test(text);

const packBytes = (bytes: Uint8Array, version: number, utf8Eci: boolean) => {
  const words = new Uint8Array(dataWordCount(version));
  let offset = 0;
  const write = (value: number, width: number) => {
    for (let bit = width - 1; bit >= 0; bit--) {
      words[offset >>> 3] |= ((value >>> bit) & 1) << (7 - (offset & 7));
      offset++;
    }
  };

  if (utf8Eci) {
    write(0b0111, 4); // Extended Channel Interpretation (ECI).
    write(26, 8); // UTF-8 character set assignment.
  }
  write(0b0100, 4);
  write(bytes.length, countBits(version));
  for (const byte of bytes) write(byte, 8);
  // The terminator and byte alignment are already zero in the buffer.
  for (let i = Math.ceil((offset + 4) / 8), pad = 0xec; i < words.length; i++) {
    words[i] = pad;
    pad ^= 0xfd; // Alternate 0xec and 0x11.
  }
  return words;
};

const multiply = (left: number, right: number) => {
  // Polynomial multiplication in GF(256), modulo x^8 + x^4 + x^3 + x^2 + 1.
  let product = 0;
  for (let bit = 7; bit >= 0; bit--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11d);
    if ((right >>> bit) & 1) product ^= left;
  }
  return product;
};

const generatorPolynomial = (degree: number) => {
  // Store the coefficients after the leading 1, in descending degree order.
  const coefficients = new Uint8Array(degree);
  coefficients[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      coefficients[j] =
        multiply(coefficients[j], root) ^ (coefficients[j + 1] ?? 0);
    }
    root = multiply(root, 2);
  }
  return coefficients;
};

const errorCorrection = (data: Uint8Array, generator: Uint8Array) => {
  const remainder = new Uint8Array(generator.length);
  for (const word of data) {
    const factor = word ^ remainder[0];
    for (let i = 0; i < remainder.length; i++) {
      remainder[i] = (remainder[i + 1] ?? 0) ^ multiply(generator[i], factor);
    }
  }
  return remainder;
};

const interleave = (data: Uint8Array, version: number) => {
  const blockCount = eccBlockCount[version];
  const shortBlockLength = Math.floor(data.length / blockCount);
  const shortBlockCount = blockCount - (data.length % blockCount);
  const generator = generatorPolynomial(eccWordsPerBlock[version]);
  const blocks: Uint8Array[] = [];
  const parity: Uint8Array[] = [];
  let offset = 0;
  for (let i = 0; i < blockCount; i++) {
    const length = shortBlockLength + Number(i >= shortBlockCount);
    const block = data.subarray(offset, offset + length);
    blocks.push(block);
    parity.push(errorCorrection(block, generator));
    offset += length;
  }

  const words = new Uint8Array(totalWords(version));
  offset = 0;
  for (let i = 0; i <= shortBlockLength; i++) {
    for (const block of blocks) {
      if (i < block.length) words[offset++] = block[i];
    }
  }
  for (let i = 0; i < generator.length; i++) {
    for (const block of parity) words[offset++] = block[i];
  }
  return words;
};

const alignmentCenters = (version: number, size: number) => {
  const count = alignmentCount(version);
  if (count === 0) return [];
  // Version 32 uses the specified exceptional spacing of 26 modules.
  const step =
    version === 32 ? 26 : Math.ceil((size - 13) / (2 * (count - 1))) * 2;
  return Array.from({ length: count }, (_, i) =>
    i === 0 ? 6 : size - 7 - (count - 1 - i) * step,
  );
};

// Each predicate selects the data modules to invert for one standard mask.
const masks: ReadonlyArray<(x: number, y: number) => boolean> = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

const maskPenalty = (matrix: ReadonlyArray<Uint8Array>) => {
  const size = matrix.length;
  let penalty = 0;
  let darkCount = 0;

  const scoreLine = (moduleAt: (position: number) => number) => {
    let previous = -1;
    let run = 0;
    let window = 0;
    // Include the light border when looking for finder-like patterns.
    for (let i = 0; i < size + 4; i++) {
      const module = i < size ? moduleAt(i) : 0;
      if (i < size) {
        run = module === previous ? run + 1 : 1;
        if (run === 5) penalty += 3;
        if (run > 5) penalty++;
        previous = module;
      }
      window = ((window << 1) | module) & 0x7ff;
      if (window === 0b00001011101 || window === 0b10111010000) penalty += 40;
    }
  };

  for (let y = 0; y < size; y++) {
    scoreLine((x) => matrix[y][x]);
    scoreLine((x) => matrix[x][y]);
    for (let x = 0; x < size; x++) {
      const module = matrix[y][x];
      darkCount += module;
      if (
        x > 0 &&
        y > 0 &&
        module === matrix[y][x - 1] &&
        module === matrix[y - 1][x] &&
        module === matrix[y - 1][x - 1]
      )
        penalty += 3;
    }
  }
  const area = size * size;
  return penalty + Math.floor(Math.abs(20 * darkCount - 10 * area) / area) * 10;
};

const makeMatrix = (version: number, words: Uint8Array) => {
  const size = version * 4 + 17;
  const matrix = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));
  const setFunction = (x: number, y: number, value: number) => {
    matrix[y][x] = value;
    reserved[y][x] = 1;
  };

  for (let i = 0; i < size; i++) {
    setFunction(6, i, (i + 1) % 2);
    setFunction(i, 6, (i + 1) % 2);
  }
  for (const [centerX, centerY] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (
      let y = Math.max(0, centerY - 4);
      y <= Math.min(size - 1, centerY + 4);
      y++
    ) {
      for (
        let x = Math.max(0, centerX - 4);
        x <= Math.min(size - 1, centerX + 4);
        x++
      ) {
        const distance = Math.max(Math.abs(x - centerX), Math.abs(y - centerY));
        setFunction(x, y, Number(distance !== 2 && distance !== 4));
      }
    }
  }
  const centers = alignmentCenters(version, size);
  for (const centerY of centers) {
    for (const centerX of centers) {
      // The three finder patterns take precedence over alignment patterns.
      if (
        (centerY === 6 && (centerX === 6 || centerX === size - 7)) ||
        (centerY === size - 7 && centerX === 6)
      )
        continue;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunction(
            centerX + dx,
            centerY + dy,
            Number(Math.max(Math.abs(dx), Math.abs(dy)) !== 1),
          );
        }
      }
    }
  }

  const writeFormat = (mask: number) => {
    const data = 0b01000 | mask; // Error correction level L.
    let remainder = data;
    for (let i = 0; i < 10; i++) {
      remainder = (remainder << 1) ^ ((remainder >>> 9) * 0x537);
    }
    const format = ((data << 10) | remainder) ^ 0x5412;
    const bit = (i: number) => (format >>> i) & 1;
    for (let i = 0; i < 6; i++) setFunction(8, i, bit(i));
    setFunction(8, 7, bit(6));
    setFunction(8, 8, bit(7));
    setFunction(7, 8, bit(8));
    for (let i = 9; i < 15; i++) setFunction(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) setFunction(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) setFunction(8, size - 15 + i, bit(i));
    setFunction(8, size - 8, 1);
  };
  writeFormat(0); // Reserve the format modules before placing the data.

  if (version >= 7) {
    let remainder = version;
    for (let i = 0; i < 12; i++) {
      remainder = (remainder << 1) ^ ((remainder >>> 11) * 0x1f25);
    }
    const information = (version << 12) | remainder;
    for (let i = 0; i < 18; i++) {
      const x = size - 11 + (i % 3);
      const y = Math.floor(i / 3);
      const bit = (information >>> i) & 1;
      setFunction(x, y, bit);
      setFunction(y, x, bit);
    }
  }

  // Traverse two columns at a time, alternating upward and downward.
  let offset = 0;
  let upwards = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5; // Skip the vertical timing pattern.
    for (let row = 0; row < size; row++) {
      const y = upwards ? size - 1 - row : row;
      for (let x = right; x >= right - 1; x--) {
        if (reserved[y][x] || offset >= words.length * 8) continue;
        matrix[y][x] = (words[offset >>> 3] >>> (7 - (offset & 7))) & 1;
        offset++;
      }
    }
    upwards = !upwards;
  }

  const applyMask = (mask: number) => {
    const invert = masks[mask];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!reserved[y][x] && invert(x, y)) matrix[y][x] ^= 1;
      }
    }
  };
  let bestMask = 0;
  let bestPenalty = Infinity;
  for (let mask = 0; mask < masks.length; mask++) {
    applyMask(mask);
    writeFormat(mask);
    const penalty = maskPenalty(matrix);
    if (penalty < bestPenalty) {
      bestMask = mask;
      bestPenalty = penalty;
    }
    applyMask(mask); // Undo the mask before trying another.
  }
  applyMask(bestMask);
  writeFormat(bestMask);
  return matrix;
};

export const maxBytes = 2953; // Version 40, byte mode, error correction L.
const maxUtf8EciBytes = 2952;

export type QRCodeMatrix = Uint8Array<ArrayBuffer>[];

const encodeBytes = (
  bytes: Uint8Array,
  utf8Eci: boolean,
): QRCodeMatrix | undefined => {
  const payloadBits = bytes.length * 8 + (utf8Eci ? utf8EciBits : 0);
  for (let version = 1; version <= 40; version++) {
    if (4 + countBits(version) + payloadBits <= dataWordCount(version) * 8) {
      return makeMatrix(
        version,
        interleave(packBytes(bytes, version, utf8Eci), version),
      );
    }
  }
};

/** Encode bytes as rows of light (0) and dark (1) modules, without the quiet zone. */
export const encode = (bytes: Uint8Array): QRCodeMatrix | undefined =>
  encodeBytes(bytes, false);

/** Encode text up to 2,953 ASCII bytes or 2,952 UTF-8 bytes with ECI. */
export const encodeText = (text: string): QRCodeMatrix | undefined => {
  if (text.length > maxBytes) return;
  return encodeBytes(new TextEncoder().encode(text), needsUtf8Eci(text));
};

export const encodeQr = encode;

const encodeBytesEffect = Effect.fnUntraced(function* (bytes: Uint8Array) {
  const matrix = encode(bytes);
  if (!matrix) return yield* new QRCodeCapacityError({ maxBytes });
  return matrix;
});

const encodeTextEffect = Effect.fnUntraced(function* (text: string) {
  const matrix = encodeText(text);
  if (!matrix) {
    return yield* new QRCodeCapacityError({
      maxBytes: needsUtf8Eci(text) ? maxUtf8EciBytes : maxBytes,
    });
  }
  return matrix;
});

export class QRCode extends Context.Service<
  QRCode,
  {
    readonly encode: (
      bytes: Uint8Array,
    ) => Effect.Effect<QRCodeMatrix, QRCodeCapacityError>;
    readonly encodeText: (
      text: string,
    ) => Effect.Effect<QRCodeMatrix, QRCodeCapacityError>;
  }
>()("krak-stack/QRCode") {
  static readonly layer = Layer.succeed(this, {
    encode: encodeBytesEffect,
    encodeText: encodeTextEffect,
  });
}

const quietZone = 4;

export const qrCodeGeometry = (input: QRCodeProps["value"]) => {
  const value = Redacted.isRedacted(input) ? Redacted.value(input) : input;
  if (!value) return;
  const matrix = encodeText(value);
  if (!matrix) return;

  const modules = matrix.length;
  const path: string[] = [];
  for (let row = 0; row < modules; row++) {
    for (let column = 0; column < modules; column++) {
      if (matrix[row][column]) {
        path.push(`M${column + quietZone},${row + quietZone}h1v1h-1z`);
      }
    }
  }
  return { width: modules + quietZone * 2, path: path.join("") };
};
