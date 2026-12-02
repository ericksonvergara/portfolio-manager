package com.portafolio_manager.backend.infrastructure.visit;

import com.portafolio_manager.backend.application.port.out.visit.VisitRateLimiterPort;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

/**
 * Fixed window per IP, kept in memory (HT015). Unlike the contact limiter it takes no global lock: every
 * visit of the site passes through here, so each IP only locks its own entry of the map. A restart resets
 * the counters, which is acceptable for a single backend instance.
 */
@Component
@EnableConfigurationProperties(VisitProperties.class)
class InMemoryVisitRateLimiter implements VisitRateLimiterPort {

    /** Above this many clients, the finished windows are dropped so the map does not grow forever. */
    static final int PRUNE_THRESHOLD = 10_000;

    private final VisitProperties properties;
    private final Clock clock;
    private final ConcurrentMap<String, Window> windows = new ConcurrentHashMap<>();

    InMemoryVisitRateLimiter(VisitProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;
    }

    @Override
    public boolean tryAcquire(String clientIp) {
        Instant now = clock.instant();
        if (windows.size() > PRUNE_THRESHOLD) {
            windows.values().removeIf(window -> window.isOver(now));
        }

        Window window = windows.compute(clientIp, (ip, current) ->
                current == null || current.isOver(now)
                        ? new Window(now.plus(properties.rateLimitWindow()), 1)
                        : current.plusOne());
        return window.count() <= properties.rateLimitMax();
    }

    int trackedClients() {
        return windows.size();
    }

    /** Immutable, so compute() swaps it atomically: no counter is ever shared between threads. */
    private record Window(Instant end, int count) {

        boolean isOver(Instant now) {
            return !end.isAfter(now);
        }

        Window plusOne() {
            // Saturates: a client that keeps hammering cannot overflow the counter back to a valid value.
            return count == Integer.MAX_VALUE ? this : new Window(end, count + 1);
        }
    }
}
