-- Short summary shown in the landing presentation (HU033). Optional: existing profiles keep working.
ALTER TABLE profiles ADD COLUMN summary VARCHAR(200);
