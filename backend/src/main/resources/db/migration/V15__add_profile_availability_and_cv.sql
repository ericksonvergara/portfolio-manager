-- Availability badge and downloadable CV of the profile (HU035).
ALTER TABLE profiles
    ADD COLUMN available BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN cv_url    VARCHAR(500);

-- Every change of the CV is audited (HU035, RN009).
ALTER TABLE audit_log DROP CONSTRAINT audit_log_action_check;
ALTER TABLE audit_log ADD CONSTRAINT audit_log_action_check
    CHECK (action IN ('LOGIN_SUCCEEDED', 'LOGIN_FAILED', 'PROJECT_CREATED', 'PROJECT_UPDATED',
                      'PROJECT_DELETED', 'PASSWORD_CHANGED', 'CV_UPLOADED', 'CV_REMOVED'));
