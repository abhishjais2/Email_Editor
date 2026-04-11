package com.inventrik.common.util.email.service;

import com.inventrik.common.util.email.model.EmailTemplate;
import com.inventrik.common.util.email.model.EmailTemplatePK;
import com.inventrik.common.util.email.repository.EmailTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.Optional;

@Service
public class EmailTemplateService {

    @Autowired
    private EmailTemplateRepository repository;

    public List<EmailTemplate> listByTenant(Integer tenantId) {
        return repository.findByTenantId(tenantId);
    }

    public Optional<EmailTemplate> getTemplate(Integer id, Integer tenantId) {
        return repository.findByIdAndTenantId(id, tenantId);
    }

    @Transactional
    public EmailTemplate create(EmailTemplate template, Integer tenantId, String createdBy) {
        Integer nextId = repository.getNextIdForTenant(tenantId);
        EmailTemplatePK pk = new EmailTemplatePK(nextId, tenantId);
        template.setId(pk);
        template.setCreated(new Date());
        template.setModified(new Date());
        template.setCreatedBy(createdBy);
        template.setModifiedBy(createdBy);
        if (template.getStatus() == null) {
            template.setStatus("ACTIVE");
        }
        return repository.save(template);
    }

    @Transactional
    public EmailTemplate update(Integer id, Integer tenantId, EmailTemplate updated, String modifiedBy) {
        EmailTemplate existing = repository.findByIdAndTenantId(id, tenantId)
                .orElseThrow(() -> new RuntimeException(
                        "Template not found: id=" + id + ", tenantId=" + tenantId));

        if (updated.getName() != null) existing.setName(updated.getName());
        if (updated.getSubject() != null) existing.setSubject(updated.getSubject());
        if (updated.getBody() != null) existing.setBody(updated.getBody());
        if (updated.getParams() != null) existing.setParams(updated.getParams());
        if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
        if (updated.getType() != null) existing.setType(updated.getType());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());

        existing.setModified(new Date());
        existing.setModifiedBy(modifiedBy);

        return repository.save(existing);
    }

    @Transactional
    public void delete(Integer id, Integer tenantId) {
        EmailTemplatePK pk = new EmailTemplatePK(id, tenantId);
        repository.deleteById(pk);
    }

    @Transactional
    public EmailTemplate saveTemplate(EmailTemplate template, Integer tenantId, String user) {
        if (template.getId() != null && template.getId().getId() != null) {
            Optional<EmailTemplate> existing = repository.findByIdAndTenantId(
                    template.getId().getId(), tenantId);
            if (existing.isPresent()) {
                return update(template.getId().getId(), tenantId, template, user);
            }
        }
        return create(template, tenantId, user);
    }

    /**
     * Substitute {variableName} placeholders in HTML body.
     * Ported from server.js fillVars() function.
     */
    public String fillVariables(String html, java.util.Map<String, String> values) {
        if (html == null) return "";
        String result = html;
        for (java.util.Map.Entry<String, String> entry : values.entrySet()) {
            result = result.replace("{" + entry.getKey() + "}", entry.getValue());
        }
        return result;
    }
}
