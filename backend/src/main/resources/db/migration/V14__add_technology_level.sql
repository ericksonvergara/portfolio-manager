-- How well the owner masters each technology (HU036). Optional: existing technologies keep no level.
ALTER TABLE technologies
    ADD COLUMN level VARCHAR(20)
        CONSTRAINT technologies_level_check CHECK (level IN ('BASIC', 'INTERMEDIATE', 'ADVANCED'));
