-- Year the career of the portfolio owner started: the years of experience are calculated from it (HU034).
-- Optional; the upper bound (the current year) is checked by the application.
ALTER TABLE profiles
    ADD COLUMN career_start_year INTEGER CHECK (career_start_year >= 1950);
