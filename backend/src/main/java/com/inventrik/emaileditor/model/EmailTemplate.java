package com.inventrik.emaileditor.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Email template entity.
 *
 * - name / subject: human-readable metadata
 * - body: the fully generated HTML email (ready to send)
 * - jsonStructure: the block-based editor state (JSON array of blocks)
 * - parameters: extracted variable names found in the template (e.g. "firstName", "confirmationURL")
 */
@Entity
@Table(name = "email_templates")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EmailTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(length = 500)
    private String subject;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String body;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String jsonStructure;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "template_parameters", joinColumns = @JoinColumn(name = "template_id"))
    @Column(name = "parameter_name")
    private List<String> parameters = new ArrayList<>();

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
