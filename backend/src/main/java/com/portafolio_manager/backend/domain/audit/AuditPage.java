package com.portafolio_manager.backend.domain.audit;

import java.util.List;
import java.util.Objects;

public record AuditPage(List<AuditEntry> items, int page, int size, long totalItems) {

    public AuditPage {
        items = List.copyOf(Objects.requireNonNull(items, "items must not be null"));
    }

    public int totalPages() {
        return (int) ((totalItems + size - 1) / size);
    }
}
