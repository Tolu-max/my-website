const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const CANONICAL_HOST = 'toluoyelola.cv';
const WWW_HOST = `www.${CANONICAL_HOST}`;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.json', '.svg', '.txt', '.xml']);

function getCacheControl(ext) {
  if (['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf'].includes(ext)) {
    return 'public, max-age=31536000, immutable';
  }
  if (['.css', '.js', '.pdf'].includes(ext)) {
    return 'public, max-age=86400';
  }
  if (ext === '.xml' || ext === '.txt') {
    return 'public, max-age=3600';
  }
  return 'no-cache';
}

const server = http.createServer((req, res) => {
  const requestHost = (req.headers.host || '').split(':')[0].toLowerCase();
  if (requestHost === WWW_HOST) {
    const canonicalUrl = new URL(req.url || '/', `https://${CANONICAL_HOST}`);
    canonicalUrl.protocol = 'https:';
    canonicalUrl.hostname = CANONICAL_HOST;
    canonicalUrl.port = '';
    res.writeHead(308, {
      Location: canonicalUrl.href,
      'Cache-Control': 'public, max-age=86400',
    });
    res.end();
    return;
  }

  let parsedUrl;
  let pathname;
  try {
    parsedUrl = new URL(req.url || '/', 'http://localhost');
    pathname = decodeURIComponent(parsedUrl.pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }

  if (pathname === '/index.html') {
    res.writeHead(308, {
      Location: '/' + parsedUrl.search,
      'Cache-Control': 'public, max-age=86400',
    });
    res.end();
    return;
  }

  const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, relativePath);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  let targetFile = null;
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    if (stats.isFile()) targetFile = filePath;
    else if (stats.isDirectory()) {
      if (fs.existsSync(filePath + '.html')) targetFile = filePath + '.html';
      else if (fs.existsSync(path.join(filePath, 'index.html'))) targetFile = path.join(filePath, 'index.html');
    }
  } else if (!path.extname(filePath) && fs.existsSync(filePath + '.html')) {
    targetFile = filePath + '.html';
  }

  if (!targetFile) {
    const notFoundPath = path.join(ROOT, '404.html');
    res.writeHead(404, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath) : '404 Not Found');
    return;
  }

  const ext = path.extname(targetFile).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const headers = {
    'Content-Type': contentType,
    'Cache-Control': getCacheControl(ext),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  };

  fs.readFile(targetFile, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('500 Server Error');
      return;
    }

    const acceptEncoding = req.headers['accept-encoding'] || '';
    if (COMPRESSIBLE.has(ext) && acceptEncoding.includes('gzip') && data.length > 512) {
      zlib.gzip(data, (gzipErr, compressed) => {
        if (gzipErr) {
          res.writeHead(200, headers);
          res.end(data);
          return;
        }
        headers['Content-Encoding'] = 'gzip';
        headers['Vary'] = 'Accept-Encoding';
        res.writeHead(200, headers);
        res.end(compressed);
      });
      return;
    }

    res.writeHead(200, headers);
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Portfolio server listening on port ${PORT}`);
});
