package com.portafolio_manager.backend.infrastructure.web.technology;

import com.portafolio_manager.backend.domain.technology.Technology;
import com.portafolio_manager.backend.domain.technology.TechnologyCategory;
import com.portafolio_manager.backend.domain.technology.TechnologyLevel;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Tecnología del catálogo")
record TechnologyResponse(
        @Schema(example = "3")
        Long id,

        @Schema(example = "Spring Boot")
        String name,

        @Schema(example = "BACKEND")
        TechnologyCategory category,

        @Schema(description = "Nivel de dominio; puede ser nulo", example = "ADVANCED", nullable = true)
        TechnologyLevel level
) {

    static TechnologyResponse from(Technology technology) {
        return new TechnologyResponse(technology.id(), technology.name(), technology.category(), technology.level());
    }
}
