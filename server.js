const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.webm': 'video/webm'
};

const handler = (req, res) => {
  console.log(`${req.method} ${req.url}`);

  // API endpoints
  if (req.method === 'GET' && req.url.startsWith('/api/check-asset')) {
    const urlObj = new URL(req.url, `http://${req.headers.host}`);
    const name = urlObj.searchParams.get('name');
    if (!name) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Missing name param' }));
    }
    const localPath = path.join(__dirname, 'public', 'assets', name);
    const exists = fs.existsSync(localPath);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ exists }));
  }

  if (req.method === 'POST' && req.url === '/api/save-asset') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const { filename, base64Data } = JSON.parse(body);
        if (!filename || !base64Data) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Invalid data' }));
        }
        
        const assetsDir = path.join(__dirname, 'public', 'assets');
        if (!fs.existsSync(assetsDir)) {
          fs.mkdirSync(assetsDir, { recursive: true });
        }
        
        const destPath = path.join(assetsDir, filename);
        const buffer = Buffer.from(base64Data, 'base64');
        fs.writeFileSync(destPath, buffer);
        console.log(`Successfully saved ${filename} locally!`);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Normalize URL path
  let filePath = '.' + req.url.split('?')[0];
  if (filePath === './') {
    filePath = './index.html';
  }

  // If local file exists, serve it
  // Otherwise, if it's one of the preset assets, serve from the brain folder as fallback
  const isAssetRequest = req.url.startsWith('/public/assets/');
  const filename = path.basename(filePath);
  const localAssetPath = path.join(__dirname, 'public', 'assets', filename);

  if (isAssetRequest && !fs.existsSync(localAssetPath)) {
    const brainDir = '/Users/mac/.gemini/antigravity-ide/brain/a29d3fa6-0889-4071-bf81-701dfb96f68b';
    if (filename === 'photo_blazer.png') {
      filePath = path.join(brainDir, 'media__1780268100838.png');
    } else if (filename === 'photo_bomber.png') {
      filePath = path.join(brainDir, 'media__1780268084391.png');
    } else if (filename === 'reference_poster.jpg') {
      filePath = path.join(brainDir, 'media__1780268115404.jpg');
    }
  }

  // Get extension
  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  // Read and serve file
  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 File Not Found', 'utf-8');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`500 Internal Server Error: ${error.code}`, 'utf-8');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
};

const server = http.createServer(handler);

if (require.main === module) {
  server.listen(PORT, 'localhost', () => {
    console.log(`\n==================================================`);
    console.log(`🚀 Praveen's Viral Poster Studio is running!`);
    console.log(`👉 Open http://localhost:${PORT} in your browser.`);
    console.log(`==================================================\n`);
  });
}

module.exports = handler;
