// ═══════════════════════════════════════════════════
// MAILFORGE — Inspector, HTML Generator & UI
// ═══════════════════════════════════════════════════

// ── INSPECTOR ──
function showEmptyInspector() {
  document.getElementById('inspector-empty').style.display = 'flex';
  document.getElementById('inspector-fields').style.display = 'none';
  document.getElementById('type-badge').style.display = 'none';
}

function buildInspector(id) {
  const block = state.blocks.find(b => b.id === id);
  if (!block) return showEmptyInspector();
  document.getElementById('inspector-empty').style.display = 'none';
  document.getElementById('inspector-fields').style.display = 'block';
  document.getElementById('type-badge').style.display = 'inline';
  document.getElementById('type-badge').textContent = block.type;
  const container = document.getElementById('inspector-fields');
  container.innerHTML = buildFieldsHTML(block);
  // Bind change events
  container.querySelectorAll('[data-field]').forEach(el => {
    const handler = () => updateField(id, el.dataset.field, el.type === 'checkbox' ? el.checked : el.value);
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });
  // Support variable drop into text inputs
  container.querySelectorAll('input[type="text"], textarea').forEach(el => {
    el.addEventListener('dragover', e => { e.preventDefault(); el.style.borderColor = 'var(--accent2)'; });
    el.addEventListener('dragleave', () => { el.style.borderColor = ''; });
    el.addEventListener('drop', e => {
      e.preventDefault(); el.style.borderColor = '';
      const varText = e.dataTransfer.getData('text/plain');
      if (varText && varText.startsWith('{')) {
        const pos = el.selectionStart || el.value.length;
        el.value = el.value.slice(0, pos) + varText + el.value.slice(pos);
        el.dispatchEvent(new Event('input'));
        el.focus();
      }
    });
  });
}

function buildFieldsHTML(block) {
  const c = block.content;
  const chips = VARIABLES.slice(0, 5).map(v => `<span class="ph-chip" onclick="insertVar(event,'{${v.key}}')">{${v.key}}</span>`).join('');
  const ph = `<div class="ph-row"><span style="color:var(--text3);font-size:9px">Insert:</span>${chips}</div>`;
  switch (block.type) {
    case 'header': return sec('Header') + fi('Logo / Company', 'logoText', c.logoText) + ph + cf('Background', 'backgroundColor', c.backgroundColor);
    case 'hero': return sec('Hero Block') + fi('Headline', 'headline', c.headline) + ph + fi('Subheadline', 'subheadline', c.subheadline) + fi('Button Text', 'buttonText', c.buttonText) + fi('Button URL', 'buttonUrl', c.buttonUrl) + ph + cf('Background', 'backgroundColor', c.backgroundColor) + cf('Text Color', 'textColor', c.textColor) + cf('Button Color', 'buttonColor', c.buttonColor);
    case 'text': return sec('Text Block') + ta('Body', 'body', c.body) + ph + fi('Padding (px)', 'padding', c.padding) + cf('Background', 'backgroundColor', c.backgroundColor) + cf('Text Color', 'textColor', c.textColor);
    case 'button': return sec('Button') + fi('Button Text', 'text', c.text) + fi('URL', 'url', c.url) + ph + fi('Border Radius (px)', 'borderRadius', c.borderRadius) + cf('Background', 'backgroundColor', c.backgroundColor) + cf('Button Color', 'buttonColor', c.buttonColor) + cf('Text Color', 'textColor', c.textColor);
    case 'image': return sec('Image') + fi('Image URL', 'src', c.src) + ph + fi('Alt Text', 'alt', c.alt) + fi('Link URL', 'link', c.link) + `<div class="fg"><label class="fl">Render Mode</label><select class="fs" data-field="renderMode"><option value="img" ${c.renderMode === 'img' ? 'selected' : ''}>IMG Tag</option><option value="bg" ${c.renderMode === 'bg' ? 'selected' : ''}>CSS Background</option></select></div>` + cf('Background', 'backgroundColor', c.backgroundColor);
    case 'divider': return sec('Divider') + cf('Line Color', 'color', c.color) + fi('Thickness (px)', 'thickness', c.thickness) + fi('Padding (px)', 'padding', c.padding);
    case 'spacer': return sec('Spacer') + fi('Height (px)', 'height', c.height) + cf('Background', 'backgroundColor', c.backgroundColor);
    case 'footer': return sec('Footer') + fi('Company Name', 'companyName', c.companyName) + ph + ta('Footer Text', 'footerText', c.footerText) + cf('Background', 'backgroundColor', c.backgroundColor) + cf('Text Color', 'textColor', c.textColor);
    default: return '<p style="color:var(--text3);font-size:11px;padding:12px 4px">No configurable properties.</p>';
  }
}

