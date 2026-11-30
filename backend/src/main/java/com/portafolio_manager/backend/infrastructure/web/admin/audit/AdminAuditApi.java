package com.portafolio_manager.backend.infrastructure.web.admin.audit;

import com.portafolio_manager.backend.domain.audit.AuditAction;
import com.portafolio_manager.backend.infrastructure.web.ApiErrorResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

/**
 * OpenAPI documentation of the audit trail, kept apart from the controller logic.
 */
@Tag(name = "Administración - Auditoría", description = "Operaciones críticas registradas (requiere rol ADMIN)")
@ApiResponse(responseCode = "401", description = "Sin token o con un token inválido",
        content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
@ApiResponse(responseCode = "403", description = "El usuario no es administrador",
        content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
interface AdminAuditApi {

    @Operation(
            summary = "Consultar la auditoría",
            description = "Inicios de sesión (también los fallidos), creación, edición y eliminación de proyectos y "
                    + "cambios de contraseña, con fecha, usuario e IP. Solo lectura: no se puede editar ni borrar."
    )
    @ApiResponse(responseCode = "200", description = "Página de la auditoría")
    @ApiResponse(responseCode = "400", description = "Página, tamaño u operación inválidos",
            content = @Content(schema = @Schema(implementation = ApiErrorResponse.class)))
    AuditPageResponse listEntries(
            @Parameter(description = "Solo esta operación (opcional)", example = "LOGIN_FAILED") AuditAction action,
            @Parameter(description = "Página, desde 0", example = "0") int page,
            @Parameter(description = "Elementos por página, de 1 a 100", example = "20") int size
    );
}
