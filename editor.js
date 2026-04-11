// ═══════════════════════════════════════════════════
// MAILFORGE — Email Template Editor Engine
// ═══════════════════════════════════════════════════

// ── CONFIGURATION ──
const API = '';
const VARIABLES = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'email', label: 'Email Address' },
  { key: 'companyName', label: 'Company Name' },
  { key: 'adminName', label: 'Admin Name' },
  { key: 'confirmationURL', label: 'Confirmation URL' },
  { key: 'unsubscribeURL', label: 'Unsubscribe URL' },
  { key: 'supportEmail', label: 'Support Email' },
];

// ── STATE ──
const state = {
  templateId: 'default',
  templateName: 'Welcome Email',
  templateSubject: '',
  blocks: [],
  selectedBlockId: null,
  viewMode: 'edit', // 'edit' | 'html'
  dirty: false,
  dragPaletteType: null,
  dragSourceId: null,
  canvasWidth: 620,
};

// ── BLOCK DEFAULTS ──
function createBlock(type) {
  const id = 'blk-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  const defs = {
    header: { logoText: '{companyName}', backgroundColor: '#1a1a2e' },
    text: { body: 'Hi {firstName},\n\nYour message here.', backgroundColor: '#ffffff', textColor: '#333333', padding: '40' },
    image: { src: 'https://placehold.co/600x200/e8e8f0/999?text=Your+Image', alt: 'Image', link: '', backgroundColor: '#ffffff', renderMode: 'img' },
    button: { text: 'Click Here', url: '{confirmationURL}', backgroundColor: '#ffffff', buttonColor: '#e94560', textColor: '#ffffff', borderRadius: '4' },
    footer: { companyName: '{companyName}', footerText: 'You received this because you signed up.', backgroundColor: '#1a1a2e', textColor: '#aaaaaa' },
    spacer: { height: '32', backgroundColor: '#ffffff' },
    divider: { color: '#e0e0e0', thickness: '1', padding: '20' },
    hero: { headline: 'Hello, {firstName}!', subheadline: 'Welcome to our platform.', backgroundColor: '#16213e', textColor: '#ffffff', buttonText: 'Get Started', buttonUrl: '{confirmationURL}', buttonColor: '#e94560' },
  };
  return { id, type, content: { ...(defs[type] || {}) } };
}

// ── INITIALIZATION ──
document.addEventListener('DOMContentLoaded', async () => {
  buildVariablesPanel();
  renderCanvas(); // Start with empty canvas
  document.getElementById('tpl-name').addEventListener('input', e => { state.templateName = e.target.value; markDirty(); });
  document.getElementById('tpl-subject').addEventListener('input', e => { state.templateSubject = e.target.value; markDirty(); });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedBlockId && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      deleteBlock(state.selectedBlockId); e.preventDefault();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); saveTemplate(); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('#email-canvas') && !e.target.closest('#inspector')) {
      state.selectedBlockId = null; renderCanvas(); showEmptyInspector();
    }
  });
});

// ── API LAYER ──
async function loadTemplate(id) {
  try {
    const r = await fetch(`${API}/api/templates/${id}`);
    if (!r.ok) throw new Error();
    const tpl = await r.json();
    state.templateId = tpl.id;
    state.templateName = tpl.name || 'Untitled';
    state.templateSubject = tpl.subject || '';
    state.blocks = tpl.blocks || [];
    document.getElementById('tpl-name').value = state.templateName;
    document.getElementById('tpl-subject').value = state.templateSubject;
    renderCanvas();
    setStatus('saved', 'Loaded');
  } catch {
    state.blocks = []; renderCanvas();
  }
}

async function saveTemplate() {
  setStatus('dirty', 'Saving…');
  const html = generateEmailHTML(state.blocks);
  const params = extractVariables(state.blocks);
  try {
    const r = await fetch(`${API}/api/templates`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: state.templateId, name: state.templateName, subject: state.templateSubject,
        blocks: state.blocks, body: html, parameters: params
      })
    });
    const d = await r.json();
    if (d.success) {
      state.templateId = d.id; state.dirty = false;
      setStatus('saved', 'Saved ' + new Date(d.updatedAt).toLocaleTimeString());
      toast('✓ Template saved', 'success');
    }
  } catch {
    setStatus('', 'Save failed');
    toast('✕ Save failed — is the server running?', 'error');
  }
}

