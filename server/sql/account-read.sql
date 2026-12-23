-- One query gives a consistent snapshot in the original React/backup format.
SELECT version, jsonb_build_object(
  'name', name, 'dark', dark,
  'subjects', (SELECT jsonb_agg(to_jsonb(s) - 'user_id' - 'position' ORDER BY position) FROM ascend.user_subjects s WHERE s.user_id=$1),
  'lessons', COALESCE((
    SELECT jsonb_agg(jsonb_strip_nulls(
      (to_jsonb(l) - 'user_id' - 'position' - 'module' - 'subject_id') ||
      jsonb_build_object('group', module, 'subject', subject_id)
    ) ORDER BY position) FROM ascend.user_lessons l WHERE l.user_id=$1
  ), '[]'::jsonb),
  'marks', COALESCE((
    SELECT jsonb_object_agg(lesson_id, jsonb_strip_nulls(to_jsonb(p) - 'user_id' - 'lesson_id'))
    FROM ascend.user_progress p WHERE p.user_id=$1
  ), '{}'::jsonb),
  'activity', COALESCE((
    SELECT jsonb_object_agg(to_char(day, 'YYYY-MM-DD'), actions) FROM ascend.user_activity WHERE user_id=$1
  ), '{}'::jsonb)
) AS state FROM ascend.user_profile WHERE user_id = $1;
