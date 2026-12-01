package com.portafolio_manager.backend.application.service.audit;

import com.portafolio_manager.backend.application.port.in.audit.RecordAuditEventUseCase;
import com.portafolio_manager.backend.application.port.out.audit.AuditLogRepositoryPort;
import com.portafolio_manager.backend.application.port.out.user.UserRepositoryPort;
import com.portafolio_manager.backend.domain.audit.AuditEntry;
import com.portafolio_manager.backend.domain.audit.AuditEvent;
import com.portafolio_manager.backend.domain.user.User;

import java.time.Clock;

public class RecordAuditEventService implements RecordAuditEventUseCase {

    private final AuditLogRepositoryPort auditLog;
    private final UserRepositoryPort userRepository;
    private final Clock clock;

    public RecordAuditEventService(AuditLogRepositoryPort auditLog, UserRepositoryPort userRepository, Clock clock) {
        this.auditLog = auditLog;
        this.userRepository = userRepository;
        this.clock = clock;
    }

    @Override
    public Void execute(AuditEvent event) {
        String email = event.actorEmail() == null ? null : User.normalizeEmail(event.actorEmail());
        // A login knows the address, not the account: a failed attempt on a real account is linked to it.
        Long userId = event.userId() != null || email == null
                ? event.userId()
                : userRepository.findByEmail(email).map(User::id).orElse(null);

        auditLog.append(new AuditEntry(
                null,
                clock.instant(),
                userId,
                email,
                event.action(),
                event.targetType(),
                event.targetId(),
                event.targetName(),
                event.ip()
        ));
        return null;
    }
}
