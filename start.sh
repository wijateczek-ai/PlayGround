#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
RUNNER_TEMP="${RUNNER_TEMP:-/home/runner/work/_temp}"
DEPLOYMENT_DIR="$RUNNER_TEMP/omgithub-web"

run() { /usr/bin/time -p "$@"; }

# This project is plain static HTML/JS and has no external dependencies to install.
# Copy the authored static site into an in-project deployment directory as its build.
run mkdir -p "$PROJECT_DIR/dist" "$DEPLOYMENT_DIR"
run cp -a "$PROJECT_DIR/public/." "$PROJECT_DIR/dist/"
run test -s "$PROJECT_DIR/dist/index.html"
run node - "$PROJECT_DIR" "$PROJECT_DIR/dist" "$DEPLOYMENT_DIR/deployment-output.json" <<'NODE'
const fs = require('node:fs');
const [project, directory, output] = process.argv.slice(2);
fs.writeFileSync(output, JSON.stringify({ project, directory }, null, 2) + '\n');
NODE

# Keep the static server in the foreground so the controller can supervise it.
run node --input-type=module - "$PROJECT_DIR/dist" "$PORT" <<'NODE'
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, extname, join } from 'node:path';
const root = resolve(process.argv[2]);
const port = Number(process.argv[3]);
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.json':'application/json' };
createServer((req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const filePath = resolve(root, `.${pathname}`);
    if (filePath !== root && !filePath.startsWith(root + '/')) { res.writeHead(403).end('Forbidden'); return; }
    const file = statSync(filePath).isDirectory() ? join(filePath, 'index.html') : filePath;
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-store');
    createReadStream(file).on('error', () => { if (!res.headersSent) res.writeHead(404); res.end('Not found'); }).pipe(res);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port, '0.0.0.0', () => console.log(`Serving ${root} on 0.0.0.0:${port}`));
NODE
