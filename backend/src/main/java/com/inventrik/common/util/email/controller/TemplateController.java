package com.inventrik.common.util.email.controller;

import com.inventrik.common.util.email.model.EmailTemplate;
import com.inventrik.common.util.email.service.EmailTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * REST API controller for email template CRUD operations.
 * Ported from server.js — all endpoints are tenant-scoped.
 */
@RestController
@RequestMapping("/api/templates")
@CrossOrigin(origins = "*")
public class TemplateController {

    @Autowired
    private EmailTemplateService service;

    // GET /api/templates?tenantId=1
    @GetMapping
    public ResponseEntity<Map<String, Object>> list(
            @RequestParam(defaultValue = "1") Integer tenantId) {

        List<EmailTemplate> templates = service.listByTenant(tenantId);

        List<Map<String, Object>> summaries = new ArrayList<>();
        for (EmailTemplate t : templates) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", t.getId().getId());
            item.put("tenantId", t.getId().getTenantId());
            item.put("name", t.getName() != null ? t.getName() : "");
            item.put("subject", t.getSubject() != null ? t.getSubject() : "");
            item.put("type", t.getType() != null ? t.getType() : "");
            item.put("status", t.getStatus() != null ? t.getStatus() : "");
            item.put("updatedAt", t.getModified() != null ? t.getModified().getTime() : null);
            summaries.add(item);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("templates", summaries);
        return ResponseEntity.ok(response);
    }

    // GET /api/templates/{id}?tenantId=1
    @GetMapping("/{id}")
    public ResponseEntity<?> get(
            @PathVariable Integer id,
            @RequestParam(defaultValue = "1") Integer tenantId) {

        Optional<EmailTemplate> opt = service.getTemplate(id, tenantId);
        if (!opt.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        EmailTemplate t = opt.get();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", t.getId().getId());
        result.put("tenantId", t.getId().getTenantId());
        result.put("name", t.getName());
        result.put("subject", t.getSubject());
        result.put("body", t.getBody());
        result.put("params", t.getParams());
        result.put("description", t.getDescription());
        result.put("type", t.getType());
        result.put("status", t.getStatus());
        result.put("createdAt", t.getCreated());
        result.put("createdBy", t.getCreatedBy());
        result.put("updatedAt", t.getModified());
        result.put("modifiedBy", t.getModifiedBy());

        return ResponseEntity.ok(result);
    }

    // POST /api/templates?tenantId=1
    @PostMapping
    public ResponseEntity<Map<String, Object>> save(
            @RequestBody EmailTemplate template,
            @RequestParam(defaultValue = "1") Integer tenantId,
            @RequestParam(defaultValue = "system") String user) {

        EmailTemplate saved = service.saveTemplate(template, tenantId, user);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("id", saved.getId().getId());
        response.put("tenantId", saved.getId().getTenantId());
        response.put("updatedAt", saved.getModified().getTime());
        return ResponseEntity.ok(response);
    }

    // PUT /api/templates/{id}?tenantId=1
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable Integer id,
            @RequestBody EmailTemplate template,
            @RequestParam(defaultValue = "1") Integer tenantId,
            @RequestParam(defaultValue = "system") String user) {

        try {
            EmailTemplate saved = service.update(id, tenantId, template, user);
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("success", true);
            response.put("id", saved.getId().getId());
            response.put("tenantId", saved.getId().getTenantId());
            response.put("updatedAt", saved.getModified().getTime());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new LinkedHashMap<>();
            error.put("success", false);
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // DELETE /api/templates/{id}?tenantId=1
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(
            @PathVariable Integer id,
            @RequestParam(defaultValue = "1") Integer tenantId) {

        try {
            service.delete(id, tenantId);
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new LinkedHashMap<>();
            error.put("success", false);
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // GET /api/templates/{id}/preview?tenantId=1&firstName=John&...
    @GetMapping(value = "/{id}/preview", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> preview(
            @PathVariable Integer id,
            @RequestParam(defaultValue = "1") Integer tenantId,
            @RequestParam Map<String, String> allParams) {

        Optional<EmailTemplate> opt = service.getTemplate(id, tenantId);
        if (!opt.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        // Remove known query params, keep only variable values
        allParams.remove("tenantId");

        String body = opt.get().getBody();
        if (body == null || body.isEmpty()) {
            return ResponseEntity.ok("No HTML body generated yet.");
        }

        String rendered = service.fillVariables(body, allParams);
        return ResponseEntity.ok(rendered);
    }
}
