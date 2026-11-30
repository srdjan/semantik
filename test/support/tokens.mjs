// The names of the custom properties that a stylesheet defines on :root.
export function rootPropertyNames(css) {
  const names = new Set();
  for (const [, body] of css.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const [, name] of body.matchAll(/(--[\w-]+)\s*:/g)) names.add(name);
  }
  return [...names];
}
