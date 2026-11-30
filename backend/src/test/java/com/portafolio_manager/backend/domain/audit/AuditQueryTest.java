package com.portafolio_manager.backend.domain.audit;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AuditQueryTest {

    @Test
    void shouldAcceptPagesOfOneToOneHundredEntries() {
        assertThat(new AuditQuery(null, 0, 1).size()).isEqualTo(1);
        assertThat(new AuditQuery(AuditAction.LOGIN_FAILED, 3, 100).page()).isEqualTo(3);
    }

    @Test
    void shouldRejectAnInvalidPage() {
        assertThatThrownBy(() -> new AuditQuery(null, -1, 20))
                .isInstanceOf(InvalidAuditQueryException.class)
                .hasMessage("page must not be negative");
        assertThatThrownBy(() -> new AuditQuery(null, 0, 0)).hasMessage("size must be between 1 and 100");
        assertThatThrownBy(() -> new AuditQuery(null, 0, 101)).hasMessage("size must be between 1 and 100");
    }

    @Test
    void shouldCountThePages() {
        assertThat(new AuditPage(List.of(), 0, 20, 0).totalPages()).isZero();
        assertThat(new AuditPage(List.of(), 0, 20, 20).totalPages()).isEqualTo(1);
        assertThat(new AuditPage(List.of(), 0, 20, 21).totalPages()).isEqualTo(2);
    }
}
