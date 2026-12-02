package com.portafolio_manager.backend.application.port.in.audit;

import com.portafolio_manager.backend.application.port.in.UseCase;
import com.portafolio_manager.backend.domain.audit.AuditEvent;

/**
 * Records a critical operation in the audit trail (HU024). It never fails the operation being audited.
 */
public interface RecordAuditEventUseCase extends UseCase<AuditEvent, Void> {
}
