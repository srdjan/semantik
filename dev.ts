// `deno task dev` runs this server. The home page links every HTML page in the
// repository, so a page in the gitignored demos/ folder shows when it exists.
// Every other path is a file of the repository.
import { serveDir } from '@std/http/file-server';
import { walk } from '@std/fs/walk';

// node_modules and the dot folders (.git, .stryker-tmp) hold no page to test.
const skip = [/node_modules/, /(^|\/)\.\w/];

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

async function home(): Promise<Response> {
  const folders = new Map<string, string[]>();
  for await (const { path, name } of walk('.', { exts: ['.html'], includeDirs: false, skip })) {
    const folder = path.slice(0, -name.length);
    folders.set(folder, [...(folders.get(folder) ?? []), name]);
  }
  const sections = [...folders].sort(([a], [b]) => a.localeCompare(b)).map(([folder, names]) => `
    <section class="stack">
      <h2>${escape(folder || '/')}</h2>
      <ul>${names.sort().map((name) => `
        <li><a href="/${(folder + name).split('/').map(encodeURIComponent).join('/')}">${escape(name)}</a></li>`).join('')}
      </ul>
    </section>`);
  return new Response(
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>semantic pages</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="/dist/alloy.css">
  <link rel="stylesheet" href="/dist/themes/dark.css" media="(prefers-color-scheme: dark)">
  <style>main { padding: var(--space-7) var(--space-6); }</style>
</head>
<body>
  <main class="center stack" data-width="narrow">
    <h1>semantic pages</h1>${sections.join('')}
  </main>
</body>
</html>
`,
    { headers: { 'content-type': 'text/html; charset=utf-8' } },
  );
}

Deno.serve({
  hostname: 'localhost',
  port: 8080,
  onListen: ({ port }) => console.log(`Listening on http://localhost:${port}`),
}, (request) =>
  new URL(request.url).pathname === '/' ? home() : serveDir(request, { quiet: true }));