async function fetchTemplates() {
  try { const r = await fetch(`${API}/api/templates`); const d = await r.json(); return d.templates || []; }
  catch { return []; }
}

function extractVariables(blocks) {
  const json = JSON.stringify(blocks);
  return [...new Set([...json.matchAll(/\{([a-zA-Z]\w*)\}/g)].map(m => m[1]))];
}

// ── CANVAS RENDERING ──
function renderCanvas() {
  const canvas = document.getElementById('email-canvas');
  canvas.style.width = state.canvasWidth + 'px';
  if (!state.blocks.length) {
    canvas.innerHTML = `<div class="canvas-empty">
      <div class="icon">✉️</div><div class="title">Your canvas is empty</div>
      <div class="desc">Drag blocks from the left panel to start building your email template.</div>
    </div>` + dropZoneHTML(0);
    return;
  }
  let html = dropZoneHTML(0);
  state.blocks.forEach((block, i) => {
    const sel = state.selectedBlockId === block.id ? 'selected' : '';
    html += `<div class="block-wrap ${sel}" id="bw-${block.id}"
      onclick="selectBlock('${block.id}',event)" draggable="true"
      ondragstart="onBlockDragStart(event,'${block.id}')" ondragend="onBlockDragEnd(event)">
      <div class="block-actions">
        <button class="block-btn grip" title="Drag">⠿</button>
        <button class="block-btn up" onclick="moveBlock('${block.id}',-1,event)" title="Move up">↑</button>
        <button class="block-btn down" onclick="moveBlock('${block.id}',1,event)" title="Move down">↓</button>
        <button class="block-btn del" onclick="deleteBlock('${block.id}',event)" title="Delete">✕</button>
      </div>${renderBlockPreview(block)}</div>${dropZoneHTML(i + 1)}`;
  });
  canvas.innerHTML = html;
}

function dropZoneHTML(pos) {
  return `<div class="drop-zone" data-pos="${pos}" ondragover="dzOver(event)" ondragleave="dzLeave(event)" ondrop="dzDrop(event,${pos})"></div>`;
}

