package com.portafolio_manager.backend.domain.audit;

/**
 * A page of the audit trail, the newest first, optionally of a single action.
 */
public record AuditQuery(AuditAction action, int page, int size) {

    public static final int MAX_SIZE = 100;

    public AuditQuery {
        if (page < 0) {
            throw new InvalidAuditQueryException("page must not be negative");
        }
        if (size < 1 || size > MAX_SIZE) {
            throw new InvalidAuditQueryException("size must be between 1 and " + MAX_SIZE);
        }
    }
}
