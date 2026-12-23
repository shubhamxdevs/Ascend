-- New account tables keep the old personal workspace separate and untouched.
CREATE SCHEMA IF NOT EXISTS ascend;
CREATE TABLE IF NOT EXISTS ascend.users (
  id uuid PRIMARY KEY,
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS ascend.sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES ascend.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_by_user ON ascend.sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_by_expiry ON ascend.sessions(expires_at);

CREATE TABLE IF NOT EXISTS ascend.user_profile (
  user_id uuid PRIMARY KEY REFERENCES ascend.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  dark boolean NOT NULL,
  version integer NOT NULL CHECK (version >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ascend.user_subjects (
  user_id uuid NOT NULL REFERENCES ascend.users(id) ON DELETE CASCADE,
  id text NOT NULL,
  PRIMARY KEY(user_id, id),
  name text NOT NULL,
  position integer NOT NULL
);

CREATE TABLE IF NOT EXISTS ascend.user_lessons (
  user_id uuid NOT NULL REFERENCES ascend.users(id) ON DELETE CASCADE,
  id text NOT NULL,
  PRIMARY KEY(user_id, id),
  subject_id text NOT NULL,
  FOREIGN KEY(user_id, subject_id) REFERENCES ascend.user_subjects(user_id, id),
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

CREATE TABLE IF NOT EXISTS ascend.user_progress (
  user_id uuid NOT NULL REFERENCES ascend.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL,
  PRIMARY KEY(user_id, lesson_id),
  FOREIGN KEY(user_id, lesson_id) REFERENCES ascend.user_lessons(user_id,id) ON DELETE CASCADE,
  draft text,
  saved boolean,
  note text,
  done boolean,
  due date,
  step integer CHECK (step BETWEEN 0 AND 5),
  attempt integer CHECK (attempt BETWEEN 0 AND 2),
  seen bigint
);

CREATE TABLE IF NOT EXISTS ascend.user_activity (
  user_id uuid NOT NULL REFERENCES ascend.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  PRIMARY KEY(user_id, day),
  actions bigint NOT NULL CHECK (actions >= 0)
);

CREATE INDEX IF NOT EXISTS user_progress_due ON ascend.user_progress(user_id, due) WHERE due IS NOT NULL;
CREATE INDEX IF NOT EXISTS user_lessons_by_subject ON ascend.user_lessons(user_id, subject_id, position);

-- One call is one transaction. NULL expected_version is reserved for initial setup.
-- The version guard locks the profile row before making any other changes.
CREATE OR REPLACE FUNCTION ascend.save_account(owner_key uuid, expected_version integer, payload jsonb)
RETURNS boolean LANGUAGE plpgsql AS $save$
BEGIN
  IF expected_version IS NULL THEN
    INSERT INTO ascend.user_profile (user_id, name, dark, version)
    VALUES (owner_key, payload->>'name', (payload->>'dark')::boolean, 0)
    ON CONFLICT (user_id) DO NOTHING;
  ELSE
    UPDATE ascend.user_profile
       SET name = payload->>'name', dark = (payload->>'dark')::boolean,
           version = version + 1, updated_at = now()
     WHERE user_id = owner_key AND version = expected_version;
  END IF;
  IF NOT FOUND THEN RETURN false; END IF;

  -- Upsert parents first. Only rewrite rows whose contents changed.
  INSERT INTO ascend.user_subjects AS current_row (user_id, id, name, position)
  SELECT owner_key, s->>'id', s->>'name', pos
    FROM jsonb_array_elements(payload->'subjects') WITH ORDINALITY AS x(s, pos)
  ON CONFLICT (user_id, id) DO UPDATE SET name = excluded.name, position = excluded.position
  WHERE current_row IS DISTINCT FROM excluded;

  INSERT INTO ascend.user_lessons AS current_row
    (user_id, id, subject_id, module, title, level, body, example, task, answer, quiz, link, position)
  SELECT owner_key, l->>'id', l->>'subject', l->>'group', l->>'title', l->>'level', l->>'body',
         l->>'example', l->>'task', l->>'answer', l->'quiz', l->>'link', pos
    FROM jsonb_array_elements(payload->'lessons') WITH ORDINALITY AS x(l, pos)
  ON CONFLICT (user_id, id) DO UPDATE SET
    subject_id = excluded.subject_id, module = excluded.module,
    title = excluded.title, level = excluded.level, body = excluded.body,
    example = excluded.example, task = excluded.task, answer = excluded.answer,
    quiz = excluded.quiz, link = excluded.link, position = excluded.position
  WHERE current_row IS DISTINCT FROM excluded;

  -- Move retained lessons before removing their former subjects.
  DELETE FROM ascend.user_lessons AS old
   WHERE old.user_id = owner_key AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(payload->'lessons') l WHERE l->>'id' = old.id);
  DELETE FROM ascend.user_subjects AS old
   WHERE old.user_id = owner_key AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(payload->'subjects') s WHERE s->>'id' = old.id);

  INSERT INTO ascend.user_progress AS current_row
    (user_id, lesson_id, draft, saved, note, done, due, step, attempt, seen)
  SELECT owner_key, key, value->>'draft', (value->>'saved')::boolean, value->>'note',
         (value->>'done')::boolean, (value->>'due')::date, (value->>'step')::int,
         (value->>'attempt')::int, (value->>'seen')::bigint
    FROM jsonb_each(payload->'marks')
  ON CONFLICT (user_id, lesson_id) DO UPDATE SET
    draft = excluded.draft, saved = excluded.saved, note = excluded.note,
    done = excluded.done, due = excluded.due, step = excluded.step,
    attempt = excluded.attempt, seen = excluded.seen
  WHERE current_row IS DISTINCT FROM excluded;
  DELETE FROM ascend.user_progress WHERE user_id = owner_key AND NOT ((payload->'marks') ? lesson_id);

  INSERT INTO ascend.user_activity AS current_row (user_id, day, actions)
  SELECT owner_key, key::date, value::bigint FROM jsonb_each_text(payload->'activity')
  ON CONFLICT (user_id, day) DO UPDATE SET actions = excluded.actions
  WHERE current_row IS DISTINCT FROM excluded;
  DELETE FROM ascend.user_activity WHERE user_id = owner_key AND NOT ((payload->'activity') ? to_char(day, 'YYYY-MM-DD'));

  RETURN true;
END;
$save$;