function renderBlockPreview(block) {
  const c = block.content;
  const hv = s => highlightVars(s || '');
  switch (block.type) {
    case 'header': return `<table width="100%" cellpadding="0" cellspacing="0" style="background:${c.backgroundColor || '#1a1a2e'}"><tr><td style="padding:14px 28px"><span style="color:#fff;font-size:18px;font-weight:700;font-family:sans-serif">${hv(c.logoText || 'Logo')}</span></td></tr></table>`;
    case 'hero': return `<table width="100%" cellpadding="0" cellspacing="0" style="background:${c.backgroundColor || '#16213e'}"><tr><td style="padding:44px 36px;text-align:center"><h1 style="color:${c.textColor || '#fff'};font-size:28px;font-weight:700;margin:0 0 10px;font-family:sans-serif">${hv(c.headline)}</h1><p style="color:${c.textColor || '#fff'};opacity:0.7;font-size:14px;margin:0 0 24px;font-family:sans-serif">${hv(c.subheadline)}</p><a style="display:inline-block;background:${c.buttonColor || '#e94560'};color:#fff;padding:11px 28px;border-radius:4px;text-decoration:none;font-weight:600;font-family:sans-serif;font-size:13px">${hv(c.buttonText)}</a></td></tr></table>`;
    case 'text': return `<table width="100%" cellpadding="0" cellspacing="0" style="background:${c.backgroundColor || '#fff'}"><tr><td style="padding:${c.padding || '40'}px;color:${c.textColor || '#333'};font-size:14px;line-height:1.7;font-family:sans-serif;white-space:pre-wrap">${hv(c.body)}</td></tr></table>`;
    case 'button': return `<table width="100%" cellpadding="0" cellspacing="0" style="background:${c.backgroundColor || '#fff'}"><tr><td style="padding:24px;text-align:center"><a style="display:inline-block;background:${c.buttonColor || '#e94560'};color:${c.textColor || '#fff'};padding:12px 36px;border-radius:${c.borderRadius || '4'}px;text-decoration:none;font-weight:700;font-family:sans-serif;font-size:14px">${hv(c.text)}</a></td></tr></table>`;
    case 'image': return `<table width="100%" cellpadding="0" cellspacing="0" style="background:${c.backgroundColor || '#fff'}"><tr><td style="padding:0;text-align:center">${c.renderMode === 'bg' ? `<div style="background-image:url(${c.src});background-size:cover;background-position:center;height:200px"></div>` : `<img src="${c.src || ''}" alt="${c.alt || ''}" style="max-width:100%;height:auto;display:block;margin:0 auto" onerror="this.outerHTML='<div style=\\'background:#e8e8f0;height:140px;display:flex;align-items:center;justify-content:center;color:#999;font-size:13px;font-family:sans-serif\\'>🖼️ ${c.alt || 'Image'}</div>'">`}</td></tr></table>`;
    case 'divider': return `<table width="100%" cellpadding="0" cellspacing="0" style="background:#fff"><tr><td style="padding:${c.padding || '20'}px 40px"><hr style="border:none;border-top:${c.thickness || '1'}px solid ${c.color || '#e0e0e0'};margin:0"/></td></tr></table>`;
    case 'spacer': return `<div style="height:${c.height || '32'}px;background:${c.backgroundColor || '#fff'}"></div>`;
    case 'footer': return `<table width="100%" cellpadding="0" cellspacing="0" style="background:${c.backgroundColor || '#1a1a2e'}"><tr><td style="padding:24px 36px;text-align:center"><p style="color:#fff;font-weight:600;font-size:13px;margin:0 0 4px;font-family:sans-serif">${hv(c.companyName)}</p><p style="color:${c.textColor || '#aaa'};font-size:11px;margin:0 0 6px;font-family:sans-serif;line-height:1.5">${hv(c.footerText)}</p><p style="margin:0;font-size:10px"><a style="color:#e94560;text-decoration:none;font-family:sans-serif">Unsubscribe</a></p></td></tr></table>`;
    default: return `<div style="padding:16px;background:#f0f0f0;color:#999;text-align:center;font-family:sans-serif">${block.type}</div>`;
  }
}

function highlightVars(text) {
  if (!text) return '';
  return String(text).replace(/\{([a-zA-Z]\w*)\}/g, '<span style="background:rgba(124,92,191,0.18);color:#7c5cbf;border-radius:3px;padding:1px 4px;font-family:monospace;font-size:0.85em">{$1}</span>');
}

// ── SELECTION ──
function selectBlock(id, e) {
  if (e) e.stopPropagation();
  state.selectedBlockId = id;
  renderCanvas();
  buildInspector(id);
}

// ── BLOCK MANAGEMENT ──
function addBlock(type, atIndex) {
  const block = createBlock(type);
  if (atIndex !== undefined) state.blocks.splice(atIndex, 0, block);
  else state.blocks.push(block);
  markDirty(); renderCanvas(); selectBlock(block.id);
}

function deleteBlock(id, e) {
  if (e) e.stopPropagation();
  state.blocks = state.blocks.filter(b => b.id !== id);
  if (state.selectedBlockId === id) { state.selectedBlockId = null; showEmptyInspector(); }
  markDirty(); renderCanvas();
}

function moveBlock(id, dir, e) {
  if (e) e.stopPropagation();
  const idx = state.blocks.findIndex(b => b.id === id);
  const nIdx = idx + dir;
  if (idx < 0 || nIdx < 0 || nIdx >= state.blocks.length) return;
  [state.blocks[idx], state.blocks[nIdx]] = [state.blocks[nIdx], state.blocks[idx]];
  markDirty(); renderCanvas(); selectBlock(id);
}

