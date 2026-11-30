// Reads the pixels of a PNG screenshot in Node, so a spec needs no async
// evaluate in the page (a promise evaluate never settles in Firefox with
// JavaScript off). Handles the 8-bit RGB and RGBA images that Playwright
// writes, without interlacing.
import { inflateSync } from 'node:zlib';

const channelsOf = { 2: 3, 6: 4 };

function unfilter(data, width, height, bytesPerPixel) {
  const stride = width * bytesPerPixel;
  const rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = data[y * (stride + 1)];
    for (let i = 0; i < stride; i++) {
      const raw = data[y * (stride + 1) + 1 + i];
      const left = i >= bytesPerPixel ? rows[y * stride + i - bytesPerPixel] : 0;
      const up = y > 0 ? rows[(y - 1) * stride + i] : 0;
      const upLeft = y > 0 && i >= bytesPerPixel ? rows[(y - 1) * stride + i - bytesPerPixel] : 0;
      const guess = left + up - upLeft;
      const [pa, pb, pc] = [Math.abs(guess - left), Math.abs(guess - up), Math.abs(guess - upLeft)];
      const paeth = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      const predictor = [0, left, up, (left + up) >> 1, paeth][filter];
      rows[y * stride + i] = (raw + predictor) & 255;
    }
  }
  return rows;
}

// A function from (x, y) to the colour text "rgb(r, g, b)".
export function decodePng(png) {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const channels = channelsOf[png[25]];
  if (png[24] !== 8 || channels === undefined || png[28] !== 0) throw new Error('unsupported PNG');
  const parts = [];
  for (let at = 8; at < png.length; at += 12 + png.readUInt32BE(at)) {
    if (png.toString('latin1', at + 4, at + 8) === 'IDAT') parts.push(png.subarray(at + 8, at + 8 + png.readUInt32BE(at)));
  }
  const rows = unfilter(inflateSync(Buffer.concat(parts)), width, height, channels);
  return {
    width,
    height,
    colorAt: (x, y) => {
      const at = (y * width + x) * channels;
      return `rgb(${rows[at]}, ${rows[at + 1]}, ${rows[at + 2]})`;
    },
  };
}