// Field helpers
function sec(t) { return `<div class="section-head"><div class="section-title">${t}</div></div>`; }
function fi(label, key, val) { return `<div class="fg"><label class="fl">${label}</label><input class="fi" type="text" data-field="${key}" value="${esc(val)}"/></div>`; }
function ta(label, key, val) { return `<div class="fg"><label class="fl">${label}</label><textarea class="ft" data-field="${key}">${esc(val)}</textarea></div>`; }
function cf(label, key, val) {
  const v = val || '#ffffff';
  return `<div class="fg"><label class="fl">${label}</label><div class="color-row"><input class="fc" type="color" data-field="${key}" value="${v}"/><input class="fi" type="text" data-field="${key}" value="${esc(v)}" style="flex:1"/></div></div>`;
}
function esc(v) { return String(v || '').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }

function updateField(id, field, value) {
  const block = state.blocks.find(b => b.id === id);
  if (!block) return;
  block.content[field] = value;
  markDirty();
  // Re-render just the block preview
  const bw = document.getElementById('bw-' + id);
  if (bw) {
    const actions = bw.querySelector('.block-actions').outerHTML;
    bw.innerHTML = actions + renderBlockPreview(block);
  }
}

function insertVar(e, v) {
  e.stopPropagation();
  const inputs = document.querySelectorAll('#inspector-fields input[type="text"], #inspector-fields textarea');
  let target = document.activeElement;
  if (!target || !target.closest('#inspector-fields')) target = inputs[0];
  if (!target) return;
  const s = target.selectionStart || 0;
  target.value = target.value.slice(0, s) + v + target.value.slice(target.selectionEnd || s);
  target.dispatchEvent(new Event('input'));
  target.focus();
  target.setSelectionRange(s + v.length, s + v.length);
}

