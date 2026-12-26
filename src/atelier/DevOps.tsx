import { ArrowRight, TerminalSquare } from "lucide-react";
import type { State, Lesson } from "../storage";
const modules = [
  [
    "Foundations",
    "Trace a request from browser to server",
    "The browser asks your frontend host for a page. A request to /api/workspace goes through an API route or proxy to Express. Express reads the database and returns JSON. Looking at each hop separately gives you a useful debugging order.",
    "Browser → frontend → /api/workspace → Express → database",
    "Open the Network panel on your own local app. Find the document and the workspace request. Compare status, response type and timing.",
    "A page can be healthy while the API fails. If a JSON route returns HTML, inspect the frontend rewrite and the request path first.",
    "Which evidence confirms that the API returned data?",
    "A rendered header",
    "A valid JSON response from the endpoint",
    "A working DNS lookup",
    1,
  ],
  [
    "Foundations",
    "Linux processes and ports",
    "A server process listens on a port. Two processes cannot normally listen on the same address and port. On Linux, list listeners before changing settings. A production host often supplies PORT through the environment.",
    "pwd\nls -la\nss -ltn",
    "In a Linux shell or WSL, compare the list before and after starting your own dev server.",
    "Find the additional local listening port. Match it against the URL in the terminal. On Windows, use netstat -ano instead of ss.",
    "What usually causes EADDRINUSE?",
    "Another listener on that address",
    "Missing CSS",
    "A slow SQL query",
    0,
  ],
  [
    "Foundations",
    "Connect Git commits to releases",
    "Use a commit ID to tie a deployed build to its source. A branch name moves whenever someone pushes. An individual commit lets you identify exactly which changes shipped.",
    "git status --short\ngit log -3 --oneline\ngit rev-parse HEAD",
    "Write down the last three commits and identify one change you could verify in a browser.",
    "Compare the build log commit with the local ID before investigating missing changes.",
    "What best identifies a particular revision?",
    "The time of day",
    "The branch name",
    "The commit ID",
    2,
  ],
  [
    "Build & package",
    "Reproduce a Node build",
    "A lockfile records resolved dependency versions. npm ci installs the locked dependency tree and replaces node_modules. Run clean builds in a fresh checkout. Use the same Node version locally and in CI.",
    "node -v\nnpm ci\nnpm run check\nnpm test\nnpm run build",
    "List the outputs produced by each command. Which directory contains frontend files?",
    "Type checking and testing report errors. Vite writes the production bundle to dist. A successful build alone cannot validate a live API.",
    "What records resolved npm dependencies?",
    "package-lock.json",
    "index.html",
    "dist/assets",
    0,
  ],
  [
    "Build & package",
    "Separate build and runtime configuration",
    "Frontend values included by Vite are visible to the browser. Database credentials belong on the server. A relative /api path can be routed by the hosting layer without embedding a service URL.",
    "Browser: /api/workspace\nServer: process.env.DATABASE_URL",
    "Classify the app title, public API origin and database connection string as public or private. Use placeholders.",
    "Only the database string needs to stay private in this example. Keep it out of the client bundle and Git.",
    "Where should the database connection string live?",
    "React component",
    "Server environment",
    "Public assets",
    1,
  ],
  [
    "Build & package",
    "Package a container with Docker",
    "An image is a packaged filesystem and startup instructions. A container is an instance of that image. This example builds a tiny disposable Node web server. Use an empty practice directory.",
    'FROM node:22-alpine\nWORKDIR /app\nCOPY demo.cjs .\nEXPOSE 8080\nCMD ["node", "demo.cjs"]',
    "Save the example as Dockerfile. Create demo.cjs using the answer below. Build and run it locally with Docker.",
    'demo.cjs: require("node:http").createServer((req,res)=>res.end("ok")).listen(8080,"0.0.0.0")\nBuild: docker build -t ascend-demo .\nRun: docker run --rm -p 127.0.0.1:8081:8080 ascend-demo\nOpen http://localhost:8081. Stop with Ctrl+C.',
    "Which port does the browser use in this lab?",
    "8080",
    "22",
    "8081",
    2,
  ],
  [
    "Delivery",
    "Design a CI workflow",
    "Continuous integration checks each proposed change in a fresh environment. Keep quick checks early. A release job should depend on a passing build and tests.",
    "name: Verify\non: [pull_request]\njobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 22\n      - run: npm ci\n      - run: npm run check\n      - run: npm test\n      - run: npm run build",
    "Read this sample GitHub Actions workflow. Predict what happens if the type check exits with code 1.",
    "The job fails and subsequent ordinary steps are skipped. A dependent deploy job should wait for verify.",
    "What triggers this example?",
    "A pull request",
    "A page refresh",
    "A timer",
    0,
  ],
  [
    "Delivery",
    "Deploy a frontend and an API",
    "Check the build output path on the frontend and the start command on the backend. Route API requests before a catch-all route serves index.html. An anonymous request may legitimately receive a 401.",
    "GET / → document\nGET /api/workspace → JSON or sign-in response",
    "Sketch the request path for your own app. Explain how you would investigate a 404 and a 403 separately.",
    "For a 404 inspect path and routing. For a 403 read the response, application permissions and server logs. Status alone does not prove the cause.",
    "Why check response content as well as status?",
    "It changes DNS",
    "A fallback page can return 200",
    "It reduces latency",
    1,
  ],
  [
    "Infrastructure",
    "Plan a small cloud environment",
    "A service needs compute, storage, networking and identity. Start with one process and a managed database. Decide what survives if the process restarts. Make each change repeatable before adding replicas.",
    "Public endpoint → app process → persistent database",
    "List where session state, application logs and uploaded files should live when a server is replaced.",
    "Use a shared session store, central logs and persistent object storage. Local temporary files can disappear on replacement.",
    "What survives an app replacement by design?",
    "Process memory",
    "Temporary folders",
    "An independent persistent database",
    2,
  ],
  [
    "Infrastructure",
    "Read an infrastructure plan",
    "Infrastructure as code describes the resources you intend to run. A plan compares that intent with tracked state. Treat a replacement as a review point, especially for persistent storage.",
    "Example plan\n+ create web service\n~ change instance size\n-/+ replace database",
    "Review the sample. Which operation requires a tested restore path before proceeding?",
    "Pause at the database replacement. Review backups and restore verification with the owner before approving any destructive change.",
    "What is the purpose of a plan?",
    "Preview changes",
    "Rotate log files",
    "Run UI tests",
    0,
  ],
  [
    "Operations",
    "Kubernetes readiness and rollout",
    "A Deployment manages replicas. A Service gives clients a stable destination. A readiness probe indicates whether an instance can receive traffic. A liveness probe can trigger a restart for a stuck process.",
    "readinessProbe:\n  httpGet:\n    path: /ready\n    port: 8080\n  periodSeconds: 5",
    "One new replica starts slowly. Describe how to keep requests on the ready replicas during the rollout.",
    "Set a meaningful readiness check and keep enough healthy replicas during the update. A slow startup may warrant a startup probe.",
    "Which probe controls eligibility for ordinary service traffic?",
    "Liveness",
    "Readiness",
    "Build",
    1,
  ],
  [
    "Operations",
    "Diagnose a slow release and roll back",
    "Track request rate, error rate and latency together. Compare the same time windows before and after a deploy. A rollback is safer when the earlier version still understands the database schema.",
    "Before: 2,000 requests · 10 errors · p95 210 ms\nAfter:  2,000 requests · 90 errors · p95 980 ms",
    "Compute both error rates. Write a three-line incident note with impact, action and verification.",
    "Errors rose from 0.5% to 4.5%. Check failing routes and the release diff. If the release caused the issue and rollback is compatible, restore the last healthy build and verify the metrics recover.",
    "What should you verify after rollback?",
    "Only the commit label",
    "Only that the server booted",
    "Error rate and user-visible latency",
    2,
  ],
] as const;
export const track: Lesson[] = modules.map(
  ([group, title, body, example, task, answer, q, a, b, c, correct], i) => ({
    subject: "ops-labs",
    id: "ops-lab-" + (i + 1),
    level: i < 4 ? "Beginner" : i < 10 ? "Intermediate" : "Advanced",
    group,
    title,
    body,
    example,
    task,
    answer,
    quiz: { q, choices: [a, b, c], correct, why: answer },
  }),
);
export function Ops({
  change,
  go,
}: {
  change: (fn: (s: State) => State) => boolean;
  go: (s: string) => void;
}) {
  function start() {
    if (
      change((s) => ({
        ...s,
        subjects: [...s.subjects, { id: "ops-labs", name: "DevOps" }],
        lessons: [...s.lessons, ...track],
      }))
    )
      go("ops-labs");
  }
  return (
    <div className="opsPath">
      <div className="opsBanner">
        <TerminalSquare />
        <h1>DevOps</h1>
        <p>
          Take a Node app from your laptop to production. Follow a request,
          package a container, then practise rolling back a bad release.
        </p>
        <button className="btn" onClick={start}>
          Add 12 lessons to my workspace <ArrowRight />
        </button>
      </div>
      <div className="opsRoad">
        {track.map((l, i) => (
          <details key={l.id}>
            <summary>
              <small>
                {String(i + 1).padStart(2, "0")} · {l.group}
              </small>
              <strong>{l.title}</strong>
            </summary>
            <p>{l.body}</p>
            <pre>{l.example}</pre>
            <p>{l.task}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
