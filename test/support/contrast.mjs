// WCAG 2 contrast of computed colours.

// A linear-light channel as an 8-bit sRGB channel, as a screen shows it.
function toByte(linear) {
  const value = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(255 * Math.min(1, Math.max(0, value)));
}

// The 8-bit sRGB channels of an oklab() colour, as a screen shows them.
function fromOklab(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(toByte);
}

// Parse a computed colour: rgb(), rgba(), color(srgb ...), color(srgb-linear ...), oklch() or oklab(). Channels 0 to 255.
export function parseColor(text) {
  const ok = text.match(/^okl(ch|ab)\(\s*([-+.\de]+)\s+([-+.\de]+)\s+([-+.\de]+)(?:\s*\/\s*([\d.]+))?\s*\)$/);
  if (ok) {
    const [L, x, y, alpha = 1] = ok.slice(2).filter((part) => part !== undefined).map(Number);
    const hue = (y * Math.PI) / 180;
    const [r, g, b] = ok[1] === 'ch' ? fromOklab(L, x * Math.cos(hue), x * Math.sin(hue)) : fromOklab(L, x, y);
    return { r, g, b, a: alpha };
  }
  // color-mix() in linear light and relative colours compute to this notation.
  const linear = text.match(/^color\(srgb-linear\s+([-+.\de]+)\s+([-+.\de]+)\s+([-+.\de]+)(?:\s*\/\s*([\d.]+))?\s*\)$/);
  if (linear) {
    const [r, g, b] = linear.slice(1, 4).map((channel) => toByte(Number(channel)));
    return { r, g, b, a: Number(linear[4] ?? 1) };
  }
  const rgb = text.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  const srgb = text.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
  const match = rgb ?? srgb;
  if (!match) throw new Error(`cannot parse colour "${text}"`);
  const scale = srgb ? 255 : 1;
  const alpha = match[4] === undefined ? 1 : match[4].endsWith('%') ? parseFloat(match[4]) / 100 : Number(match[4]);
  return { r: Number(match[1]) * scale, g: Number(match[2]) * scale, b: Number(match[3]) * scale, a: alpha };
}

// A computed colour as rgb() or rgba() with 8-bit channels, so that two notations of
// the same colour compare equal.
export function renderedColor(text) {
  const { r, g, b, a } = parseColor(text);
  const channels = [r, g, b].map(Math.round).join(', ');
  return a === 1 ? `rgb(${channels})` : `rgba(${channels}, ${Math.round(a * 1000) / 1000})`;
}

// A computed value of any property: a colour takes its rendered form.
export const renderedValue = (property, value) => (property.endsWith('color') ? renderedColor(value) : value);

// A colour with alpha, laid over an opaque surface.
export function composite(color, surface) {
  const mix = (top, bottom) => top * color.a + bottom * (1 - color.a);
  return { r: mix(color.r, surface.r), g: mix(color.g, surface.g), b: mix(color.b, surface.b), a: 1 };
}

export function luminance({ r, g, b }) {
  const linear = (channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

// Contrast ratio of two computed colour strings. The foreground may have alpha;
// it is composited over the surface first. The surface must be opaque.
export function contrastRatio(foreground, surface) {
  const back = parseColor(surface);
  if (back.a !== 1) throw new Error(`surface "${surface}" is not opaque`);
  const front = composite(parseColor(foreground), back);
  const [light, dark] = [luminance(front), luminance(back)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

export const round2 = (ratio) => Math.round(ratio * 100) / 100;
