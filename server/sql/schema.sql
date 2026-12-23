-- A private study workspace. Keep these tables in their own schema.
CREATE SCHEMA IF NOT EXISTS ascend;

CREATE TABLE IF NOT EXISTS ascend.profile (
  id smallint PRIMARY KEY CHECK (id = 1),
  name text NOT NULL,
  dark boolean NOT NULL,
  version integer NOT NULL CHECK (version >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ascend.subjects (
  id text PRIMARY KEY,
  name text NOT NULL,
  position integer NOT NULL
);

CREATE TABLE IF NOT EXISTS ascend.lessons (
  id text PRIMARY KEY,
  subject_id text NOT NULL REFERENCES ascend.subjects(id),
  module text NOT NULL,
  title text NOT NULL,
  level text NOT NULL CHECK (level IN ('Beginner','Intermediate','Advanced')),
  body text NOT NULL,
  example text NOT NULL,
  task text NOT NULL,
  answer text NOT NULL,
  quiz jsonb,
  link text,
  position integer NOT NULL
);

CREATE TABLE IF NOT EXISTS ascend.progress (
  lesson_id text PRIMARY KEY REFERENCES ascend.lessons(id) ON DELETE CASCADE,
  draft text,
  saved boolean,
  note text,
  done boolean,
  due date,
  step integer CHECK (step BETWEEN 0 AND 5),
  attempt integer CHECK (attempt BETWEEN 0 AND 2),
  seen bigint
);

CREATE TABLE IF NOT EXISTS ascend.activity (
  day date PRIMARY KEY,
  actions bigint NOT NULL CHECK (actions >= 0)
);

CREATE INDEX IF NOT EXISTS progress_due ON ascend.progress(due) WHERE due IS NOT NULL;
CREATE INDEX IF NOT EXISTS lessons_by_subject ON ascend.lessons(subject_id, position);
