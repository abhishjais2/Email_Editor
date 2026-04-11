package com.inventrik.common.util.email.model;

import java.io.Serializable;

import javax.persistence.Column;
import javax.persistence.Embeddable;

/**
 * The primary key class for the email_template database table.
 */
@Embeddable
public class EmailTemplatePK implements Serializable {

	private static final long serialVersionUID = 1L;

	private Integer id;

	@Column(name = "tenant_id")
	private Integer tenantId;

	public EmailTemplatePK() {
	}

	public EmailTemplatePK(Integer id, Integer tenantId) {
		this.id = id;
		this.tenantId = tenantId;
	}

	public Integer getId() {
		return this.id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public Integer getTenantId() {
		return this.tenantId;
	}

	public void setTenantId(Integer tenantId) {
		this.tenantId = tenantId;
	}

	public boolean equals(Object other) {
		if (this == other) {
			return true;
		}
		if (!(other instanceof EmailTemplatePK)) {
			return false;
		}
		EmailTemplatePK castOther = (EmailTemplatePK) other;
		return (this.id == castOther.id)
				&& (this.tenantId == castOther.tenantId);
	}

	public int hashCode() {
		final Integer prime = 31;
		Integer hash = 17;
		hash = hash * prime + this.id;
		hash = hash * prime + this.tenantId;
		return hash;
	}
}
