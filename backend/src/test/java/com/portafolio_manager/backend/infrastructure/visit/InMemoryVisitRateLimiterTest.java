package com.portafolio_manager.backend.infrastructure.visit;

import org.junit.jupiter.api.Test;

import java.nio.file.Path;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class InMemoryVisitRateLimiterTest {

    private static final int MAX = 3;

    private final MutableClock clock = new MutableClock(Instant.parse("2026-12-01T10:00:00Z"));
    private final InMemoryVisitRateLimiter limiter = new InMemoryVisitRateLimiter(
            new VisitProperties(Path.of("none.mmdb"), Duration.ofMinutes(30), MAX, Duration.ofMinutes(1)), clock);

    @Test
    void shouldAllowUpToTheLimitWithinTheWindow() {
        assertThat(IntStream.range(0, MAX).allMatch(i -> limiter.tryAcquire("190.25.14.77"))).isTrue();

        assertThat(limiter.tryAcquire("190.25.14.77")).isFalse();
        assertThat(limiter.tryAcquire("190.25.14.77")).isFalse();
    }

    @Test
    void shouldKeepEachAddressApart() {
        IntStream.range(0, MAX).forEach(i -> limiter.tryAcquire("190.25.14.77"));

        assertThat(limiter.tryAcquire("190.25.14.78")).isTrue();
    }

    @Test
    void shouldAllowAgainWhenTheWindowEnds() {
        IntStream.range(0, MAX + 1).forEach(i -> limiter.tryAcquire("190.25.14.77"));

        clock.advance(Duration.ofSeconds(59));
        assertThat(limiter.tryAcquire("190.25.14.77")).isFalse();

        clock.advance(Duration.ofSeconds(1));
        assertThat(limiter.tryAcquire("190.25.14.77")).isTrue();
    }

    @Test
    void shouldForgetTheFinishedWindowsWhenThereAreTooManyClients() {
        IntStream.rangeClosed(0, InMemoryVisitRateLimiter.PRUNE_THRESHOLD).forEach(i -> limiter.tryAcquire("10.0.0." + i));
        assertThat(limiter.trackedClients()).isEqualTo(InMemoryVisitRateLimiter.PRUNE_THRESHOLD + 1);

        clock.advance(Duration.ofMinutes(1));
        limiter.tryAcquire("190.25.14.77");

        assertThat(limiter.trackedClients()).isEqualTo(1);
    }

    @Test
    void shouldNotLetConcurrentVisitsOfOneAddressPassTheLimit() throws Exception {
        InMemoryVisitRateLimiter wide = new InMemoryVisitRateLimiter(
                new VisitProperties(Path.of("none.mmdb"), Duration.ofMinutes(30), 100, Duration.ofMinutes(1)), clock);
        AtomicInteger allowed = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService pool = Executors.newFixedThreadPool(16);
        try {
            Future<?>[] tasks = IntStream.range(0, 16).mapToObj(t -> pool.submit(() -> {
                start.await();
                for (int i = 0; i < 50; i++) {
                    if (wide.tryAcquire("190.25.14.77")) {
                        allowed.incrementAndGet();
                    }
                }
                return null;
            })).toArray(Future[]::new);
            start.countDown();
            for (Future<?> task : tasks) {
                task.get(10, TimeUnit.SECONDS);
            }
        } finally {
            pool.shutdownNow();
        }

        // 800 attempts at once: exactly the limit gets through, no more and no less.
        assertThat(allowed).hasValue(100);
    }

    @Test
    void shouldRejectAnInvalidLimit() {
        assertThatThrownBy(() -> new VisitProperties(Path.of("none.mmdb"), Duration.ofMinutes(30), 0, Duration.ofMinutes(1)))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("VISIT_RATE_LIMIT_MAX");
        assertThatThrownBy(() -> new VisitProperties(Path.of("none.mmdb"), Duration.ofMinutes(30), 60, Duration.ZERO))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("VISIT_RATE_LIMIT_WINDOW");
    }

    private static final class MutableClock extends Clock {

        private volatile Instant now;

        MutableClock(Instant now) {
            this.now = now;
        }

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }
}
