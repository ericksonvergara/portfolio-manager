package com.portafolio_manager.backend.domain.audit;

import java.util.Objects;

/**
 * An operation to record (HU024): who (user id and/or email), what, on which element and from where.
 * The user id may be unknown, for example on a login: it is then looked up by email.
 */
public record AuditEvent(
        AuditAction action,
        Long userId,
        String actorEmail,
        String targetType,
        Long targetId,
        String targetName,
        String ip
) {

    public static final String PROJECT = "PROJECT";
    public static final String USER = "USER";
    public static final String CV = "CV";

    public AuditEvent {
        Objects.requireNonNull(action, "action must not be null");
        Objects.requireNonNull(ip, "ip must not be null");
    }

    /** An operation by the user, with no other element affected. */
    public static AuditEvent of(AuditAction action, Long userId, String actorEmail, String ip) {
        return new AuditEvent(action, userId, actorEmail, null, null, null, ip);
    }

    /** An operation by the user on a project. */
    public static AuditEvent onProject(
            AuditAction action, Long userId, String actorEmail, Long projectId, String projectName, String ip) {
        return new AuditEvent(action, userId, actorEmail, PROJECT, projectId, projectName, ip);
    }

    /** A change of the downloadable CV (HU035), with the name of the uploaded file if there is one. */
    public static AuditEvent onCv(AuditAction action, Long userId, String actorEmail, String fileName, String ip) {
        return new AuditEvent(action, userId, actorEmail, CV, null, fileName, ip);
    }
}
