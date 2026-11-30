package com.portafolio_manager.backend.infrastructure.web.admin.audit;

import com.portafolio_manager.backend.domain.audit.AuditAction;
import com.portafolio_manager.backend.domain.audit.AuditEntry;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;

@Schema(description = "Operación registrada en la auditoría")
record AuditEntryResponse(
        @Schema(example = "42") Long id,
        @Schema(example = "2026-11-30T17:05:00Z") Instant occurredAt,
        @Schema(example = "1", nullable = true, description = "Nulo si el correo no es de ningún usuario")
        Long userId,
        @Schema(example = "admin@example.com", nullable = true,
                description = "Usuario que la hizo, o el correo intentado en un login fallido")
        String actorEmail,
        @Schema(example = "PROJECT_UPDATED") AuditAction action,
        @Schema(example = "PROJECT", nullable = true) String targetType,
        @Schema(example = "7", nullable = true) Long targetId,
        @Schema(example = "Sistema ERP", nullable = true, description = "Nombre en el momento de la operación")
        String targetName,
        @Schema(example = "190.25.14.77") String ip
) {

    static AuditEntryResponse from(AuditEntry entry) {
        return new AuditEntryResponse(
                entry.id(),
                entry.occurredAt(),
                entry.userId(),
                entry.actorEmail(),
                entry.action(),
                entry.targetType(),
                entry.targetId(),
                entry.targetName(),
                entry.ip()
        );
    }
}
