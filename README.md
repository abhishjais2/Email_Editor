# MailForge — Drag-and-Drop Email Template Editor

A clean, production-ready email template editor with drag-and-drop blocks, `{variable}` injection, and responsive HTML generation.

---

## Quick Start (Frontend + Dev Server)

```bash
# No dependencies needed — pure Node.js stdlib!
node server.js
```

Open **http://localhost:3000** in your browser.

---

## Features

### Visual Editor
- **Drag-and-drop blocks** from left panel onto canvas
- **8 block types**: Header, Hero, Text, Button, Image, Divider, Spacer, Footer
- **Click any block** → edit properties in the right inspector
- **Reorder blocks** via drag or ↑↓ buttons
- **Delete blocks** with ✕ button or `Delete` key
- **Desktop / Mobile** preview width toggle

### Raw HTML Editor
- Toggle between **Editor** (visual) and **HTML** (raw code)
- Generated HTML is responsive, email-client compatible
- **Copy HTML** button for quick export
- HTML is editable for fine-tuning

### Dynamic Variables
- Use `{variableName}` syntax anywhere in content
- Built-in variables: `{firstName}`, `{lastName}`, `{email}`, `{companyName}`, `{adminName}`, `{confirmationURL}`, `{unsubscribeURL}`, `{supportEmail}`
- **Drag variables** from sidebar → drop into inspector text fields
- **Click to copy** variable syntax
- Variables highlighted in purple on canvas

### Templates
- **Save** templates with name + subject line
- **Load** saved templates from sidebar or modal
- Auto-saves generated HTML + block JSON + parameter list

---

## API Reference (Node.js Dev Server)

| Method   | Endpoint                           | Description                    |
|----------|------------------------------------|--------------------------------|
| `GET`    | `/`                                | Serves the editor UI           |
| `GET`    | `/api/templates`                   | List all saved templates       |
| `GET`    | `/api/templates/:id`               | Load a template by ID          |
| `POST`   | `/api/templates`                   | Create/save a template         |
| `PUT`    | `/api/templates/:id`               | Update existing template       |
| `DELETE` | `/api/templates/:id`               | Delete a template              |
| `GET`    | `/api/templates/:id/preview?key=val` | Preview HTML with filled vars |

---

## Template JSON Structure

```json
{
  "id": "default",
  "name": "Welcome Email",
  "subject": "Welcome to {companyName}!",
  "blocks": [
    {
      "id": "blk-123",
      "type": "hero",
      "content": {
        "headline": "Hello, {firstName}!",
        "subheadline": "Welcome to our platform.",
        "backgroundColor": "#16213e",
        "buttonText": "Get Started",
        "buttonUrl": "{confirmationURL}",
        "buttonColor": "#e94560"
      }
    }
  ],
  "body": "<!DOCTYPE html>...",
  "parameters": ["firstName", "companyName", "confirmationURL"]
}
```

---

## File Structure

```
email-editor/
├── index.html          # Editor HTML shell
├── styles.css          # Design system & all styles
├── editor.js           # Core engine (state, blocks, DnD, canvas)
├── editor-ui.js        # Inspector, HTML generator, modals, UI utils
├── server.js           # Node.js dev server (no dependencies)
├── README.md
├── templates/          # Saved templates (JSON files)
│   └── default.json
└── backend/            # Spring Boot backend scaffold
    ├── pom.xml
    └── src/main/
        ├── java/com/inventrik/emaileditor/
        │   ├── EmailEditorApplication.java
        │   ├── config/WebConfig.java
        │   ├── controller/TemplateController.java
        │   ├── model/EmailTemplate.java
        │   ├── repository/EmailTemplateRepository.java
        │   └── service/EmailTemplateService.java
        └── resources/application.yml
```

---

## Spring Boot Backend

The `backend/` directory contains a full Spring Boot 3.2 scaffold with:

- **Entity**: `EmailTemplate` (id, name, subject, body, jsonStructure, parameters)
- **Repository**: JPA with MySQL
- **Service**: Transactional CRUD
- **Controller**: REST API matching the frontend endpoints
- **Config**: CORS + MySQL connection

### Run the Spring Boot backend:

```bash
cd backend
mvn spring-boot:run
```

Configure MySQL in `application.yml` — change `DB_PASSWORD` env var or edit the file directly.

---

## Keyboard Shortcuts

| Shortcut       | Action           |
|----------------|------------------|
| `Ctrl+S`       | Save template    |
| `Delete`       | Delete selected block |

---

## Block Types

| Block     | Properties                                           |
|-----------|------------------------------------------------------|
| Header    | Logo text, background color                          |
| Hero      | Headline, subheadline, button text/url/color, colors |
| Text      | Body text, padding, background, text color           |
| Button    | Text, URL, border radius, button/text/bg colors      |
| Image     | URL, alt text, link, render mode (img/css bg)        |
| Divider   | Line color, thickness, padding                       |
| Spacer    | Height, background color                             |
| Footer    | Company name, footer text, background, text color    |
