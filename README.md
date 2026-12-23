# Ascend with accounts · PostgreSQL edition

Open **ACCOUNTS.md** for the upgrade, sign-in and progress guide. This package includes both the frontend and the Express backend.

## Start on Windows with Neon

1. If you already have saved progress, open your current Ascend app. Click your name in the sidebar and choose **Export JSON**. Save the backup outside both project folders. Stop the old server with Ctrl+C.
2. Extract the ZIP into a new folder, then open that folder in VS Code. This ZIP contains package.json and package-lock.json directly at its root. Use Node.js 22.13 or later. Open Git Bash and run the commands below.

```bash
ls package.json package-lock.json
npm ci
cp -n .env.example .env
```

3. Open the [Neon console](https://console.neon.tech/) and create or select a project. Choose **Connect**, select a branch, database and role, and copy the PostgreSQL connection string. The pooled URL works. Use a dedicated database where your role can create the ascend schema and own its tables and function.
4. Open .env in VS Code. Paste the entire URL between the quotes below. Keep the URL options. Use the raw URL without a psql command. The following line is a placeholder.

```dotenv
DATABASE_URL="postgresql://ROLE:PASSWORD@HOST/DATABASE?sslmode=require&channel_binding=require"
PORT=5173
```

5. Save .env and run `npm run dev`. Check for **Ascend · PostgreSQL** and open http://localhost:5173. Choose **Sign up** and follow ACCOUNTS.md to import your old progress or start fresh. Keep the terminal open while studying.
6. The app creates its account tables automatically. There is no need to run SQL manually. Your existing study data remains in its original tables until you explicitly copy it via a JSON backup. The new server accesses only the account tables.

## First study session

- Start with **Development → From URL to web page** for the beginner sequence, or use the featured closure lesson for a short revision session.
- Open **Practice here** to edit an example. Save a draft before leaving. The three JavaScript exercises on arrays, closures and the event loop run in a disposable browser worker for up to two seconds. The HTML form, grid and flexbox lessons include a restricted preview. Use your own trusted code. Other exercises have a scratchpad and worked answer. Run server, SQL and C++ examples in their proper environment. A snippet may need surrounding imports, data, a running database or a judge-provided signature.
- For C++ use C++17 with the relevant STL headers and std namespace. The linked problems use LeetCode. Adapt helper names to the required signatures. The reorder example calls reverseList from the preceding lesson. ListNode and TreeNode come from the judge.
- Check a quiz answer, add a note with one mistake, and bookmark any topic. Ctrl+K searches lessons and saved notes.
- **Mark complete** schedules tomorrow. **Revise today** puts a topic in the current queue. In Revision, recall the answer first, reveal the lesson and choose a rating. The intervals are 1, 3, 7, 14, 30 and 60 calendar days. Again returns to day 1, Hard repeats the interval, Good advances one step and Easy advances two steps. A rating records completion. Removing a topic from the queue keeps its completion state. Unchecking completion clears its schedule.
- A study action is a quiz submission, a completion or a review rating. Activity counts events, including repeat attempts. Deleting a topic keeps the historical activity count.
- Use the plus beside Subjects to add your own course. Open it and click New topic. Each topic can include a module, example, task, answer, practice link and multiple-choice question. The pencil edits a topic. Use Edit subject to rename or remove a subject. Back up before deleting anything.
- The sidebar menu opens on narrow screens. Click your name to rename the local profile. Fresh accounts use the display name entered at signup.

## What is included

The 60 lessons form a starter collection. They cover 24 web development topics, 14 C++ problems, 14 computer science topics and 8 self-improvement exercises. They are designed for short revision sessions and do not cover every interview question or an entire degree syllabus.

Use the account guide for the current storage and privacy details. Leave the server on localhost. For non-Neon use, local accounts require no database setup.

## Development

The React entry is src/main.tsx. The sign-in, signup and progress pages are in src/Account.tsx. The session and storage API is in server/auth.js and server/accounts.js. Run `npm run check`, `npm test` and `npm run build` to check the code. Use `npm start` to serve the compiled frontend and API. Run `npm run dev` for development. The optional portable edition uses browser storage without sign-in.

