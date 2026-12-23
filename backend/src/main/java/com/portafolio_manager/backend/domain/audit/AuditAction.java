package com.portafolio_manager.backend.domain.audit;

/**
 * The critical operations recorded in the audit trail (HU024, RN009).
 */
public enum AuditAction {
    LOGIN_SUCCEEDED,
    LOGIN_FAILED,
    PROJECT_CREATED,
    PROJECT_UPDATED,
    PROJECT_DELETED,
    PASSWORD_CHANGED,
    CV_UPLOADED,
    CV_REMOVED
}
