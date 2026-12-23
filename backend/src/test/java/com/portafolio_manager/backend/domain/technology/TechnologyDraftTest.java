package com.portafolio_manager.backend.domain.technology;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class TechnologyDraftTest {

    @Test
    void shouldTrimTheName() {
        assertThat(new TechnologyDraft("  Spring Boot ", TechnologyCategory.BACKEND, null, 2).name()).isEqualTo("Spring Boot");
    }

    @Test
    void shouldKeepTheOptionalLevel() {
        assertThat(new TechnologyDraft("Java", TechnologyCategory.BACKEND, TechnologyLevel.ADVANCED, 1).level())
                .isEqualTo(TechnologyLevel.ADVANCED);
        assertThat(new TechnologyDraft("Git", TechnologyCategory.TOOLS, null, 2).level()).isNull();
    }

    @Test
    void shouldRejectInvalidData() {
        assertThatThrownBy(() -> new TechnologyDraft(" ", TechnologyCategory.BACKEND, null, 1))
                .isInstanceOf(InvalidTechnologyException.class);
        assertThatThrownBy(() -> new TechnologyDraft("x".repeat(51), TechnologyCategory.BACKEND, null, 1))
                .isInstanceOf(InvalidTechnologyException.class);
        assertThatThrownBy(() -> new TechnologyDraft("Java", TechnologyCategory.BACKEND, null, -1))
                .isInstanceOf(InvalidTechnologyException.class);
    }
}
