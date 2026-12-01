package com.portafolio_manager.backend.application.port.out.visit;

/**
 * Limits how many visits the same client can register in a time window (HT015): a flood of requests from
 * one address must not fill the table nor take the database connections from the rest of the site.
 */
public interface VisitRateLimiterPort {

    /** Counts one more visit for the client; false if it is over the limit. */
    boolean tryAcquire(String clientIp);
}
