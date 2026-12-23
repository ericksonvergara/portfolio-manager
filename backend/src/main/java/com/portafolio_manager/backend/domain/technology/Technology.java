package com.portafolio_manager.backend.domain.technology;

import java.util.Objects;

/**
 * A technology of the catalog. The level (HU036) is optional; inside a project it is not needed.
 */
public record Technology(Long id, String name, TechnologyCategory category, TechnologyLevel level) {

    public Technology {
        Objects.requireNonNull(id, "id must not be null");
        Objects.requireNonNull(name, "name must not be null");
        Objects.requireNonNull(category, "category must not be null");
    }

    /** A technology without a level, as the projects reference it. */
    public Technology(Long id, String name, TechnologyCategory category) {
        this(id, name, category, null);
    }
}
