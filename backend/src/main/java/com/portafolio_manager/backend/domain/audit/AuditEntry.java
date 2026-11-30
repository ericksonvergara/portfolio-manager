package com.portafolio_manager.backend.domain.audit;

import java.time.Instant;
import java.util.Objects;

/**
 * A recorded operation, as the audit page shows it (RF020: date, user and IP).
 */
public record AuditEntry(
        Long id,
        Instant occurredAt,
        Long userId,
        String actorEmail,
        AuditAction action,
        String targetType,
        Long targetId,
        String targetName,
        String ip
) {

    public AuditEntry {
        Objects.requireNonNull(occurredAt, "occurredAt must not be null");
        Objects.requireNonNull(action, "action must not be null");
        Objects.requireNonNull(ip, "ip must not be null");
    }
}
