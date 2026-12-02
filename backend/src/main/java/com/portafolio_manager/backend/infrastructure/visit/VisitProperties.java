package com.portafolio_manager.backend.infrastructure.visit;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.nio.file.Path;
import java.time.Duration;
import java.util.Objects;

/**
 * Visit registration settings: where the IP-to-country database lives (HU025), for how long reopening
 * the same page does not count as a new visit (HU027), and how many visits one IP may register per
 * window before it gets 429 (HT015).
 */
@ConfigurationProperties(prefix = "app.visits")
public record VisitProperties(Path geoipDatabase, Duration dedupWindow, int rateLimitMax, Duration rateLimitWindow) {

    public VisitProperties {
        Objects.requireNonNull(geoipDatabase, "app.visits.geoip-database must not be null");
        Objects.requireNonNull(dedupWindow, "app.visits.dedup-window must not be null");
        Objects.requireNonNull(rateLimitWindow, "app.visits.rate-limit-window must not be null");
        if (dedupWindow.isZero() || dedupWindow.isNegative()) {
            throw new IllegalArgumentException("app.visits.dedup-window (VISIT_DEDUP_WINDOW) must be positive");
        }
        if (rateLimitMax < 1) {
            throw new IllegalArgumentException("app.visits.rate-limit-max (VISIT_RATE_LIMIT_MAX) must be at least 1");
        }
        if (rateLimitWindow.isZero() || rateLimitWindow.isNegative()) {
            throw new IllegalArgumentException("app.visits.rate-limit-window (VISIT_RATE_LIMIT_WINDOW) must be positive");
        }
    }
}
