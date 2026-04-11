<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MailForge — Email Template Editor</title>
  <meta name="description" content="Drag-and-drop email template editor with variable support and responsive HTML generation.">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/resources/css/styles.css">

  <!-- ═══════════════════════════════════════════════════════
       THEME SWITCHING
       ═══════════════════════════════════════════════════════
       To switch themes: Comment out ONE section and uncomment the OTHER.
       Only ONE theme should be active at a time.
  ═══════════════════════════════════════════════════════ -->

  <!-- ── LIGHT THEME (uncomment to activate) ── -->
  <!--
  <style id="theme-light">
    :root {
      --bg: #f0f2f5;
      --surface: #ffffff;
      --surface2: #f8f9fa;
      --surface3: #eef0f3;
      --surface4: #e4e7ec;
      --border: #d1d5db;
      --border-glow: rgba(79, 70, 229, 0.2);
      --accent: #e94560;
      --accent-hover: #d63851;
      --accent2: #6d5cbf;
      --accent2-glow: rgba(109, 92, 191, 0.2);
      --accent3: #3b82f6;
      --text: #1f2937;
      --text2: #6b7280;
      --text3: #9ca3af;
      --success: #10b981;
      --warning: #f59e0b;
      --sidebar-w: 272px;
      --inspector-w: 296px;
      --topbar-h: 54px;
      --radius: 8px;
      --font: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .logo span { background: linear-gradient(135deg, var(--accent) 0%, var(--accent2) 100%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
    #canvas-area { background: #e8ecf1; background-image: radial-gradient(circle, rgba(180,180,200,0.3) 1px, transparent 1px); background-size: 20px 20px; }
    #canvas-area::-webkit-scrollbar-track { background: rgba(200,200,220,0.3); }
    #canvas-area::-webkit-scrollbar-thumb { background: #b0b5c0; border: 2px solid #e8ecf1; }
    #canvas-area::-webkit-scrollbar-thumb:hover { background: #8a90a0; }
    #email-canvas { box-shadow: 0 4px 40px rgba(0,0,0,0.1), 0 0 0 1px rgba(0,0,0,0.05); }
    #html-editor-wrap { background: #f8f9fa; }
    #html-editor { background: #fafbfc; color: #374151; }
    .palette-item:hover { border-color: var(--accent2); background: #f0edff; }
    .var-chip:hover { background: var(--accent2); color: #fff; }
    .block-btn.grip { background: rgba(109, 92, 191, 0.85); }
    .block-btn.up, .block-btn.down { background: rgba(30, 30, 60, 0.7); color: #eee; }
    .block-btn.del { background: rgba(233, 69, 96, 0.85); }
    .canvas-empty .icon { opacity: 0.35; }
    .canvas-empty .title { color: #555; }
    .canvas-empty .desc { color: #777; }
    #toast { background: #fff; border: 1px solid var(--border); color: var(--text); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }
    #toast.success { border-color: var(--success); color: var(--success); }
    #toast.error { border-color: var(--accent); color: var(--accent); }
    .modal { background: #fff; border: 1px solid var(--border); box-shadow: 0 20px 60px rgba(0,0,0,0.15); }
  </style>
  -->

  <!-- ── DARK THEME (active) ── -->
  <style id="theme-dark">
    :root {
      --bg: #0a0a1a;
      --surface: #111125;
      --surface2: #181832;
      --surface3: #1f1f40;
      --surface4: #28284a;
      --border: #2a2a50;
      --border-glow: rgba(124,92,191,0.25);
      --accent: #e94560;
      --accent-hover: #d63851;
      --accent2: #7c5cbf;
      --accent2-glow: rgba(124,92,191,0.3);
      --accent3: #4facfe;
      --text: #e8e8f8;
      --text2: #9898c0;
      --text3: #5a5a80;
      --success: #2ed573;
      --warning: #ffa502;
      --sidebar-w: 272px;
      --inspector-w: 296px;
      --topbar-h: 54px;
      --radius: 8px;
      --font: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
  </style>

</head>
<body>

<!-- ══════════ TOP BAR ══════════ -->
<div id="topbar">
  <div class="logo">Mail<span>Forge</span></div>
  <div class="topbar-sep"></div>
  <div style="flex:1"></div>
  <div class="topbar-actions">
    <div class="view-toggle">
      <button class="view-toggle-btn active" data-mode="edit" onclick="setViewMode('edit')">&#9998; Editor</button>
      <button class="view-toggle-btn" data-mode="html" onclick="setViewMode('html')">&#128292; HTML</button>
    </div>
    <div id="save-indicator"><div class="dot"></div><span>Ready</span></div>
    <button class="btn" onclick="showPreviewModal()">&#128065; Preview</button>
    <button class="btn btn-primary" onclick="saveTemplate()">&#128190; Save</button>
  </div>
</div>

<!-- ══════════ WORKSPACE ══════════ -->
<div id="workspace">

  <!-- ── LEFT SIDEBAR ── -->
  <div id="sidebar">
    <div class="sidebar-tabs">
      <div class="sidebar-tab active" onclick="switchTab('blocks',this)">Blocks</div>
      <div class="sidebar-tab" onclick="switchTab('templates',this)">Templates</div>
      <div class="sidebar-tab" onclick="switchTab('vars',this)">Variables</div>
    </div>
    <div class="sidebar-body">

      <!-- Blocks Tab -->
      <div id="tab-blocks">
        <div class="palette-section">Layout</div>
        <div class="palette-item" draggable="true" data-type="header" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#127991;</span>
          <div><div class="palette-name">Header</div><div class="palette-desc">Logo / brand bar</div></div>
        </div>
        <div class="palette-item" draggable="true" data-type="hero" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#127775;</span>
          <div><div class="palette-name">Hero</div><div class="palette-desc">Headline + CTA button</div></div>
        </div>
        <div class="palette-item" draggable="true" data-type="footer" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#128315;</span>
          <div><div class="palette-name">Footer</div><div class="palette-desc">Company info + unsubscribe</div></div>
        </div>

        <div class="palette-section">Content</div>
        <div class="palette-item" draggable="true" data-type="text" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#128221;</span>
          <div><div class="palette-name">Text Block</div><div class="palette-desc">Paragraph content</div></div>
        </div>
        <div class="palette-item" draggable="true" data-type="button" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#128280;</span>
          <div><div class="palette-name">Button</div><div class="palette-desc">Call-to-action link</div></div>
        </div>
        <div class="palette-item" draggable="true" data-type="image" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#128444;</span>
          <div><div class="palette-name">Image</div><div class="palette-desc">Full-width image</div></div>
        </div>

        <div class="palette-section">Structure</div>
        <div class="palette-item" draggable="true" data-type="divider" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#10134;</span>
          <div><div class="palette-name">Divider</div><div class="palette-desc">Horizontal line</div></div>
        </div>
        <div class="palette-item" draggable="true" data-type="spacer" ondragstart="onPaletteDragStart(event)">
          <span class="palette-icon">&#8597;&#65039;</span>
          <div><div class="palette-name">Spacer</div><div class="palette-desc">Vertical spacing</div></div>
        </div>
      </div>

      <!-- Templates Tab -->
      <div id="tab-templates" style="display:none">
        <div class="palette-section">Saved Templates</div>
        <div id="tpl-list"><p style="color:var(--text3);font-size:11px;padding:6px">Click to load templates…</p></div>
      </div>

      <!-- Variables Tab -->
      <div id="tab-vars" style="display:none">
        <div class="palette-section">Dynamic Variables</div>
        <p style="color:var(--text3);font-size:11px;padding:4px 2px 10px;line-height:1.6">
          <strong>Drag</strong> a variable into any text field in the inspector, or <strong>click</strong> to copy.
        </p>
        <div id="var-list"></div>
      </div>

    </div>
  </div>

  <!-- ── CANVAS (Visual Editor) ── -->
  <div id="canvas-area">
    <div class="device-toggle">
      <button class="device-btn active" onclick="setDeviceWidth(620,this)" title="Desktop">&#128421;</button>
      <button class="device-btn" onclick="setDeviceWidth(375,this)" title="Mobile">&#128241;</button>
    </div>
    <div id="email-canvas" ondragover="canvasDragOver(event)" ondrop="canvasDrop(event)">
      <div class="canvas-empty">
        <div class="icon">&#9993;&#65039;</div>
        <div class="title">Your canvas is empty</div>
        <div class="desc">Drag blocks from the left panel to start building your email template.</div>
      </div>
    </div>
  </div>

  <!-- ── HTML CODE EDITOR ── -->
  <div id="html-editor-wrap">
    <div id="html-editor-toolbar">
      <span class="label">&#128196; RAW HTML</span>
      <div style="flex:1"></div>
      <button class="btn" onclick="copyHTML()" style="font-size:10px">&#128203; Copy HTML</button>
    </div>
    <textarea id="html-editor" spellcheck="false" placeholder="HTML will appear here when you add blocks in the Editor view…"></textarea>
  </div>

  <!-- ── RIGHT INSPECTOR ── -->
  <div id="inspector">
    <div id="inspector-head">
      <h3>Properties</h3>
      <span id="type-badge" class="type-badge" style="display:none"></span>
    </div>
    <div id="inspector-body">
      <div id="inspector-empty" class="inspector-empty">
        <div class="icon">&#127912;</div>
        <p>Select a block on the canvas to edit its properties.</p>
      </div>
      <div id="inspector-fields" style="display:none"></div>
    </div>
  </div>

</div>

<!-- TOAST -->
<div id="toast"></div>

<!-- Template ID from server -->
<script>
  var TEMPLATE_ID = '${templateId}';
  var TENANT_ID = '${tenantId}' || '1';
</script>

<!-- SCRIPTS -->
<script src="${pageContext.request.contextPath}/resources/js/editor.js"></script>
<script src="${pageContext.request.contextPath}/resources/js/editor-ui.js"></script>
</body>
</html>
