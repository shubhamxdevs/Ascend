-- Read-only exercises for the Neon SQL Editor. Run after the app starts.
-- 1. Confirm the starter data.
SELECT count(*) AS lessons FROM ascend.lessons;

-- 2. Count all topics and completed topics, including empty subjects.
SELECT s.name, count(l.id) AS topics,
       count(l.id) FILTER (WHERE p.done) AS completed
FROM ascend.subjects AS s
LEFT JOIN ascend.lessons AS l ON l.subject_id = s.id
LEFT JOIN ascend.progress AS p ON p.lesson_id = l.id
GROUP BY s.id, s.name, s.position
ORDER BY s.position;

-- 3. Find upcoming reviews and saved bookmarks.
SELECT l.title, p.due, p.saved
FROM ascend.progress AS p
JOIN ascend.lessons AS l ON p.lesson_id = l.id
WHERE p.saved OR p.due IS NOT NULL
ORDER BY p.due NULLS LAST, l.title;

-- 4. Watch the version change when you save a note.
SELECT version, updated_at FROM ascend.profile;
