package com.inventrik.emaileditor.service;

import com.inventrik.emaileditor.model.EmailTemplate;
import com.inventrik.emaileditor.repository.EmailTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EmailTemplateService {

    private final EmailTemplateRepository repository;

    public List<EmailTemplate> listAll() {
        return repository.findAllByOrderByUpdatedAtDesc();
    }

    public EmailTemplate getById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Template not found: " + id));
    }

    @Transactional
    public EmailTemplate create(EmailTemplate template) {
        template.setId(null); // ensure new
        return repository.save(template);
    }

    @Transactional
    public EmailTemplate update(Long id, EmailTemplate template) {
        EmailTemplate existing = getById(id);
        existing.setName(template.getName());
        existing.setSubject(template.getSubject());
        existing.setBody(template.getBody());
        existing.setJsonStructure(template.getJsonStructure());
        existing.setParameters(template.getParameters());
        return repository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }
}
