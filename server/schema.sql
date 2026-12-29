CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS readings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot TEXT NOT NULL CHECK (slot IN ('morning','breakfast','lunch','dinner')),
  value INTEGER NOT NULL CHECK (value BETWEEN 40 AND 600),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, reading_date, slot)
);

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS age SMALLINT CHECK (age BETWEEN 1 AND 120),
  ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('Woman','Man','Nonbinary','Another gender','Prefer not to say')),
  ADD COLUMN IF NOT EXISTS city VARCHAR(60);
