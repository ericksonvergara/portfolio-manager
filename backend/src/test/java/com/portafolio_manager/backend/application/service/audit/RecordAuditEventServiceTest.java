package com.portafolio_manager.backend.application.service.audit;

import com.portafolio_manager.backend.application.port.out.audit.AuditLogRepositoryPort;
import com.portafolio_manager.backend.application.port.out.user.UserRepositoryPort;
import com.portafolio_manager.backend.domain.audit.AuditAction;
import com.portafolio_manager.backend.domain.audit.AuditEntry;
import com.portafolio_manager.backend.domain.audit.AuditQuery;
import com.portafolio_manager.backend.domain.audit.AuditPage;
import com.portafolio_manager.backend.domain.audit.AuditEvent;
import com.portafolio_manager.backend.domain.user.Role;
import com.portafolio_manager.backend.domain.user.User;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class RecordAuditEventServiceTest {

    private static final Instant NOW = Instant.parse("2026-11-30T17:05:00Z");

    private final AuditLogRepositoryPort auditLog = mock(AuditLogRepositoryPort.class);
    private final UserRepositoryPort userRepository = mock(UserRepositoryPort.class);
    private final RecordAuditEventService service =
            new RecordAuditEventService(auditLog, userRepository, Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    void shouldRecordAnOperationOnAProject() {
        service.execute(AuditEvent.onProject(
                AuditAction.PROJECT_UPDATED, 1L, "Admin@Example.com", 7L, "Sistema ERP", "190.25.14.77"));

        verify(auditLog).append(new AuditEntry(null, NOW, 1L, "admin@example.com", AuditAction.PROJECT_UPDATED,
                AuditEvent.PROJECT, 7L, "Sistema ERP", "190.25.14.77"));
        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldLinkALoginToTheAccountOfItsEmail() {
        when(userRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(
                new User(1L, "Admin", "admin@example.com", "hash", Set.of(Role.ADMIN), true, null)));

        service.execute(AuditEvent.of(AuditAction.LOGIN_FAILED, null, " Admin@Example.com ", "203.0.113.9"));

        verify(auditLog).append(new AuditEntry(null, NOW, 1L, "admin@example.com", AuditAction.LOGIN_FAILED,
                null, null, null, "203.0.113.9"));
    }

    @Test
    void shouldRecordAFailedLoginForAnUnknownEmailWithoutAccount() {
        when(userRepository.findByEmail("nadie@example.com")).thenReturn(Optional.empty());

        service.execute(AuditEvent.of(AuditAction.LOGIN_FAILED, null, "nadie@example.com", "203.0.113.9"));

        verify(auditLog).append(new AuditEntry(null, NOW, null, "nadie@example.com", AuditAction.LOGIN_FAILED,
                null, null, null, "203.0.113.9"));
    }

    @Test
    void shouldRecordAnEventWithoutEmailAsIs() {
        service.execute(AuditEvent.of(AuditAction.LOGIN_FAILED, null, null, "203.0.113.9"));

        verify(auditLog).append(new AuditEntry(null, NOW, null, null, AuditAction.LOGIN_FAILED,
                null, null, null, "203.0.113.9"));
        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldListThePageThatWasAskedFor() {
        AuditQuery query = new AuditQuery(AuditAction.LOGIN_FAILED, 1, 20);
        AuditPage page = new AuditPage(List.of(), 1, 20, 21);
        when(auditLog.findPage(query)).thenReturn(page);

        assertThat(new ListAuditEntriesService(auditLog).execute(query)).isSameAs(page);
    }
}
