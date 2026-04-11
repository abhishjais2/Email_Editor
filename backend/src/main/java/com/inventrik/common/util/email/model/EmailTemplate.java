package com.inventrik.common.util.email.model;

import java.io.Serializable;
import java.util.Date;

import javax.persistence.Column;
import javax.persistence.EmbeddedId;
import javax.persistence.Entity;
import javax.persistence.Lob;
import javax.persistence.NamedQuery;
import javax.persistence.Table;
import javax.persistence.Temporal;
import javax.persistence.TemporalType;

/**
 * The persistent class for the email_template database table.
 */
@Entity
@Table(name = "email_template")
@NamedQuery(name = "EmailTemplate.findAll", query = "SELECT e FROM EmailTemplate e")
public class EmailTemplate implements Serializable {

	private static final long serialVersionUID = 1L;

	@EmbeddedId
	private EmailTemplatePK id;

	@Lob
	private String body;

	@Temporal(TemporalType.TIMESTAMP)
	private Date created;

	@Column(name = "created_by")
	private String createdBy;

	private String description;

	@Temporal(TemporalType.TIMESTAMP)
	private Date modified;

	@Column(name = "modified_by")
	private String modifiedBy;

	private String name;

	private String params;

	private String subject;

	private String type;

	private String status;

	public EmailTemplate() {
	}

	public EmailTemplatePK getId() {
		return this.id;
	}

	public void setId(EmailTemplatePK id) {
		this.id = id;
	}

	public String getBody() {
		return this.body;
	}

	public void setBody(String body) {
		this.body = body;
	}

	public Date getCreated() {
		return this.created;
	}

	public void setCreated(Date created) {
		this.created = created;
	}

	public String getCreatedBy() {
		return this.createdBy;
	}

	public void setCreatedBy(String createdBy) {
		this.createdBy = createdBy;
	}

	public String getDescription() {
		return this.description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public Date getModified() {
		return this.modified;
	}

	public void setModified(Date modified) {
		this.modified = modified;
	}

	public String getModifiedBy() {
		return this.modifiedBy;
	}

	public void setModifiedBy(String modifiedBy) {
		this.modifiedBy = modifiedBy;
	}

	public String getName() {
		return this.name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getParams() {
		return this.params;
	}

	public void setParams(String params) {
		this.params = params;
	}

	public String getSubject() {
		return this.subject;
	}

	public void setSubject(String subject) {
		this.subject = subject;
	}

	public String getType() {
		return this.type;
	}

	public void setType(String type) {
		this.type = type;
	}

	public String getStatus() {
		return status;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	@Override
	public String toString() {
		return "EmailTemplate [id=" + id + ", body=" + body + ", created="
				+ created + ", createdBy=" + createdBy + ", description="
				+ description + ", modified=" + modified + ", modifiedBy="
				+ modifiedBy + ", name=" + name + ", params=" + params
				+ ", subject=" + subject + ", type=" + type + "]";
	}
}
