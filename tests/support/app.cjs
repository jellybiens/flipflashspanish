// Serves the test build of the app to the browser tests. It stops by itself when the test has finished.
const http = require('http'), fs = require('fs'), path = require('path');

const root = process.env.APP_DIR ? path.resolve(process.env.APP_DIR) : path.resolve(__dirname, '../../dist-test');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

// A test that breaks says why and stops, instead of waiting for the browser it left open.
process.on('unhandledRejection', (e) => { console.log('FAIL the test itself broke', e && e.stack); process.exit(1); });

// npm run test:map: which code this test reaches (see reach in vite.config.js)
const reached = new Set();
function note(q, r) {
  let text = '';
  q.on('data', (d) => (text += d)).on('end', () => { JSON.parse(text).forEach((id) => reached.add(id)); r.writeHead(204).end(); });
}
if (process.env.REACH) process.on('exit', () => fs.writeFileSync(path.join(process.env.REACH, `${path.basename(process.argv[1], '.js')}.json`), JSON.stringify([...reached].sort())));

// worker: also hand out sw.js, for the tests about working offline. block(name): pretend that file is missing.
function serve({ dir = root, // a folder, or a function that gives one, to publish a new version while the test runs
  worker = false, block = () => false, port = 0 } = {}) {
  const server = http.createServer((q, r) => {
    if (q.url === '/__reach') return note(q, r);
    const name = decodeURIComponent(q.url.split('?')[0]), file = path.join(typeof dir === 'function' ? dir() : dir, name.endsWith('/') ? `${name}index.html` : path.normalize(name));
    fs.readFile(file, (e, d) => {
      if (e || (name === '/sw.js' && !worker) || block(name)) return r.writeHead(404).end();
      r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'text/plain' }).end(d);
    });
  });
  server.on('error', (e) => { throw e; });
  server.listen(port).unref();
  return { server, url: `http://localhost:${port || server.address().port}/` };
}

module.exports = { serve, get url() { return serve().url; } };
