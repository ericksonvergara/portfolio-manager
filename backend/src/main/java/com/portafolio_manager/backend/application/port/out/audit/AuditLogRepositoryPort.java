package com.portafolio_manager.backend.application.port.out.audit;

import com.portafolio_manager.backend.application.port.out.PersistencePort;
import com.portafolio_manager.backend.domain.audit.AuditEntry;
import com.portafolio_manager.backend.domain.audit.AuditPage;
import com.portafolio_manager.backend.domain.audit.AuditQuery;

/**
 * The audit trail. It is only appended to: there is no update or delete.
 */
public interface AuditLogRepositoryPort extends PersistencePort {

    /**
     * Appends an entry (its id is ignored). A failure is logged, never thrown: the operation being audited
     * has already happened, and the user must not see it fail because of its record.
     */
    void append(AuditEntry entry);

    AuditPage findPage(AuditQuery query);
}
