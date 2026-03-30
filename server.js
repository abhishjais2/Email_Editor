const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const TEMPLATES_DIR = path.join(__dirname, 'templates');

// Ensure templates directory exists
if (!fs.existsSync(TEMPLATES_DIR)) fs.mkdirSync(TEMPLATES_DIR, { recursive: true });

// Create default template if none exists
const DEFAULT_PATH = path.join(TEMPLATES_DIR, 'default.json');
if (!fs.existsSync(DEFAULT_PATH)) {
  fs.writeFileSync(DEFAULT_PATH, JSON.stringify({
    id: 'default', name: 'Welcome Email', subject: 'Welcome to {companyName}!',
    updatedAt: new Date().toISOString(),
    blocks: [
      { id: 'b1', type: 'header', content: { logoText: '{companyName}', backgroundColor: '#1a1a2e' } },
      { id: 'b2', type: 'hero', content: { headline: 'Welcome, {firstName}!', subheadline: 'We are thrilled to have you on board.', backgroundColor: '#16213e', textColor: '#ffffff', buttonText: 'Get Started', buttonUrl: '{confirmationURL}', buttonColor: '#e94560' } },
      { id: 'b3', type: 'text', content: { body: 'Hi {firstName},\n\nThank you for joining us. Your account has been created and is ready to use.\n\nIf you have any questions, reach out to {adminName} or our support team.', backgroundColor: '#ffffff', textColor: '#333333', padding: '40' } },
      { id: 'b4', type: 'button', content: { text: 'Confirm Your Email', url: '{confirmationURL}', backgroundColor: '#ffffff', buttonColor: '#e94560', textColor: '#ffffff' } },
      { id: 'b5', type: 'footer', content: { companyName: '{companyName}', footerText: 'You received this email because you signed up.', backgroundColor: '#1a1a2e', textColor: '#aaaaaa' } }
    ]
  }, null, 2));
}

// MIME types for static files
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

function sendJSON(res, code, data) {
  res.writeHead(code, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
  res.end(JSON.stringify(data));
}

function serveStatic(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mime }); res.end(data);
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => { try { resolve(JSON.parse(body)); } catch (e) { reject(e); } });
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    res.end(); return;
  }

  // Serve index
  if (pathname === '/' && method === 'GET') { serveStatic(res, path.join(__dirname, 'index.html')); return; }

  // Serve static files (css, js)
  if (method === 'GET' && (pathname.endsWith('.css') || pathname.endsWith('.js') || pathname.endsWith('.png') || pathname.endsWith('.svg'))) {
    const filePath = path.join(__dirname, pathname);
    if (fs.existsSync(filePath)) { serveStatic(res, filePath); return; }
  }

  // LIST templates
  if (pathname === '/api/templates' && method === 'GET') {
    const files = fs.readdirSync(TEMPLATES_DIR).filter(f => f.endsWith('.json'));
    const templates = files.map(f => {
      const d = JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, f), 'utf8'));
      return { id: d.id, name: d.name, subject: d.subject, updatedAt: d.updatedAt };
    });
    sendJSON(res, 200, { templates }); return;
  }

  // Template CRUD routes
  const tplMatch = pathname.match(/^\/api\/templates\/([a-zA-Z0-9_-]+)$/);
  const previewMatch = pathname.match(/^\/api\/templates\/([a-zA-Z0-9_-]+)\/preview$/);

  // PREVIEW
  if (previewMatch && method === 'GET') {
    const fp = path.join(TEMPLATES_DIR, `${previewMatch[1]}.json`);
    if (!fs.existsSync(fp)) { sendJSON(res, 404, { error: 'Not found' }); return; }
    const tpl = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const values = parsed.query;
    const html = tpl.body ? fillVars(tpl.body, values) : 'No HTML body generated yet.';
    res.writeHead(200, { 'Content-Type': 'text/html', 'Access-Control-Allow-Origin': '*' });
    res.end(html); return;
  }

  // GET template
  if (tplMatch && method === 'GET') {
    const fp = path.join(TEMPLATES_DIR, `${tplMatch[1]}.json`);
    if (!fs.existsSync(fp)) { sendJSON(res, 404, { error: 'Not found' }); return; }
    sendJSON(res, 200, JSON.parse(fs.readFileSync(fp, 'utf8'))); return;
  }

  // CREATE template
  if (pathname === '/api/templates' && method === 'POST') {
    try {
      const tpl = await readBody(req);
      if (!tpl.id) tpl.id = 'tpl-' + Date.now();
      tpl.updatedAt = new Date().toISOString();
      fs.writeFileSync(path.join(TEMPLATES_DIR, `${tpl.id}.json`), JSON.stringify(tpl, null, 2));
      sendJSON(res, 200, { success: true, id: tpl.id, updatedAt: tpl.updatedAt });
    } catch (e) { sendJSON(res, 400, { error: e.message }); }
    return;
  }

  // UPDATE template
  if (tplMatch && method === 'PUT') {
    try {
      const tpl = await readBody(req);
      tpl.id = tplMatch[1]; tpl.updatedAt = new Date().toISOString();
      fs.writeFileSync(path.join(TEMPLATES_DIR, `${tpl.id}.json`), JSON.stringify(tpl, null, 2));
      sendJSON(res, 200, { success: true, id: tpl.id, updatedAt: tpl.updatedAt });
    } catch (e) { sendJSON(res, 400, { error: e.message }); }
    return;
  }

  // DELETE template
  if (tplMatch && method === 'DELETE') {
    const fp = path.join(TEMPLATES_DIR, `${tplMatch[1]}.json`);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
    sendJSON(res, 200, { success: true }); return;
  }

  sendJSON(res, 404, { error: 'Not found' });
});

function fillVars(html, values = {}) {
  return html.replace(/\{([a-zA-Z]\w*)\}/g, (_, key) => values[key] || `{${key}}`);
}

server.listen(PORT, () => console.log(`\n✅ MailForge running at http://localhost:${PORT}\n`));
