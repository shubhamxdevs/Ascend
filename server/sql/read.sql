-- One query gives a consistent snapshot in the original React/backup format.
SELECT version, jsonb_build_object(
  'name', name, 'dark', dark,
  'subjects', (SELECT jsonb_agg(to_jsonb(s) - 'position' ORDER BY position) FROM ascend.subjects s),
  'lessons', COALESCE((
    SELECT jsonb_agg(jsonb_strip_nulls(
      (to_jsonb(l) - 'position' - 'module' - 'subject_id') ||
      jsonb_build_object('group', module, 'subject', subject_id)
    ) ORDER BY position) FROM ascend.lessons l
  ), '[]'::jsonb),
  'marks', COALESCE((
    SELECT jsonb_object_agg(lesson_id, jsonb_strip_nulls(to_jsonb(p) - 'lesson_id'))
    FROM ascend.progress p
  ), '{}'::jsonb),
  'activity', COALESCE((
    SELECT jsonb_object_agg(to_char(day, 'YYYY-MM-DD'), actions) FROM ascend.activity
  ), '{}'::jsonb)
) AS state FROM ascend.profile WHERE id = 1;
