package com.inventrik.emaileditor.controller;

import com.inventrik.emaileditor.model.EmailTemplate;
import com.inventrik.emaileditor.service.EmailTemplateService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/templates")
@CrossOrigin(origins = "${app.cors.allowed-origins:*}")
@RequiredArgsConstructor
public class TemplateController {

    private final EmailTemplateService service;

    /**
     * GET /api/templates — List all templates (summary only)
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<EmailTemplate> templates = service.listAll();
        List<Map<String, Object>> summaries = templates.stream().map(t -> Map.<String, Object>of(
                "id", t.getId(),
                "name", t.getName(),
                "subject", t.getSubject() != null ? t.getSubject() : "",
                "updatedAt", t.getUpdatedAt().toString()
        )).toList();
        return ResponseEntity.ok(Map.of("templates", summaries));
    }

    /**
     * GET /api/templates/{id} — Load full template
     */
    @GetMapping("/{id}")
    public ResponseEntity<EmailTemplate> get(@PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    /**
     * POST /api/templates — Create new template
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody EmailTemplate template) {
        EmailTemplate saved = service.create(template);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "id", saved.getId(),
                "updatedAt", saved.getUpdatedAt().toString()
        ));
    }

    /**
     * PUT /api/templates/{id} — Update existing template
     */
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @RequestBody EmailTemplate template) {
        EmailTemplate saved = service.update(id, template);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "id", saved.getId(),
                "updatedAt", saved.getUpdatedAt().toString()
        ));
    }

    /**
     * DELETE /api/templates/{id} — Delete template
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
