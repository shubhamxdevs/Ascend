-- One call is one transaction. NULL expected_version is reserved for initial setup.
-- The version guard locks the profile row before making any other changes.
CREATE OR REPLACE FUNCTION ascend.save_workspace(expected_version integer, payload jsonb)
RETURNS boolean LANGUAGE plpgsql AS $save$
BEGIN
  IF expected_version IS NULL THEN
    INSERT INTO ascend.profile (id, name, dark, version)
    VALUES (1, payload->>'name', (payload->>'dark')::boolean, 0)
    ON CONFLICT (id) DO NOTHING;
  ELSE
    UPDATE ascend.profile
       SET name = payload->>'name', dark = (payload->>'dark')::boolean,
           version = version + 1, updated_at = now()
     WHERE id = 1 AND version = expected_version;
  END IF;
  IF NOT FOUND THEN RETURN false; END IF;

  -- Upsert parents first. Only rewrite rows whose contents changed.
  INSERT INTO ascend.subjects AS current_row (id, name, position)
  SELECT s->>'id', s->>'name', pos
    FROM jsonb_array_elements(payload->'subjects') WITH ORDINALITY AS x(s, pos)
  ON CONFLICT (id) DO UPDATE SET name = excluded.name, position = excluded.position
  WHERE current_row IS DISTINCT FROM excluded;

  INSERT INTO ascend.lessons AS current_row
    (id, subject_id, module, title, level, body, example, task, answer, quiz, link, position)
  SELECT l->>'id', l->>'subject', l->>'group', l->>'title', l->>'level', l->>'body',
         l->>'example', l->>'task', l->>'answer', l->'quiz', l->>'link', pos
    FROM jsonb_array_elements(payload->'lessons') WITH ORDINALITY AS x(l, pos)
  ON CONFLICT (id) DO UPDATE SET
    subject_id = excluded.subject_id, module = excluded.module,
    title = excluded.title, level = excluded.level, body = excluded.body,
    example = excluded.example, task = excluded.task, answer = excluded.answer,
    quiz = excluded.quiz, link = excluded.link, position = excluded.position
  WHERE current_row IS DISTINCT FROM excluded;

  -- Move retained lessons before removing their former subjects.
  DELETE FROM ascend.lessons AS old
   WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(payload->'lessons') l WHERE l->>'id' = old.id);
  DELETE FROM ascend.subjects AS old
   WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(payload->'subjects') s WHERE s->>'id' = old.id);

  INSERT INTO ascend.progress AS current_row
    (lesson_id, draft, saved, note, done, due, step, attempt, seen)
  SELECT key, value->>'draft', (value->>'saved')::boolean, value->>'note',
         (value->>'done')::boolean, (value->>'due')::date, (value->>'step')::int,
         (value->>'attempt')::int, (value->>'seen')::bigint
    FROM jsonb_each(payload->'marks')
  ON CONFLICT (lesson_id) DO UPDATE SET
    draft = excluded.draft, saved = excluded.saved, note = excluded.note,
    done = excluded.done, due = excluded.due, step = excluded.step,
    attempt = excluded.attempt, seen = excluded.seen
  WHERE current_row IS DISTINCT FROM excluded;
  DELETE FROM ascend.progress WHERE NOT ((payload->'marks') ? lesson_id);

  INSERT INTO ascend.activity AS current_row (day, actions)
  SELECT key::date, value::bigint FROM jsonb_each_text(payload->'activity')
  ON CONFLICT (day) DO UPDATE SET actions = excluded.actions
  WHERE current_row IS DISTINCT FROM excluded;
  DELETE FROM ascend.activity WHERE NOT ((payload->'activity') ? to_char(day, 'YYYY-MM-DD'));

  RETURN true;
END;
$save$;
