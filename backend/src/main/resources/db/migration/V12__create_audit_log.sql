-- Critical operations of the admin panel (HU024, RF020, RN009). Rows are only inserted: the application
-- never updates or deletes them. user_id is kept null-safe so the trail outlives a deleted user, and
-- actor_email records who it was (or the address tried, for a failed login).
CREATE TABLE audit_log (
    id           BIGSERIAL PRIMARY KEY,
    occurred_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    user_id      BIGINT       REFERENCES users (id) ON DELETE SET NULL,
    actor_email  VARCHAR(150),
    action       VARCHAR(30)  NOT NULL
        CHECK (action IN ('LOGIN_SUCCEEDED', 'LOGIN_FAILED', 'PROJECT_CREATED', 'PROJECT_UPDATED',
                          'PROJECT_DELETED', 'PASSWORD_CHANGED')),
    target_type  VARCHAR(20),
    target_id    BIGINT,
    target_name  VARCHAR(150),
    ip           VARCHAR(45)  NOT NULL
);

-- The admin page lists the newest first, optionally by action.
CREATE INDEX idx_audit_log_occurred_at ON audit_log (occurred_at DESC);
CREATE INDEX idx_audit_log_action ON audit_log (action, occurred_at DESC);
