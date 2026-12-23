# Add accounts to Ascend

## Upgrade your existing PostgreSQL project

1. **Before you update**, click your name at the bottom of the old sidebar and choose **Export JSON**. Keep this file private and outside the app folder. Stop the old server with Ctrl+C and close any old Ascend tabs.
2. Back up your project if you edited the source code. Extract the update. Copy its server, src and tests folders plus this guide into the folder containing package.json. Merge folders and allow replacement of matching files. Keep your original folders and .env. If you customized server/index.js, src/main.tsx or src/storage.ts, compare those three files before replacing them.
3. Run `npm run dev` in the same folder. No new npm dependencies are required in the PostgreSQL project. If dependencies are missing, run `npm ci` first. If you still use the MongoDB edition, use the complete PostgreSQL project with accounts instead.
4. Check the terminal for **Ascend · PostgreSQL**. If it says Local file, stop and check DATABASE_URL in .env before creating your Neon account. Use the same branch, database and role as before. Your role needs permission to create tables, indexes and a function under the ascend schema.
5. Open http://localhost:5173 and select **Sign up**. Enter your name, email and a unique passphrase of 15 to 256 characters. Pick **Import previous progress**, choose the exported JSON, check the topic and completion counts, then select **Create account**. The app signs you in.
6. Click **My progress** in the sidebar or mobile menu. Review the Completed and Quizzes tabs, open a saved note and check your daily history. The next time you visit, use **Sign in** with the same email. To switch accounts use **Sign out** in the sidebar or profile panel. Wait for pending changes to finish saving first.

## Already upgraded or forgot to export?

Your original data remains separate. An account cannot automatically claim an old workspace that had no verified owner. For the PostgreSQL version, run this local command from the project folder with the same DATABASE_URL.

```sh
node server/export-previous.js
```

This reads the old single-user tables and creates a private data/previous-....json file in the project folder. The terminal prints the exact name. To read the original data/study.json instead, run `node server/export-previous.js --file`. If you were using the standalone HTML edition, open that file in its original browser profile and use **Export JSON**.

If you have already signed up, choose **My progress → Import backup → Import JSON**. Import replaces the active account's study data, including its display name. It leaves the account email and password alone. Export any new work first. If you need to retain two independent workspaces, use separate accounts. Keep backup files outside public folders and version control.

## What is saved

- **Recent** lists previously opened topics by their latest visit. **Completed** lists lessons marked complete. **Quizzes** shows the latest saved answer for each topic. Individual past quiz attempts cannot be reconstructed from the original app.
- Subject totals and daily action counts come from your own stored data. A quiz answer, a completion or a review rating counts as an action. Opening a lesson updates the recent list only.
- Notes, drafts, bookmarks, custom subjects, topics, review dates and preferences are separate for each account. A fresh account starts with 60 lessons and zero progress unless you import a backup.
- The existing Express API now checks the signed-in account before reading or saving. In PostgreSQL the new tables are ascend.users, ascend.sessions, ascend.user_profile, ascend.user_subjects, ascend.user_lessons, ascend.user_progress and ascend.user_activity. The old personal tables remain untouched. The previous server/store.js and server/postgres.js are for the original single-user format and tests. The account server uses server/accounts.js and server/auth.js.
- If DATABASE_URL is empty, the server uses a separate data/accounts.json file. An account created in file mode will not exist in Neon. Workspaces can be transferred by exporting JSON, creating a new account on the desired server and importing. The standalone HTML version remains a separate offline tool without sign-in.
- On your computer, the server binds to loopback. Account data is accessible to anyone with direct access to your database, data folder or exported backups. This is a local study app. Keep it off public servers. It uses salted password hashes, an HttpOnly session cookie and server-side session expiry. Without the 30-day checkbox, the cookie lasts for the browser session and expires on the server within 24 hours. Use Sign out on shared devices. Email identifies your account. There is no email verification or password recovery service, so save your passphrase in a password manager.
- Use one tab for editing. An older tab cannot save into a different user's workspace. If the app reports a newer version, export your unsaved work before reloading. Save practice drafts before leaving a lesson.

## Verify the upgrade

Sign in, complete one lesson, sign out, then sign back in and check **My progress**. You can also run this read-only query in the Neon SQL Editor. Replace the example email with your account email.

```sql
SELECT u.email, count(l.id) AS topics,
       count(l.id) FILTER (WHERE p.done) AS completed
FROM ascend.users u
LEFT JOIN ascend.user_lessons l ON l.user_id = u.id
LEFT JOIN ascend.user_progress p
  ON p.user_id = l.user_id AND p.lesson_id = l.id
WHERE u.email = lower('you@example.com')
GROUP BY u.id, u.email;
```

Run `node --test tests/accounts.test.js` to check the file-backed login flow. PostgreSQL integration tests only run when TEST_DATABASE_URL is set to a local PostgreSQL test server whose role can create temporary databases. They create a unique test database and remove it when finished. Never point these tests at personal Neon data.
