package com.inventrik.common.util.email.repository;

import com.inventrik.common.util.email.model.EmailTemplate;
import com.inventrik.common.util.email.model.EmailTemplatePK;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmailTemplateRepository extends JpaRepository<EmailTemplate, EmailTemplatePK> {

    @Query("SELECT e FROM EmailTemplate e WHERE e.id.tenantId = :tenantId ORDER BY e.modified DESC")
    List<EmailTemplate> findByTenantId(@Param("tenantId") Integer tenantId);

    @Query("SELECT e FROM EmailTemplate e WHERE e.id.id = :id AND e.id.tenantId = :tenantId")
    Optional<EmailTemplate> findByIdAndTenantId(@Param("id") Integer id, @Param("tenantId") Integer tenantId);

    @Query("SELECT COALESCE(MAX(e.id.id), 0) + 1 FROM EmailTemplate e WHERE e.id.tenantId = :tenantId")
    Integer getNextIdForTenant(@Param("tenantId") Integer tenantId);
}
