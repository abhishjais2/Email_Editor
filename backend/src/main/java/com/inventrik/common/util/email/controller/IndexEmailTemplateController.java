package com.inventrik.common.util.email.controller;

import com.inventrik.common.util.email.model.EmailTemplate;
import com.inventrik.common.util.email.service.EmailTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import javax.servlet.http.HttpSession;
import java.util.Optional;

/**
 * Controller to serve the email template editor JSP page.
 * URL: /emaileditor.html?templateId=2
 */
@Controller
public class IndexEmailTemplateController {

    @Autowired
    private EmailTemplateService emailTemplateService;

    /**
     * Load the editor with an existing template.
     * URL: /emaileditor.html?templateId=2&tenantId=1
     */
    @GetMapping("/emaileditor.html")
    public String getTemplate(
            @RequestParam(required = false) Integer templateId,
            @RequestParam(defaultValue = "1") Integer tenantId,
            Model model,
            HttpSession session) {

        if (templateId != null) {
            Optional<EmailTemplate> opt = emailTemplateService.getTemplate(templateId, tenantId);
            if (opt.isPresent()) {
                EmailTemplate emailTemplate = opt.get();
                model.addAttribute("t", "1");
                model.addAttribute("templateId", emailTemplate.getId().getId());
                model.addAttribute("emailTemplate", emailTemplate);
                model.addAttribute("tenantId", tenantId);
            } else {
                // Template not found — load empty editor
                model.addAttribute("t", "0");
                model.addAttribute("templateId", "");
                model.addAttribute("tenantId", tenantId);
            }
        } else {
            // No templateId — load empty editor
            model.addAttribute("t", "0");
            model.addAttribute("templateId", "");
            model.addAttribute("tenantId", tenantId);
        }

        return "emaileditor/editor";
    }

    /**
     * Redirect root to the editor page.
     */
    @GetMapping("/")
    public String redirectToEditor() {
        return "redirect:/emaileditor.html";
    }
}
