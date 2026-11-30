package com.portafolio_manager.backend.infrastructure.web.admin.audit;

import com.portafolio_manager.backend.domain.audit.AuditPage;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Página de la auditoría, de la operación más reciente a la más antigua")
record AuditPageResponse(
        List<AuditEntryResponse> items,
        @Schema(example = "0", description = "Página actual, desde 0") int page,
        @Schema(example = "20") int size,
        @Schema(example = "134") long totalItems,
        @Schema(example = "7") int totalPages
) {

    static AuditPageResponse from(AuditPage page) {
        return new AuditPageResponse(
                page.items().stream().map(AuditEntryResponse::from).toList(),
                page.page(),
                page.size(),
                page.totalItems(),
                page.totalPages()
        );
    }
}
