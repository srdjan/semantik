// WCAG 2 contrast of computed colours.

// Parse a computed colour: rgb(), rgba(), or color(srgb ...). Channels 0 to 255.
export function parseColor(text) {
  const rgb = text.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  const srgb = text.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
  const match = rgb ?? srgb;
  if (!match) throw new Error(`cannot parse colour "${text}"`);
  const scale = srgb ? 255 : 1;
  const alpha = match[4] === undefined ? 1 : match[4].endsWith('%') ? parseFloat(match[4]) / 100 : Number(match[4]);
  return { r: Number(match[1]) * scale, g: Number(match[2]) * scale, b: Number(match[3]) * scale, a: alpha };
}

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
