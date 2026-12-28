// `deno task dev` runs this server. The home page lists HTML pages, with pages
// from the gitignored demos/ folder last.
// Every other path is a file of the repository.
import { serveDir } from '@std/http/file-server';
import { walk } from '@std/fs/walk';

const skip = [
  /node_modules/,
  /(^|\/)\.\w/,
  /^reports$/,
  /^demos\/approval$/,
  /^demos\/context-audit\/blind-artifacts$/,
  /^demos\/gif\/frame\.html$/,
];

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

async function home(): Promise<Response> {
  const paths: string[] = [];
  for await (const { path } of walk('.', { exts: ['.html'], includeDirs: false, skip })) paths.push(path);
  const demo = (path: string) => path.startsWith('demos/');
  paths.sort((a, b) => Number(demo(a)) - Number(demo(b)) || a.localeCompare(b));
  const links = paths.map((path) => `
      <li><a href="/${path.split('/').map(encodeURIComponent).join('/')}">${escape(path)}</a></li>`);
  return new Response(
    `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>semantik pages</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="/dist/alloy.css">
  <link rel="stylesheet" href="/dist/themes/dark.css" media="(prefers-color-scheme: dark)">
  <style>main { padding: var(--space-7) var(--space-6); }</style>
</head>
<body>
  <main class="center stack" data-width="narrow">
    <h1>semantik pages</h1>
    <ul>${links.join('')}
    </ul>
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