// ── DRAG & DROP ──

// Activate drag mode on the canvas — expands drop zones to be visible
function activateCanvasDrag() {
  const canvas = document.getElementById('email-canvas');
  if (canvas) canvas.classList.add('drag-active');
}
function deactivateCanvasDrag() {
  const canvas = document.getElementById('email-canvas');
  if (canvas) canvas.classList.remove('drag-active');
  document.querySelectorAll('.drop-zone.active').forEach(z => z.classList.remove('active'));
  document.querySelectorAll('.block-wrap.dragging').forEach(el => el.classList.remove('dragging'));
}

// Palette drag start
function onPaletteDragStart(e) {
  state.dragPaletteType = e.currentTarget.dataset.type;
  state.dragSourceId = null;
  e.dataTransfer.effectAllowed = 'copy';
  e.dataTransfer.setData('text/plain', 'palette-block');
  activateCanvasDrag();
}

// Block reorder drag start
function onBlockDragStart(e, id) {
  state.dragSourceId = id;
  state.dragPaletteType = null;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', 'reorder-block');
  activateCanvasDrag();
  setTimeout(() => {
    const el = document.getElementById('bw-' + id);
    if (el) el.classList.add('dragging');
  }, 0);
}

// Block drag end (cleanup)
function onBlockDragEnd() {
  deactivateCanvasDrag();
}

// Drop zone handlers
function dzOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = state.dragPaletteType ? 'copy' : 'move';
  e.currentTarget.classList.add('active');
}
function dzLeave(e) {
  e.currentTarget.classList.remove('active');
}
function dzDrop(e, pos) {
  e.preventDefault();
  e.stopPropagation();
  deactivateCanvasDrag();
  if (state.dragPaletteType) {
    addBlock(state.dragPaletteType, pos);
    state.dragPaletteType = null;
  } else if (state.dragSourceId) {
    const fromIdx = state.blocks.findIndex(b => b.id === state.dragSourceId);
    if (fromIdx < 0) return;
    const block = state.blocks.splice(fromIdx, 1)[0];
    state.blocks.splice(fromIdx < pos ? pos - 1 : pos, 0, block);
    state.dragSourceId = null;
    markDirty(); renderCanvas(); selectBlock(block.id);
  }
}

// Canvas-level drop handler (for empty canvas or missed drop zones)
function canvasDragOver(e) {
  if (state.dragPaletteType || state.dragSourceId) {
    e.preventDefault();
    e.dataTransfer.dropEffect = state.dragPaletteType ? 'copy' : 'move';
  }
}
function canvasDrop(e) {
  e.preventDefault();
  deactivateCanvasDrag();
  if (state.dragPaletteType) {
    addBlock(state.dragPaletteType, state.blocks.length);
    state.dragPaletteType = null;
  }
}

// Global cleanup — if drag ends outside the canvas
document.addEventListener('dragend', () => {
  deactivateCanvasDrag();
  state.dragPaletteType = null;
  state.dragSourceId = null;
});

// Variable drag into input fields
function onVarDragStart(e) {
  e.dataTransfer.setData('text/plain', e.currentTarget.dataset.var);
  e.dataTransfer.effectAllowed = 'copy';
}

// ── VIEW MODE TOGGLE ──
function setViewMode(mode) {
  state.viewMode = mode;
  document.querySelectorAll('.view-toggle-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  const canvasArea = document.getElementById('canvas-area');
  const htmlWrap = document.getElementById('html-editor-wrap');
  if (mode === 'html') {
    canvasArea.style.display = 'none';
    htmlWrap.style.display = 'flex';
    document.getElementById('html-editor').value = generateEmailHTML(state.blocks);
  } else {
    canvasArea.style.display = 'flex';
    htmlWrap.style.display = 'none';
  }
}

function setDeviceWidth(w, btn) {
  state.canvasWidth = w;
  document.querySelectorAll('.device-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('email-canvas').style.width = w + 'px';
}
