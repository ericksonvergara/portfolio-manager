package com.portafolio_manager.backend.application.service.audit;

import com.portafolio_manager.backend.application.port.in.audit.ListAuditEntriesUseCase;
import com.portafolio_manager.backend.application.port.out.audit.AuditLogRepositoryPort;
import com.portafolio_manager.backend.domain.audit.AuditPage;
import com.portafolio_manager.backend.domain.audit.AuditQuery;

public class ListAuditEntriesService implements ListAuditEntriesUseCase {

    private final AuditLogRepositoryPort auditLog;

    public ListAuditEntriesService(AuditLogRepositoryPort auditLog) {
        this.auditLog = auditLog;
    }

    @Override
    public AuditPage execute(AuditQuery query) {
        return auditLog.findPage(query);
    }
}