// ── HTML EMAIL GENERATOR ──
function generateEmailHTML(blocks) {
  const bodyHTML = blocks.map(block => {
    const c = block.content;
    const f = s => String(s || '');
    switch (block.type) {
      case 'header':
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.backgroundColor || '#1a1a2e'}"><tr><td style="padding:20px 40px"><span style="color:#ffffff;font-size:22px;font-weight:bold;font-family:Arial,sans-serif">${f(c.logoText)}</span></td></tr></table>`;
      case 'hero':
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.backgroundColor || '#16213e'}"><tr><td style="padding:52px 40px;text-align:center"><h1 style="color:${c.textColor || '#fff'};font-size:32px;font-weight:bold;margin:0 0 14px;font-family:Arial,sans-serif">${f(c.headline)}</h1><p style="color:${c.textColor || '#fff'};font-size:16px;margin:0 0 28px;opacity:0.8;font-family:Arial,sans-serif">${f(c.subheadline)}</p><a href="${f(c.buttonUrl)}" style="display:inline-block;background:${c.buttonColor || '#e94560'};color:#ffffff;padding:14px 36px;border-radius:4px;text-decoration:none;font-weight:bold;font-family:Arial,sans-serif;font-size:15px">${f(c.buttonText)}</a></td></tr></table>`;
      case 'text':
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.backgroundColor || '#fff'}"><tr><td style="padding:${c.padding || '40'}px;color:${c.textColor || '#333'};font-size:15px;line-height:1.7;font-family:Arial,sans-serif">${f(c.body).replace(/\n/g, '<br>')}</td></tr></table>`;
      case 'button':
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.backgroundColor || '#fff'}"><tr><td style="padding:28px;text-align:center"><a href="${f(c.url)}" style="display:inline-block;background:${c.buttonColor || '#e94560'};color:${c.textColor || '#fff'};padding:14px 44px;border-radius:${c.borderRadius || '4'}px;text-decoration:none;font-weight:bold;font-family:Arial,sans-serif;font-size:15px">${f(c.text)}</a></td></tr></table>`;
      case 'image':
        const imgTag = c.renderMode === 'bg'
          ? `<div style="background-image:url('${f(c.src)}');background-size:cover;background-position:center;height:200px"></div>`
          : `<img src="${f(c.src)}" alt="${f(c.alt)}" style="max-width:100%;height:auto;display:block;margin:0 auto" />`;
        const wrap = c.link ? `<a href="${f(c.link)}" target="_blank">${imgTag}</a>` : imgTag;
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.backgroundColor || '#fff'}"><tr><td style="padding:0">${wrap}</td></tr></table>`;
      case 'divider':
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:${c.padding || '20'}px 40px"><hr style="border:none;border-top:${c.thickness || '1'}px solid ${c.color || '#e0e0e0'};margin:0" /></td></tr></table>`;
      case 'spacer':
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="height:${c.height || '32'}px;background:${c.backgroundColor || '#ffffff'};font-size:0;line-height:0">&nbsp;</td></tr></table>`;
      case 'footer':
        return `<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${c.backgroundColor || '#1a1a2e'}"><tr><td style="padding:28px 40px;text-align:center"><p style="color:#ffffff;font-weight:bold;font-size:14px;margin:0 0 6px;font-family:Arial,sans-serif">${f(c.companyName)}</p><p style="color:${c.textColor || '#aaa'};font-size:12px;margin:0 0 8px;font-family:Arial,sans-serif;line-height:1.5">${f(c.footerText)}</p><p style="margin:0;font-size:11px"><a href="{unsubscribeURL}" style="color:#e94560;text-decoration:none;font-family:Arial,sans-serif">Unsubscribe</a></p></td></tr></table>`;
      default: return '';
    }
  }).join('\n    ');

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${esc(state.templateSubject || state.templateName)}</title>
  <!--[if mso]><style>table{border-collapse:collapse}td{font-family:Arial,sans-serif}</style><![endif]-->
  <style>
    body { margin:0; padding:0; background:#f4f4f7; -webkit-text-size-adjust:100%; }
    table { border-collapse:collapse; }
    img { -ms-interpolation-mode:bicubic; border:0; outline:0; }
    @media only screen and (max-width:640px) {
      .email-container { width:100% !important; }
      td { padding-left:16px !important; padding-right:16px !important; }
      h1 { font-size:24px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif">
  <center>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f4f7">
      <tr><td style="padding:20px 0">
        <table class="email-container" align="center" width="600" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border-radius:4px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
    ${bodyHTML}
        </table>
      </td></tr>
    </table>
  </center>
</body>
</html>`;
}

// ── SIDEBAR TABS ──
function switchTab(tab, el) {
  document.querySelectorAll('.sidebar-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  ['blocks', 'templates', 'vars'].forEach(t => {
    document.getElementById('tab-' + t).style.display = t === tab ? 'block' : 'none';
  });
  if (tab === 'templates') loadTemplatesList();
}

async function loadTemplatesList() {
  const list = document.getElementById('tpl-list');
  list.innerHTML = '<p style="color:var(--text3);font-size:11px;padding:6px">Loading…</p>';
  const templates = await fetchTemplates();
  if (!templates.length) { list.innerHTML = '<p style="color:var(--text3);font-size:11px;padding:6px">No templates saved.</p>'; return; }
  list.innerHTML = templates.map(t => `<div class="tpl-item" onclick="loadTemplate('${t.id}')"><div class="tpl-name">${t.name || 'Untitled'}</div><div class="tpl-date">${new Date(t.updatedAt).toLocaleString()}</div></div>`).join('');
}

function buildVariablesPanel() {
  document.getElementById('var-list').innerHTML = VARIABLES.map(v =>
    `<span class="var-chip" draggable="true" data-var="{${v.key}}" ondragstart="onVarDragStart(event)" onclick="copyVar('{${v.key}}')" title="Click to copy, drag to insert">{${v.key}}</span>`
  ).join('');
}

function copyVar(v) {
  navigator.clipboard.writeText(v).catch(() => { });
  toast('📋 Copied ' + v, 'success');
}

// ── PREVIEW MODAL ──
function showPreviewModal() {
  const vars = extractVariables(state.blocks);
  if (!vars.length) { toast('No variables found in template', ''); return; }
  const rows = vars.map(k => `<div class="ph-fill-row"><span class="ph-fill-key">{${k}}</span><input class="ph-fill-input" id="pf-${k}" type="text" placeholder="Value for ${k}"/></div>`).join('');
  openModal(`<h2>Preview Email</h2><p>Fill variable values to preview the rendered email.</p><div style="max-height:300px;overflow-y:auto">${rows}</div><div class="modal-footer"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="openPreview()">Open Preview</button></div>`);
}

function openPreview() {
  // Collect variable values BEFORE closing the modal (inputs are inside the modal DOM)
  const replacements = {};
  document.querySelectorAll('.ph-fill-input').forEach(el => {
    const key = el.id.replace('pf-', '');
    if (el.value) replacements[key] = el.value;
  });
  closeModal();
  let html = generateEmailHTML(state.blocks);
  Object.keys(replacements).forEach(key => {
    html = html.replace(new RegExp('\\{' + key + '\\}', 'g'), replacements[key]);
  });
  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
}

function showLoadModal() {
  openModal('<h2>Load Template</h2><p>Loading…</p><div class="modal-footer"><button class="btn" onclick="closeModal()">Cancel</button></div>');
  fetchTemplates().then(templates => {
    const list = templates.length
      ? templates.map(t => `<div class="tpl-item" onclick="loadTemplate('${t.id}');closeModal()"><div class="tpl-name">${t.name}</div><div class="tpl-date">${new Date(t.updatedAt).toLocaleString()}</div></div>`).join('')
      : '<p style="color:var(--text3);font-size:12px">No saved templates.</p>';
    updateModalContent(`<h2>Load Template</h2><p>Select a template to load.</p><div style="max-height:280px;overflow-y:auto">${list}</div><div class="modal-footer"><button class="btn" onclick="closeModal()">Close</button></div>`);
  });
}

// ── MODAL ENGINE ──
function openModal(html) {
  closeModal();
  const bg = document.createElement('div');
  bg.className = 'modal-bg'; bg.id = 'modal-bg';
  bg.onclick = e => { if (e.target === bg) closeModal(); };
  bg.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(bg);
}
function updateModalContent(html) { const m = document.querySelector('.modal'); if (m) m.innerHTML = html; }
function closeModal() { const el = document.getElementById('modal-bg'); if (el) el.remove(); }

// ── UI UTILITIES ──
function setStatus(cls, text) {
  const el = document.getElementById('save-indicator');
  el.className = cls || ''; el.innerHTML = `<div class="dot"></div><span>${text}</span>`;
}
function markDirty() { state.dirty = true; setStatus('dirty', 'Unsaved changes'); }

let toastTimer;
function toast(msg, type) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = type ? `show ${type}` : 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.className = '', 3000);
}

function copyHTML() {
  const html = document.getElementById('html-editor').value;
  navigator.clipboard.writeText(html).then(() => toast('📋 HTML copied to clipboard', 'success')).catch(() => toast('Failed to copy', 'error'));
}
