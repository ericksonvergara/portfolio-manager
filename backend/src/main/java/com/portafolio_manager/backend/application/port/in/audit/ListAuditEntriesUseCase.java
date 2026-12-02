package com.portafolio_manager.backend.application.port.in.audit;

import com.portafolio_manager.backend.application.port.in.UseCase;
import com.portafolio_manager.backend.domain.audit.AuditPage;
import com.portafolio_manager.backend.domain.audit.AuditQuery;

/**
 * A page of the audit trail, the newest first (HU024).
 */
public interface ListAuditEntriesUseCase extends UseCase<AuditQuery, AuditPage> {
}
