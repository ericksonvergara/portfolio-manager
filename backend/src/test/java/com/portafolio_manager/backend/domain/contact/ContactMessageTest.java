package com.portafolio_manager.backend.domain.contact;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ContactMessageTest {

    private static final Instant RECEIVED = Instant.parse("2026-12-01T10:00:00Z");

    @Test
    void shouldBeUnreadUntilItHasAReadDate() {
        assertThat(message(null).read()).isFalse();
        assertThat(message(RECEIVED.plusSeconds(60)).read()).isTrue();
    }

    @Test
    void shouldRequireItsData() {
        assertThatThrownBy(() -> new ContactMessage(1L, "Ana", "ana@example.com", "Hola", null, null))
                .isInstanceOf(NullPointerException.class)
                .hasMessage("receivedAt must not be null");
    }

    private static ContactMessage message(Instant readAt) {
        return new ContactMessage(1L, "Ana", "ana@example.com", "Hola", RECEIVED, readAt);
    }
}
