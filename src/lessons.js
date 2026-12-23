export const seed = {
  name: "Shubham",
  subjects: [
    {
      id: "dev",
      name: "Development",
    },
    {
      id: "dsa",
      name: "DSA in C++",
    },
    {
      id: "cs",
      name: "Core CS",
    },
    {
      id: "growth",
      name: "Self improvement",
    },
  ],
  lessons: [
    {
      id: "internet",
      subject: "dev",
      group: "Web basics",
      level: "Beginner",
      title: "From URL to web page",
      body: "Opening a URL starts several jobs. The browser finds an IP address, connects to a server, and requests a resource. An HTTPS connection also authenticates the server and protects the traffic in transit.\n\nThe response contains a status, headers and often a body. HTML tells the browser which other resources to fetch. A React app can load successfully even if a later API request fails.",
      example:
        'GET /listings?city=Delhi HTTP/1.1\nHost: example.com\n\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n[{"city":"Delhi"}]',
      task: "Open your browser’s Network panel and reload a React app. Find a document and a fetch request. Which one would you inspect if only the list is empty?",
      answer:
        "Look at the fetch status and response first. A successful document request only proves that the page shell arrived.",
      quiz: {
        q: "Which part of a response tells the browser its media type?",
        choices: ["Host", "The URL fragment", "Content-Type"],
        correct: 2,
        why: "Content-Type describes how the body should be interpreted.",
      },
    },
    {
      id: "html",
      subject: "dev",
      group: "HTML",
      level: "Beginner",
      title: "Forms and semantic HTML",
      body: "Choose elements by purpose. A button activates something, a link navigates, and a label names an input. The label’s for attribute matches the input id. A successful form control needs a name to contribute a field to the submitted data.\n\nUse native controls so keyboard and assistive technology users can operate them. Browser validation gives fast feedback. The server still needs to validate every field.",
      example:
        '<form action="/listings" method="get">\n  <label for="city">Destination</label>\n  <input id="city" name="city" required>\n  <button>Search</button>\n</form>',
      task: "Add an optional maximum nightly price. Predict the URL after entering Delhi and 1500.",
      answer:
        'Add an input with type="number", name="maxPrice" and min="0", plus a matching label. Expect /listings?city=Delhi&maxPrice=1500.',
      quiz: {
        q: "Which attribute supplies the query parameter key?",
        choices: ["name", "id", "placeholder"],
        correct: 0,
        why: "The id associates the label. The name becomes the submitted key.",
      },
    },
    {
      id: "layout",
      subject: "dev",
      group: "CSS",
      level: "Beginner",
      title: "The box model and responsive grids",
      body: "A content-box width excludes padding and borders. With border-box those fit inside the declared width. Margins stay outside either way.\n\nA responsive grid can choose its own column count. auto-fit collapses empty tracks and 1fr shares the remaining space. The inner min keeps a card from exceeding a very narrow container.",
      example:
        "* { box-sizing: border-box; }\n.listings {\n  display: grid; gap: 16px;\n  grid-template-columns:\n    repeat(auto-fit, minmax(min(100%, 240px), 1fr));\n}",
      task: "How many 240px cards fit in 760px with 16px gaps? At what width will three fit?",
      answer:
        "Three fit. They need 720 + 32 = 752px. Each track gets about 242.7px.",
      quiz: {
        q: "With border-box, width 200px, 10px padding and 1px border on each side, how wide is the content?",
        choices: ["178px", "200px", "222px"],
        correct: 0,
        why: "Subtract 20px padding and 2px borders from 200px.",
      },
    },
    {
      id: "flex",
      subject: "dev",
      group: "CSS",
      level: "Beginner",
      title: "Flexbox and alignment",
      body: "Flexbox lays out children along a main axis. In a normal left-to-right row, justify-content controls horizontal distribution and align-items controls vertical alignment. Switching to column changes both axes.\n\nUse gap for consistent spacing. An auto margin absorbs free space before distribution, which makes it useful for pushing one control to the end.",
      example:
        ".toolbar { display:flex; align-items:center; gap:12px; }\n.toolbar .save { margin-left:auto; }\n.toolbar .title { min-width:0; overflow:hidden;\n  text-overflow:ellipsis; white-space:nowrap; }",
      task: "Build a toolbar with an icon, long title and Save button. Shrink the viewport.",
      answer:
        "Let the title shrink with min-width:0 and keep Save visible with flex-shrink:0. Verify the title truncates.",
      quiz: {
        q: "For flex-direction column, what is the main axis in horizontal writing mode?",
        choices: ["Vertical", "Horizontal", "Diagonal"],
        correct: 0,
        why: "Column follows the block direction, usually top to bottom.",
      },
    },
    {
      id: "arrays-js",
      subject: "dev",
      group: "JavaScript",
      level: "Beginner",
      title: "Objects and array methods",
      body: "Use filter to select items, map to transform each item and reduce to combine items into one result. Each callback receives the current value. A reduce callback also receives the accumulator.\n\nAn array copy still points to the same nested objects. Copy a changed object as well when updating React state.",
      example:
        "const rows = [{qty:2, price:10}, {qty:0, price:8}]\nconst total = rows.filter(r => r.qty > 0)\n  .map(r => r.qty * r.price)\n  .reduce((sum, value) => sum + value, 0)",
      task: "Update the second quantity to 3 without mutating rows. Recalculate the total.",
      answer:
        "Use rows.map((r,i) => i === 1 ? {...r, qty:3} : r). The total becomes 20 + 24 = 44.",
      quiz: {
        q: "What does this reduce return for an empty array?",
        choices: ["undefined", "It throws", "0"],
        correct: 2,
        why: "The initial accumulator is zero. Without an initial value an empty reduction throws.",
      },
    },
    {
      id: "closures",
      subject: "dev",
      group: "JavaScript",
      level: "Intermediate",
      title: "JavaScript closures",
      body: "A function keeps access to the variables in the scope where it was created. That combination of a function and its surrounding lexical environment is a closure.\n\nHere, makeCounter finishes before we call next. The returned function still has access to count. Each call updates the same binding. Calling makeCounter again creates a separate binding for a new counter.",
      example:
        "function makeCounter() {\n  let count = 0\n  return () => ++count\n}\nconst next = makeCounter()\nconst other = makeCounter()\nconsole.log(next(), next(), other())",
      task: "Predict the three numbers. Then move count outside makeCounter and run it again.",
      answer:
        "Inside, the calls print 1, 2, 1. Outside, both functions share the same count and print 1, 2, 3. A closure remembers a binding, so later changes are visible.",
      quiz: {
        q: "What does a returned function retain access to?",
        choices: [
          "Its lexical environment",
          "Only global variables",
          "A frozen copy of every value",
        ],
        correct: 0,
        why: "The binding is captured, so multiple calls can update the same variable.",
      },
    },
    {
      id: "loop",
      subject: "dev",
      group: "JavaScript",
      level: "Intermediate",
      title: "Promises and the event loop",
      body: "Synchronous JavaScript runs to completion on the current stack. In a browser, settled promise callbacks run as microtasks once the stack clears. The browser drains microtasks before starting another task such as a timer callback.\n\nA zero delay requests a timer at the earliest allowed opportunity. It cannot interrupt the current script. A long synchronous loop delays both callbacks.",
      example:
        "console.log('A')\nsetTimeout(() => console.log('B'), 0)\nPromise.resolve().then(() => console.log('C'))\nconsole.log('D')",
      task: "Predict the log order. Add another then that prints E after C.",
      answer:
        "A D C B. The chained handler adds another microtask, producing A D C E B.",
      quiz: {
        q: "What runs first after the synchronous code in this example?",
        choices: ["Promise callback", "Timer callback", "Both simultaneously"],
        correct: 0,
        why: "The browser drains the pending microtask queue before the next timer task.",
      },
    },
    {
      id: "fetch",
      subject: "dev",
      group: "JavaScript",
      level: "Intermediate",
      title: "Fetching data and handling failures",
      body: "await pauses the current async function until its promise settles. A fetch promise can fulfill even when the server reports an HTTP error. Check response.ok before assuming the body contains the expected data.\n\nDistinguish loading, empty results, errors and success in the UI. Use an AbortSignal to cancel obsolete requests when a user changes a search.",
      example:
        "async function listings(city, signal) {\n  const query = new URLSearchParams({city})\n  const res = await fetch('/api/listings?' + query, {signal})\n  if (!res.ok) throw new Error('HTTP ' + res.status)\n  return res.json()\n}",
      task: "Test with a route returning 404 and one returning an empty JSON array. What should the page display?",
      answer:
        "Handle a thrown HTTP error with a retry option. For a successful empty array, show a message suggesting a different city.",
      quiz: {
        q: "Which result normally fulfills fetch but has ok set to false?",
        choices: ["HTTP 404", "Offline network failure", "Aborted request"],
        correct: 0,
        why: "HTTP error responses are still valid responses. Network failures and aborts reject the promise.",
      },
    },
    {
      id: "types",
      subject: "dev",
      group: "TypeScript",
      level: "Intermediate",
      title: "Types and narrowing",
      body: "A union describes values with different possible shapes. Give each shape a distinct literal field so TypeScript can narrow it safely before accessing other properties.\n\nTypes are erased at runtime. Data received from a network or a file still requires runtime checks before you rely on its shape.",
      example:
        "type Result<T> = {ok:true, value:T} | {ok:false, message:string}\nfunction label(result:Result<number>) {\n  if (!result.ok) return result.message\n  return result.value.toFixed(2)\n}",
      task: "Add a pending state without allowing a pending result to include a value.",
      answer:
        "Use a status field with pending, success and error string literals. Return early for pending and error before accessing value.",
      quiz: {
        q: "What does Result<number> specialize here?",
        choices: ["The success value", "The error message", "The status flag"],
        correct: 0,
        why: "The generic parameter T appears on the value field of the success variant.",
      },
    },
    {
      id: "state",
      subject: "dev",
      group: "React",
      level: "Beginner",
      title: "Props and state",
      body: "Props are inputs from a parent. State gives a component memory between renders. Each render sees a snapshot. Setting state schedules another render and leaves the current snapshot unchanged.\n\nWhen updates depend on the previous value, pass an updater function. React processes queued updaters in order.",
      example:
        "import { useState } from 'react'\nfunction Quantity() {\n  const [qty, setQty] = useState(1)\n  return <button onClick={() => {\n    setQty(q => q + 1)\n    setQty(q => q + 1)\n  }}>{qty}</button>\n}",
      task: "Replace both updates with setQty(qty + 1). Compare the first click in both versions.",
      answer:
        "The updater version goes from 1 to 3. Two replacements read the same snapshot of 1 and both request 2.",
      quiz: {
        q: "What should hold a changing input value that affects rendering?",
        choices: [
          "State",
          "A local variable reset on render",
          "A module global",
        ],
        correct: 0,
        why: "State preserves the input across renders and schedules a render when it changes.",
      },
    },
    {
      id: "lists",
      subject: "dev",
      group: "React",
      level: "Beginner",
      title: "Lists and derived values",
      body: "React uses keys to match siblings between renders. A stable id keeps a row’s identity when items are inserted or reordered. Index keys can attach an edited row’s state to another item after sorting.\n\nCompute filtered data from the current inputs. Storing both the original and the filtered lists gives you two values to keep synchronized.",
      example:
        "function Holdings({ rows, search }) {\n  const visible = rows.filter(r => r.symbol.includes(search))\n  return <ul>{visible.map(r =>\n    <li key={r.id}>{r.symbol} · {r.qty}</li>\n  )}</ul>\n}",
      task: "In a BullEdge watchlist, add a filter for holdings with a positive quantity. Test reordering while a row is selected.",
      answer:
        "Filter by r.qty > 0 as well. Store the selected id, then find the matching row by id after sorting.",
      quiz: {
        q: "What is the best key for a reorderable list?",
        choices: [
          "The current position",
          "A persistent holding id",
          "Math.random()",
        ],
        correct: 1,
        why: "A persistent id survives reordering. Fresh random keys remount items on every render.",
      },
    },
    {
      id: "effects",
      subject: "dev",
      group: "React",
      level: "Intermediate",
      title: "Effects and cleanup",
      body: "An effect synchronizes a committed component with an external system. Include reactive values read by the effect in its dependency list. When a dependency changes, React cleans up the old synchronization before starting the new one.\n\nA timer, subscription or in-flight request can outlive a render. Return cleanup to stop work when the component unmounts or changes inputs.",
      example:
        "useEffect(() => {\n  const id = setInterval(() => refresh(symbol), 5000)\n  return () => clearInterval(id)\n}, [symbol, refresh])",
      task: "Change the stock symbol three times. How many polling timers should remain active while the component is mounted?",
      answer:
        "One. Clear the previous timer on every change. A new refresh function on every render would also cause repeated restarts.",
      quiz: {
        q: "Where should the total price of the current cart usually be calculated?",
        choices: [
          "During render",
          "In a timer",
          "In an effect that updates separate state",
        ],
        correct: 0,
        why: "A total derived from props and state can be computed directly during render.",
      },
    },
    {
      id: "node",
      subject: "dev",
      group: "Node.js",
      level: "Beginner",
      title: "Modules and asynchronous files",
      body: "An ES module exports named values that other files can import. Node’s promise-based file API lets the event loop handle other work while it waits for disk operations.\n\nUse a URL relative to import.meta.url for a resource next to a module. A plain relative path passed to readFile depends on the directory from which Node was launched.",
      example:
        "import { readFile } from 'node:fs/promises'\nexport async function loadTopics() {\n  const source = new URL('./topics.json', import.meta.url)\n  return JSON.parse(await readFile(source, 'utf8'))\n}",
      task: "Create topics.json containing an array. Try an empty file and a missing file. Which operation fails in each case?",
      answer:
        "An empty string fails during JSON.parse. A missing file rejects readFile. Handle these cases separately when recovery differs.",
      quiz: {
        q: "What can block the Node event loop on a large input?",
        choices: [
          "Synchronous JSON parsing",
          "Waiting on a file promise",
          "Scheduling a timer",
        ],
        correct: 0,
        why: "CPU work still runs synchronously even inside an async function.",
      },
    },
    {
      id: "express",
      subject: "dev",
      group: "Express",
      level: "Beginner",
      title: "Routes and middleware",
      body: "Express matches the HTTP method and path. Route parameters identify resources and query parameters usually filter results. A middleware function either ends the response, calls next to continue, or signals an error.\n\nRegister the JSON body parser before routes that read JSON. Treat every field as untrusted input. Put the error handler after the routes.",
      example:
        "import express from 'express'\nconst app = express()\napp.use(express.json())\napp.get('/listings/:id', (req, res) => {\n  res.json({ id: req.params.id, view: req.query.view })\n})\napp.listen(3000)",
      task: "Request /listings/42?view=compact. Add middleware that logs the method and path.",
      answer:
        'The returned fields are id "42" and view "compact". Register app.use((req,res,next) => { console.log(req.method,req.path); next() }) before the route.',
      quiz: {
        q: "What happens if middleware neither sends a response nor continues?",
        choices: [
          "Express assumes success",
          "The request can hang",
          "Express skips it automatically",
        ],
        correct: 1,
        why: "Passing control is explicit. The next handler will otherwise never run.",
      },
    },
    {
      id: "rest",
      subject: "dev",
      group: "Express",
      level: "Intermediate",
      title: "REST and validation",
      body: "Use resource URLs and choose methods based on the effect. GET reads, POST commonly creates, PUT replaces and PATCH describes a partial change. Idempotence means repeating the same request leaves the intended resource state unchanged.\n\nCheck field types, permitted fields and business rules on the server. A client form can be bypassed.",
      example:
        "app.post('/listings', async (req, res) => {\n  const {title, price} = req.body ?? {}\n  if (typeof title !== 'string' || !title.trim() ||\n      !Number.isFinite(price) || price < 0) return res.sendStatus(400)\n  const item = await Listing.create({title:title.trim(), price})\n  res.status(201).json(item)\n})",
      task: "Design a PATCH request to replace a price with 900. Compare it with subtracting 100 twice.",
      answer:
        "Setting price to 900 twice leaves 900. Subtracting 100 twice changes the price twice, so that operation needs protection against accidental retries.",
      quiz: {
        q: "Which response best describes successful resource creation?",
        choices: ["201", "404", "400"],
        correct: 0,
        why: "201 Created communicates that the request created a resource.",
      },
    },
    {
      id: "mongo",
      subject: "dev",
      group: "MongoDB",
      level: "Beginner",
      title: "Documents and CRUD",
      body: "A MongoDB collection contains documents with unique _id values. A filter selects documents. Projection limits the returned fields. Use an update operator such as $set to change specific fields.\n\nEmbedding favors data read together with bounded size. Referencing works well for independently updated data or growing lists such as many reviews per listing.",
      example:
        "db.listings.insertOne({city:'Delhi', price:1500})\ndb.listings.find({price:{$lte:2000}}, {city:1, price:1})\ndb.listings.updateOne({city:'Delhi'}, {$set:{price:1400}})",
      task: "Suppose 20 Delhi listings exist. How can you ensure an edit changes the intended one? How would you delete that same test document?",
      answer:
        "Filter by its unique _id in updateOne. Use deleteOne with that same _id in your test collection. A city alone cannot identify a particular listing.",
      quiz: {
        q: "Which operator changes only the specified fields?",
        choices: ["$set", "$group", "$match"],
        correct: 0,
        why: "$set assigns values to the named paths while keeping unrelated fields.",
      },
    },
    {
      id: "mongoose",
      subject: "dev",
      group: "MongoDB",
      level: "Intermediate",
      title: "Mongoose models and relationships",
      body: "A schema describes document paths, types, defaults and validators. A model gives you an API for querying a collection. A ref allows populate to replace a stored id with selected fields from a related document.\n\nAn ObjectId reference alone does not enforce that the target exists. Handle missing or deleted owners. Use update validators explicitly on query updates.",
      example:
        "const listingSchema = new mongoose.Schema({\n  price: {type:Number, min:0, required:true},\n  owner: {type:mongoose.Schema.Types.ObjectId, ref:'User'}\n})\nconst Listing = mongoose.model('Listing', listingSchema)\nconst row = await Listing.findById(id).populate('owner','name')",
      task: "Add a title that is required and trimmed. Validate a price update.",
      answer:
        "Use title: {type:String, required:true, trim:true}. Pass {runValidators:true} as the options argument to updateOne.",
      quiz: {
        q: "What is normally stored in the owner field in this example?",
        choices: ["A full User document", "An ObjectId", "An array of names"],
        correct: 1,
        why: "Populate loads the related document at query time.",
      },
    },
    {
      id: "auth",
      subject: "dev",
      group: "Backend",
      level: "Intermediate",
      title: "Sessions and ownership",
      body: "Authentication establishes who is making a request. Authorization decides what that person may do. A server-side session links an opaque cookie value to a user record. Verify that session before using its user id.\n\nFor a Vistara listing edit, constrain the database update by both listing id and authenticated owner. A hidden edit button is only a convenience. The server must enforce ownership.",
      example:
        "const row = await Listing.findOneAndUpdate(\n  {_id:listingId, owner:req.user.id},\n  {$set:{price:validatedPrice}},\n  {new:true, runValidators:true}\n)\nif (!row) return res.sendStatus(404)",
      task: "Write three integration cases for editing an existing listing. Assume a login guard, valid input and the query above.",
      answer:
        "Unauthenticated requests get 401. Another owner gets 404 and the price stays unchanged. The correct owner receives the updated listing.",
      quiz: {
        q: "Where should the acting owner id come from?",
        choices: [
          "A verified user session",
          "A hidden form field",
          "The listing title",
        ],
        correct: 0,
        why: "The server should derive identity from the verified authentication context.",
      },
    },
    {
      id: "index",
      subject: "dev",
      group: "MongoDB",
      level: "Advanced",
      title: "Indexes and aggregation",
      body: "A compound index orders values by several fields. For a frequent city equality query followed by price order, an index on city and price can find the relevant range in order. Indexes consume space and add work to writes.\n\nAggregation passes documents through stages. Filter early where possible. Inspect execution statistics on representative data before deciding an index helped.",
      example:
        "db.listings.createIndex({city:1, price:1})\ndb.listings.find({city:'Delhi'}).sort({price:1}).explain('executionStats')\ndb.listings.aggregate([\n  {$match:{city:'Delhi'}},\n  {$group:{_id:'$city', mean:{$avg:'$price'}}}\n])",
      task: "Compare documents examined with results returned before and after adding the index. Why can a query for price alone behave differently?",
      answer:
        "A city filter narrows the leading key. With no city specified, prices are ordered within each city, so the index cannot directly supply a single global price order.",
      quiz: {
        q: "Which stage groups documents to compute a mean?",
        choices: ["$limit", "$sort", "$group"],
        correct: 2,
        why: "Use an accumulator such as $avg inside $group.",
      },
    },
    {
      id: "race",
      subject: "dev",
      group: "Backend",
      level: "Advanced",
      title: "Atomic updates and concurrency",
      body: "A read followed by a separate write creates a gap. Two requests can both see the final seat and both report success. Put the availability check and decrement into a single conditional update on one document.\n\nCheck the result of the update. For changes spanning multiple documents, consider a transaction or redesign the data model. A retry of a successful decrement needs separate duplicate handling.",
      example:
        "const result = await Event.updateOne(\n  {_id:eventId, seats:{$gt:0}},\n  {$inc:{seats:-1}}\n)\nif (!result.matchedCount) return res.sendStatus(409)",
      task: "Start with one seat. Predict the results of two simultaneous updates on the same event.",
      answer:
        "One matches and moves the count to zero. The second no longer matches. Test both the final seat count and how many clients received success.",
      quiz: {
        q: "What prevents a negative seat count here?",
        choices: [
          "An earlier read",
          "The predicate and update run atomically",
          "Disabling a button",
        ],
        correct: 1,
        why: "The write tests the current value and applies the change in a single document operation.",
      },
    },
    {
      id: "cache",
      subject: "dev",
      group: "System design",
      level: "Advanced",
      title: "Cache-aside and stale data",
      body: "On a cache hit the application can return a stored result. On a miss it reads the database and saves a copy with a time limit. This lowers repeated read cost but introduces a second place where values live.\n\nChoose keys that distinguish every input affecting the result. Invalidate affected keys after a write. An older in-flight reader can still refill a stale value, so decide how much staleness is acceptable.",
      example:
        "const key = 'listing:' + id\nconst hit = await cache.get(key)\nif (hit !== null) return JSON.parse(hit)\nconst item = await Listing.findById(id).lean()\nif (item) await cache.set(key,JSON.stringify(item),{EX:60})\nreturn item",
      task: "A listing changes from 1200 to 900. Which keys might need invalidation besides the item key?",
      answer:
        "City search pages, price-sorted results and saved summaries may contain the old value. Use shorter lifetimes or versioned keys for derived views.",
      quiz: {
        q: "What limits the nominal lifetime of a stale cache entry?",
        choices: [
          "A longer database id",
          "Expiration time",
          "A second React component",
        ],
        correct: 1,
        why: "A TTL causes eventual expiry. It cannot guarantee an immediately fresh read.",
      },
    },
    {
      id: "testing",
      subject: "dev",
      group: "Testing",
      level: "Intermediate",
      title: "Test a boundary case",
      body: "A unit test isolates a rule. An integration test exercises components together, such as an Express route and a database. A browser test checks a complete user action. Favor assertions about observable behavior.\n\nFor revision scheduling, choose fixed dates and test calendar boundaries. Otherwise a passing test may depend on the day or machine timezone.",
      example:
        "import test from 'node:test'\nimport assert from 'node:assert/strict'\nimport {shift} from './src/model.js'\ntest('crosses New Year', () => {\n  assert.equal(shift('2026-12-31',1),'2027-01-01')\n})",
      task: "Add a case for leap day. Run the project tests with npm test.",
      answer:
        "Check shift('2028-02-28',1) against '2028-02-29' and then test the transition to March.",
      quiz: {
        q: "What makes this test repeatable?",
        choices: ["The current time", "A live database", "A fixed date input"],
        correct: 2,
        why: "The same explicit input allows deterministic expectations.",
      },
    },
    {
      id: "git",
      subject: "dev",
      group: "Developer tools",
      level: "Beginner",
      title: "Git commits and branches",
      body: "Git keeps a working tree, a staging area and a history of commits. Staging lets you select which changes belong in the next snapshot. A branch names a line of development.\n\nRead the staged diff before committing. Keep local configuration and personal study data outside the repository.",
      example:
        'git switch -c feature/review\ngit status\ngit add src/model.js\ngit diff --staged\ngit commit -m "Handle month boundaries in reviews"',
      task: "Edit two tracked files in a test repository. Stage one. Which command shows the other change?",
      answer:
        "git diff shows unstaged changes relative to the index. git diff --staged shows what will enter the commit.",
      quiz: {
        q: "What does a plain git commit record?",
        choices: [
          "Every unsaved editor buffer",
          "Staged changes",
          "Only remote files",
        ],
        correct: 1,
        why: "A commit records the index snapshot.",
      },
    },
    {
      id: "ship",
      subject: "dev",
      group: "Deployment",
      level: "Intermediate",
      title: "Building and serving a MERN app",
      body: "A Vite production build turns source modules into browser assets. Express can serve those files alongside API routes on one origin. The database connection stays in the Node process.\n\nBuild-time frontend configuration can be inspected in the browser. Keep database credentials on the server. For a public deployment, plan user authentication, authorization, backups and persistent storage first.",
      example: "npm ci\nnpm run check\nnpm test\nnpm run build\nnpm start",
      task: "Run the production build of Ascend locally. Inspect a Network request to /api/workspace and identify which process answered it.",
      answer:
        "Express serves the JSON and the built static assets. React renders the data in the browser. Vite is only needed to produce this build.",
      quiz: {
        q: "Where should MONGODB_URI be read?",
        choices: ["The server process", "Client-side JSX", "A public CSS file"],
        correct: 0,
        why: "The frontend talks to an API. The database connection details belong on the server.",
      },
    },
    {
      id: "two-sum",
      subject: "dsa",
      group: "Hashing",
      level: "Beginner",
      title: "Two Sum",
      body: "Comparing every pair takes O(n²) time. Instead, for each value x look for target − x among earlier values. Store indices because the caller needs positions. Searching before inserting avoids pairing an element with itself.\n\nFor [3,3] and target 6, the first 3 is stored at 0. The second finds 0 and returns [0,1]. Expected O(n) time and O(n) extra space, assuming ordinary hash performance.",
      example:
        "vector<int> twoSum(const vector<int>& a, int target) {\n  unordered_map<long long,int> seen;\n  for (int i=0; i<(int)a.size(); ++i) {\n    auto it = seen.find(1LL*target - a[i]);\n    if (it != seen.end()) return {it->second,i};\n    seen[a[i]]=i;\n  }\n  return {};\n}",
      task: "Trace [2,7,11,15] for target 9. What if only [3] is given for target 6?",
      answer:
        "At index 1, the complement 2 is at 0. A single 3 produces no pair because the lookup happens before insertion.",
      quiz: {
        q: "What should the map value store to return positions?",
        choices: ["The target", "An earlier index", "The array length"],
        correct: 1,
        why: "The key is the number. The value gives the position of its earlier occurrence.",
      },
      link: "https://leetcode.com/problems/two-sum/",
    },
    {
      id: "sorted",
      subject: "dsa",
      group: "Two pointers",
      level: "Beginner",
      title: "Pair sum in sorted data",
      body: "Start at opposite ends of an ascending array. If the sum is too small, even the largest remaining partner cannot help the left value. Discard it. If too large, discard the right value by the same argument.\n\nTrying all pairs takes O(n²). Two pointers move inward at most n times, giving O(n) time and O(1) space. This variant returns one-based indices.",
      example:
        "vector<int> pairSum(const vector<int>& a, int t) {\n  int l=0,r=(int)a.size()-1;\n  while (l<r) {\n    long long s=1LL*a[l]+a[r];\n    if(s==t) return {l+1,r+1};\n    if(s<t) ++l; else --r;\n  }\n  return {};\n}",
      task: "Trace [1,3,5,8] and target 8.",
      answer:
        "1+8 is too high. 1+5 is too low. 3+5 matches, giving positions 2 and 3.",
      quiz: {
        q: "If the sum is too large, which move is justified?",
        choices: ["Decrease right", "Increase left", "Advance both"],
        correct: 0,
        why: "Even the smallest remaining value makes the right value too large.",
      },
      link: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
    },
    {
      id: "prefix",
      subject: "dsa",
      group: "Arrays",
      level: "Beginner",
      title: "Prefix sums",
      body: "Let p[i] hold the sum of the first i elements. The empty prefix p[0] is zero. To sum an inclusive range [l,r], subtract the first l elements from the first r+1 elements.\n\nDirect summation costs O(n) per query. Spend O(n) time and space once, then O(1) per valid query on a fixed array.",
      example:
        "vector<long long> prefix(const vector<int>& a) {\n  vector<long long> p(a.size()+1);\n  for(size_t i=0;i<a.size();++i) p[i+1]=p[i]+a[i];\n  return p;\n}",
      task: "Build p for [3,-1,4,2] and find the sum from index 1 through 3.",
      answer: "p = [0,3,2,6,8]. Subtract p[1] from p[4] to get 5.",
      quiz: {
        q: "Which expression sums indices 0 through 2?",
        choices: ["p[2] - p[0]", "p[3] - p[0]", "p[3] - p[1]"],
        correct: 1,
        why: "The prefix ending just past index 2 contains three terms.",
      },
      link: "https://leetcode.com/problems/range-sum-query-immutable/",
    },
    {
      id: "window",
      subject: "dsa",
      group: "Sliding window",
      level: "Intermediate",
      title: "Minimum size subarray sum",
      body: "The goal is the shortest contiguous range with sum at least the target. Growing right increases the sum for positive numbers. Whenever the window qualifies, record its length and shrink from the left until it stops qualifying.\n\nFor [2,3,1,2,4,3] and 7, [2,3,1,2] qualifies at 8. Keep shrinking on later iterations to find [4,3]. Each end moves at most n times. O(n) time and O(1) space instead of quadratic enumeration.",
      example:
        "int minLen(const vector<int>& a, int target) {\n  int l=0,n=a.size(),best=n+1; long long sum=0;\n  for(int r=0;r<n;++r){\n    sum+=a[r];\n    while(sum>=target){\n      best=min(best,r-l+1);\n      sum-=a[l++];\n    }\n  }\n  return best==n+1?0:best;\n}",
      task: "Use target 7 with [8,1,1]. Why would checking equality fail? Assume a positive target.",
      answer:
        "The first element alone is enough. Equality misses 8 even though the question allows larger sums.",
      quiz: {
        q: "Why use while instead of if?",
        choices: [
          "Every sum must equal the target",
          "Several shorter windows may still qualify",
          "The data is sorted",
        ],
        correct: 1,
        why: "Shrinking once can leave a valid window whose shorter suffix is still a candidate.",
      },
      link: "https://leetcode.com/problems/minimum-size-subarray-sum/",
    },
    {
      id: "kadane",
      subject: "dsa",
      group: "Arrays",
      level: "Intermediate",
      title: "Maximum subarray",
      body: "At index i, the best nonempty range ending here either starts at a[i] or extends the best range ending at i−1. If the previous sum is negative, starting fresh gives a larger result.\n\nTrack this local result and a separate global maximum. For nonempty input, initialize both to the first element so all-negative arrays work. O(n) time and O(1) space.",
      example:
        "long long bestSum(const vector<int>& a) {\n  long long ending=a[0], best=ending;\n  for(size_t i=1;i<a.size();++i){\n    ending=max(1LL*a[i],ending+a[i]);\n    best=max(best,ending);\n  }\n  return best;\n}",
      task: "Trace [-2,3,-1,4,-7]. What does [-5,-2] return?",
      answer:
        "Ending values are -2, 3, 2, 6, -1. Best is 6. The second case returns -2.",
      quiz: {
        q: "Why can initializing best to 0 fail?",
        choices: [
          "It causes a memory leak",
          "All arrays start at index 1",
          "An all-negative array has a negative answer",
        ],
        correct: 2,
        why: "Zero would incorrectly allow an empty subarray.",
      },
      link: "https://leetcode.com/problems/maximum-subarray/",
    },
    {
      id: "binary",
      subject: "dsa",
      group: "Binary search",
      level: "Beginner",
      title: "Find the insertion position",
      body: "Maintain a half-open interval [lo,hi). All elements before lo are smaller than the target. All elements from hi onward are at least the target. Each comparison discards half the remaining search space.\n\nWhen lo equals hi the boundary is known. On sorted input this costs O(log n) time and O(1) space compared with a linear scan.",
      example:
        "int lowerPosition(const vector<int>& a,int x){\n  int lo=0,hi=a.size();\n  while(lo<hi){\n    int mid=lo+(hi-lo)/2;\n    if(a[mid]<x) lo=mid+1;\n    else hi=mid;\n  }\n  return lo;\n}",
      task: "Trace [1,3,3,6] for 3 and 8. Test an empty vector.",
      answer:
        "Return 1 for the first 3, 4 for 8 and 0 for empty input. Never read a[lo] after the loop without checking bounds.",
      quiz: {
        q: "When a[mid] equals x, how do we find the first occurrence?",
        choices: ["Return immediately", "Set lo to mid + 1", "Set hi to mid"],
        correct: 2,
        why: "The first matching index may be further left, but mid remains a possible boundary.",
      },
      link: "https://leetcode.com/problems/search-insert-position/",
    },
    {
      id: "reverse",
      subject: "dsa",
      group: "Linked lists",
      level: "Beginner",
      title: "Reverse a linked list",
      body: "Store each successor before changing a link. At every step prev points to a reversed prefix and cur points to the untouched suffix. Moving forward through an already reversed link loses the suffix.\n\nUsing a stack needs O(n) extra memory. Reusing links needs O(1) extra space and O(n) time. The judge provides ListNode.",
      example:
        "ListNode* reverseList(ListNode* cur) {\n  ListNode* prev=nullptr;\n  while(cur){\n    ListNode* after=cur->next;\n    cur->next=prev;\n    prev=cur;\n    cur=after;\n  }\n  return prev;\n}",
      task: "Reverse 1 → 2 → 3 by hand. Which pointer is null after the final step?",
      answer:
        "After the first step prev is 1 and cur is 2. At the end cur is null and prev heads 3 → 2 → 1.",
      quiz: {
        q: "What must be saved before overwriting cur->next?",
        choices: [
          "The original successor",
          "The list length",
          "Only the tail value",
        ],
        correct: 0,
        why: "The saved pointer is the only route to the remaining suffix in this loop.",
      },
      link: "https://leetcode.com/problems/reverse-linked-list/",
    },
    {
      id: "reorder",
      subject: "dsa",
      group: "Linked lists",
      level: "Intermediate",
      title: "Reorder a list",
      body: "Split the list, reverse its second half, then alternate nodes. Start fast at head->next so the first half is never shorter. Cut the original link to avoid cycles.\n\nFor 1,2,3,4,5, split after 3 and reverse 4,5 to 5,4. Weave to get 1,5,2,4,3. This takes O(n) time and O(1) auxiliary space. Use reverseList from the reversal lesson.",
      example:
        "void reorder(ListNode* head){\n  if(!head) return;\n  auto slow=head, fast=head->next;\n  while(fast && fast->next){\n    slow=slow->next; fast=fast->next->next;\n  }\n  auto b=reverseList(slow->next);\n  slow->next=nullptr;\n  auto a=head;\n  while(b){\n    auto x=a->next, y=b->next;\n    a->next=b; b->next=x;\n    a=x; b=y;\n  }\n}",
      task: "Trace the merge for four nodes. What if you merge using the final cur of the reversal?",
      answer:
        "The halves become 1,2 and 4,3. Result is 1,4,2,3. The final cur is null, so use the returned reversed head.",
      quiz: {
        q: "Which half determines when to stop weaving?",
        choices: [
          "The shorter or equal second half",
          "The original full list",
          "Only the middle node",
        ],
        correct: 0,
        why: "The first half may contain a final unpaired node on an odd-length list.",
      },
      link: "https://leetcode.com/problems/reorder-list/",
    },
    {
      id: "stack",
      subject: "dsa",
      group: "Stacks",
      level: "Intermediate",
      title: "Next warmer day",
      body: "A decreasing stack stores unresolved indices. When the current temperature exceeds the top, this is the first warmer day for that index. Pop it and compute the distance.\n\nFor [70,69,72], day 2 resolves both earlier days. Each index enters and leaves once. O(n) time and O(n) auxiliary space versus scanning ahead from every day.",
      example:
        "vector<int> warmer(const vector<int>& t){\n  vector<int> ans(t.size()); stack<int> st;\n  for(int i=0;i<(int)t.size();++i){\n    while(!st.empty() && t[i]>t[st.top()]){\n      int j=st.top(); st.pop(); ans[j]=i-j;\n    }\n    st.push(i);\n  }\n  return ans;\n}",
      task: "Find the answer for [70,70,71,68].",
      answer:
        "[2,1,0,0]. Equal temperatures stay on the stack. Unresolved entries retain zero.",
      quiz: {
        q: "Why store indices?",
        choices: [
          "To sort temperatures",
          "To remove all duplicates",
          "To calculate waiting time",
        ],
        correct: 2,
        why: "Subtracting indices gives the number of days.",
      },
      link: "https://leetcode.com/problems/daily-temperatures/",
    },
    {
      id: "tree",
      subject: "dsa",
      group: "Binary trees",
      level: "Beginner",
      title: "Tree height by recursion",
      body: "Measure height here in nodes. An empty tree contributes zero. A node contributes one plus the larger child height. Both recursive calls use smaller subtrees.\n\nEvery node is visited once. Runtime is O(n). The call stack needs O(h), which can reach n for a chain.",
      example:
        "int depth(TreeNode* root){\n  if(!root) return 0;\n  return 1+max(depth(root->left),depth(root->right));\n}",
      task: "A root has one leaf on its left and a chain of three nodes on its right. Find the height in nodes and edges.",
      answer:
        "The longer child height is 3. Add 1 for the root for a total of 4 nodes or 3 edges.",
      quiz: {
        q: "What height does a single leaf return here?",
        choices: ["1", "0", "2"],
        correct: 0,
        why: "Both children return zero and the leaf adds one.",
      },
      link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
    },
    {
      id: "bfs",
      subject: "dsa",
      group: "Graphs",
      level: "Intermediate",
      title: "Breadth-first search",
      body: "A queue visits vertices in increasing edge distance from the source in an unweighted graph. Mark a vertex when enqueuing it to prevent duplicate work. An unreachable vertex keeps distance −1.\n\nUsing adjacency lists takes O(V+E) time and O(V) extra space. Start a separate traversal at each unvisited vertex if your goal is to visit every component.",
      example:
        "vector<int> distances(const vector<vector<int>>& g,int s){\n  vector<int> d(g.size(),-1); queue<int> q;\n  q.push(s); d[s]=0;\n  while(!q.empty()){\n    int u=q.front(); q.pop();\n    for(int v:g[u]) if(d[v]==-1){\n      d[v]=d[u]+1; q.push(v);\n    }\n  }\n  return d;\n}",
      task: "Use undirected edges 0–1, 0–2 and 1–3, plus isolated vertex 4. Start at 0.",
      answer:
        "Distances are [0,1,1,2,-1]. Starting again at 0 cannot discover vertex 4.",
      quiz: {
        q: "Which structure preserves the BFS layer order?",
        choices: ["FIFO queue", "LIFO stack", "Sorted set of vertex labels"],
        correct: 0,
        why: "First-in first-out processes the current layer before the next one.",
      },
      link: "https://leetcode.com/problems/find-if-path-exists-in-graph/",
    },
    {
      id: "dfs",
      subject: "dsa",
      group: "Graphs",
      level: "Intermediate",
      title: "Connected components",
      body: "A depth-first traversal follows unvisited neighbors, then backtracks. For an undirected graph one traversal visits exactly one component. A loop over all vertices supplies a fresh starting vertex when needed.\n\nPass visited by reference and use the current i as the starting point. Calling dfs(0) every time misses disconnected components. O(V+E) time and O(V) space.",
      example:
        "void visit(int u,const vector<vector<int>>& g,vector<bool>& seen){\n  seen[u]=true;\n  for(int v:g[u]) if(!seen[v]) visit(v,g,seen);\n}\nint components(const vector<vector<int>>& g){\n  vector<bool> seen(g.size()); int count=0;\n  for(int i=0;i<(int)g.size();++i) if(!seen[i]){\n    visit(i,g,seen); ++count;\n  }\n  return count;\n}",
      task: "Trace edges 0–1 and 2–3 with a fifth isolated vertex. Convert a matrix to neighbor lists for the linked problem.",
      answer:
        "Begin traversals at 0, 2 and 4. There are three components. For a matrix, scan each row for neighbor entries in O(V²).",
      quiz: {
        q: "Which vertex should start each new traversal?",
        choices: [
          "Always zero",
          "The current unvisited i",
          "Only vertices with neighbors",
        ],
        correct: 1,
        why: "Each unvisited vertex is part of a component missed by earlier traversals.",
      },
      link: "https://leetcode.com/problems/number-of-provinces/",
    },
    {
      id: "trie",
      subject: "dsa",
      group: "Tries",
      level: "Intermediate",
      title: "Prefix trees",
      body: "A trie shares path segments between words. Each edge represents a character. Reaching a node proves a prefix exists, while a terminal marker proves the complete word was inserted.\n\nWith lowercase English letters, a fixed child table gives O(L) lookup for a word of length L. Indices avoid owning raw pointers. Memory is proportional to the number of nodes times 26.",
      example:
        "struct Trie {\n  struct Node { int to[26]{}; bool end=false; };\n  vector<Node> t = vector<Node>(1);\n  void insert(const string& s){\n    int u=0;\n    for(char c:s){\n      int k=c-'a';\n      if(!t[u].to[k]){\n        t[u].to[k]=t.size(); t.emplace_back();\n      }\n      u=t[u].to[k];\n    }\n    t[u].end=true;\n  }\n};",
      task: "Insert apple. Sketch search for app, then insert app and repeat.",
      answer:
        "Follow the three edges, returning false on a missing edge. Return t[u].end at the final node. It changes from false to true after the second insert.",
      quiz: {
        q: "Which flag distinguishes a word from a prefix?",
        choices: ["Terminal marker", "Number of edges", "Root index"],
        correct: 0,
        why: "A complete word can also be a prefix of a longer word.",
      },
      link: "https://leetcode.com/problems/implement-trie-prefix-tree/",
    },
    {
      id: "dp",
      subject: "dsa",
      group: "Dynamic programming",
      level: "Advanced",
      title: "Word break",
      body: "Define dp[i] to mean that the first i characters can be split into dictionary words. The empty prefix is possible. For a split j, require both a reachable prefix dp[j] and a matching word at j.\n\nFor leetcode with leet and code, indices 0,4,8 become reachable. Iterating dictionary words at each position costs O(n × total dictionary characters) for nonempty words and O(n) extra space. Naive recursion can explore exponentially many splits.",
      example:
        "bool canSplit(const string& s,const vector<string>& words){\n  vector<bool> dp(s.size()+1); dp[0]=true;\n  for(size_t i=0;i<s.size();++i) if(dp[i]){\n    for(const auto& w:words)\n      if(w.size()<=s.size()-i && s.compare(i,w.size(),w)==0)\n        dp[i+w.size()]=true;\n  }\n  return dp.back();\n}",
      task: "Test catsandog with cat, cats, and, sand, dog. Which prefix lengths are reachable?",
      answer:
        "0, 3, 4 and 7. Both cat + sand and cats + and leave og. The final index 9 stays false.",
      quiz: {
        q: "Why is dp[0] true?",
        choices: [
          "The first word always matches",
          "Every character is valid",
          "An empty prefix needs no words",
        ],
        correct: 2,
        why: "This base case allows a matching word at index zero to start a solution.",
      },
      link: "https://leetcode.com/problems/word-break/",
    },
    {
      id: "keys",
      subject: "cs",
      group: "DBMS",
      level: "Beginner",
      title: "Keys and relationships",
      body: "A candidate key is a minimal set of columns that uniquely identifies a row. Pick one as the primary key. A foreign key requires a non-null reference to match a permitted key in the referenced table, unless the reference is allowed to be null.\n\nA student can take many courses and each course can have many students. Use a linking table and a composite key to prevent duplicate enrollment.",
      example:
        "CREATE TABLE Enrollment (\n  student_id INT REFERENCES Student(id),\n  course_id INT REFERENCES Course(id),\n  PRIMARY KEY (student_id, course_id)\n);",
      task: "Can students 1 and 2 take the same course? Can student 1 repeat the same course next semester in this design?",
      answer:
        "Students 1 and 2 can share a course. For repeat enrollment include semester in the composite key or reference a particular course offering.",
      quiz: {
        q: "What does the composite key here make unique?",
        choices: [
          "The student and course pair",
          "Each course alone",
          "Each student alone",
        ],
        correct: 0,
        why: "The pair must be unique even when each column separately repeats.",
      },
    },
    {
      id: "normal",
      subject: "cs",
      group: "DBMS",
      level: "Intermediate",
      title: "Normalization through 3NF",
      body: "In first normal form each field holds a single value from its domain. Second normal form removes dependencies of non-prime attributes on only part of a candidate key. Third normal form requires each nontrivial dependency X → A to have a superkey X or a prime attribute A.\n\nConsider enrollment keyed by (student, course). Student name depends only on student. Course name depends only on course. Storing them in every enrollment creates repeated edits.",
      example:
        "Student(student_id, student_name, dept_id)\nDepartment(dept_id, dept_name)\nCourse(course_id, course_name)\nEnrollment(student_id, course_id, grade)",
      task: "Why keep dept_name out of Student when each department has one name and many students?",
      answer:
        "student_id determines dept_id, which determines dept_name. Putting the name in Department avoids repeating a transitive dependency for each student.",
      quiz: {
        q: "Which attribute depends on the entire enrollment key here?",
        choices: ["Student name", "Grade for this enrollment", "Course name"],
        correct: 1,
        why: "A grade is specific to this student taking this course.",
      },
    },
    {
      id: "joins",
      subject: "cs",
      group: "SQL",
      level: "Beginner",
      title: "Joins and missing rows",
      body: "An inner join returns matching row pairs. A left join also keeps unmatched rows from the left side and fills right-side fields with NULL. Matching multiple rows duplicates the left row in the output.\n\nTo count listings for every owner, group by owner and count a non-null right-side key. COUNT(*) would count the placeholder row too.",
      example:
        "SELECT u.id, COUNT(l.id) AS listings\nFROM users u LEFT JOIN listings l ON l.owner_id = u.id\nGROUP BY u.id;",
      task: "Count only published listings while keeping owners who have none.",
      answer:
        "Add AND l.published = TRUE to the ON condition. Putting it in WHERE would discard the NULL-extended rows.",
      quiz: {
        q: "What does COUNT(l.id) return for an unmatched user?",
        choices: ["1", "NULL", "0"],
        correct: 2,
        why: "COUNT(expression) skips NULL values.",
      },
    },
    {
      id: "group",
      subject: "cs",
      group: "SQL",
      level: "Intermediate",
      title: "Grouping and filtering",
      body: "WHERE filters individual rows before grouping. GROUP BY creates one result per group. HAVING filters the aggregate results. Write down what one output row represents before choosing the group key.",
      example:
        "SELECT city, AVG(price) AS average_price\nFROM listings\nWHERE active = TRUE\nGROUP BY city\nHAVING COUNT(*) >= 3\nORDER BY average_price DESC;",
      task: "Delhi has active prices 100, 200, 300 and an inactive price 800. Agra has two active listings. Predict the result.",
      answer:
        "Delhi appears with average 200. Agra is filtered out by the minimum group size.",
      quiz: {
        q: "Which clause filters completed groups?",
        choices: ["HAVING", "WHERE", "FROM"],
        correct: 0,
        why: "HAVING can test aggregate values after rows are grouped.",
      },
    },
    {
      id: "acid",
      subject: "cs",
      group: "DBMS",
      level: "Intermediate",
      title: "Transactions and isolation",
      body: "Atomicity makes a transaction all-or-nothing. Consistency concerns preserving declared rules and application invariants. Isolation controls interaction with concurrent transactions. Durability concerns committed changes surviving failures.\n\nA transfer must debit and credit together. Verify the source has sufficient funds and the destination exists. Roll back on any failed check.",
      example:
        "BEGIN;\nUPDATE accounts SET balance=balance-50 WHERE id=1 AND balance>=50;\n-- Check one affected row, otherwise roll back.\nUPDATE accounts SET balance=balance+50 WHERE id=2;\n-- Check one affected row before committing.\nCOMMIT;",
      task: "The first update changes zero rows. Why would a blind commit be wrong?",
      answer:
        "Crediting the destination without a debit increases the total. Abort before crediting. A transaction alone cannot tell which business result you intended.",
      quiz: {
        q: "Which property groups both writes into one outcome?",
        choices: ["Durability", "Indexing", "Atomicity"],
        correct: 2,
        why: "Atomicity prevents committing a partial transfer when the transaction is aborted.",
      },
    },
    {
      id: "dns",
      subject: "cs",
      group: "Computer networks",
      level: "Beginner",
      title: "DNS resolution",
      body: "DNS maps names to records. A client usually asks a recursive resolver. On a cache miss it can follow referrals from root servers to a top-level domain and then to an authoritative server.\n\nAn A record holds an IPv4 address. AAAA holds IPv6. TTL tells caches how long they may normally reuse an answer. A DNS lookup does not request the page itself.",
      example: "nslookup example.com\nnslookup -type=AAAA example.com",
      task: "Why might two users see different addresses just after a domain change?",
      answer:
        "Resolvers may have cached answers at different times. Geographic routing and multiple valid records can also yield different addresses.",
      quiz: {
        q: "Which record type carries an IPv6 address?",
        choices: ["AAAA", "A", "MX"],
        correct: 0,
        why: "AAAA stores IPv6. MX identifies mail exchangers.",
      },
    },
    {
      id: "tcp",
      subject: "cs",
      group: "Computer networks",
      level: "Beginner",
      title: "TCP and UDP",
      body: "TCP presents an ordered byte stream with retransmission, congestion control and flow control. The application defines message boundaries. UDP preserves datagram boundaries and provides no built-in delivery or ordering guarantee.\n\nFor a real-time call a late audio sample may have little value. For a file transfer every byte matters. Applications can build additional reliability mechanisms over UDP.",
      example:
        "TCP connection setup\nClient → SYN → Server\nClient ← SYN + ACK ← Server\nClient → ACK → Server",
      task: "If an app writes two messages to TCP, can the receiver assume two reads return exactly those messages?",
      answer:
        "No. A read may contain a partial message or several messages. Use a length prefix or delimiter.",
      quiz: {
        q: "Which transport preserves datagram boundaries?",
        choices: ["TCP", "UDP", "Both always"],
        correct: 1,
        why: "UDP delivers individual datagrams when they arrive. TCP delivers bytes.",
      },
    },
    {
      id: "subnet",
      subject: "cs",
      group: "Computer networks",
      level: "Intermediate",
      title: "IPv4 subnetting",
      body: "A /n prefix reserves n high bits for the network. IPv4 has 32 bits, so a /26 has six host bits and 64 addresses. In a conventional /26 subnet the network and broadcast addresses leave 62 usable host addresses.\n\nA /26 boundary repeats every 64 addresses in the final octet. Locate the block containing the host before calculating the broadcast.",
      example:
        "192.168.1.75/26\nMask       255.255.255.192\nNetwork    192.168.1.64\nBroadcast  192.168.1.127",
      task: "Find the range containing 192.168.1.155/27.",
      answer:
        "A /27 has 32 addresses. The block runs from .128 to .159 with ordinary host addresses .129 through .158.",
      quiz: {
        q: "How many total addresses are in a /28 subnet?",
        choices: ["16", "14", "28"],
        correct: 0,
        why: "Four remaining bits give 2⁴ addresses before reservations.",
      },
    },
    {
      id: "process",
      subject: "cs",
      group: "Operating systems",
      level: "Beginner",
      title: "Processes and threads",
      body: "A process has its own virtual address space and resources. Threads in one process share that space but have separate execution state including a stack and register context. Shared data makes communication convenient and introduces races.\n\nA context switch saves one running state and restores another. Concurrency can happen on one core through interleaving. Parallel execution needs multiple execution resources.",
      example:
        "Counter starts at 0\nThread A reads 0    Thread B reads 0\nThread A writes 1   Thread B writes 1",
      task: "Why can two increments produce 1? Give one way to preserve both updates.",
      answer:
        "Both read the old value before either writes. Use an atomic increment or protect the entire read-modify-write operation with a mutex.",
      quiz: {
        q: "What does each thread normally have separately?",
        choices: ["Process heap", "Call stack", "Program code"],
        correct: 1,
        why: "Independent call stacks preserve each thread’s active functions and local execution state.",
      },
    },
    {
      id: "schedule",
      subject: "cs",
      group: "Operating systems",
      level: "Intermediate",
      title: "CPU scheduling",
      body: "Turnaround time is completion minus arrival. For a workload with only CPU bursts, waiting time is turnaround minus CPU burst time. Response time measures delay until first execution.\n\nFirst come first served runs in arrival order. Round robin rotates runnable jobs using a time quantum, improving early response at the cost of context switches.",
      example:
        "Both arrive at time 0. Bursts A = 5, B = 3.\nFCFS: A [0,5), B [5,8)\nRound robin q=2: A [0,2), B [2,4), A [4,6), B [6,7), A [7,8)",
      task: "Compute round robin waiting times, ignoring switch overhead.",
      answer:
        "A finishes at 8 and waits 8−5 = 3. B finishes at 7 and waits 7−3 = 4. Average waiting time is 3.5.",
      quiz: {
        q: "When does B first receive CPU time in the round robin example?",
        choices: ["5", "2", "7"],
        correct: 1,
        why: "A uses the first two time units, then B begins.",
      },
    },
    {
      id: "deadlock",
      subject: "cs",
      group: "Operating systems",
      level: "Intermediate",
      title: "Deadlocks and lock order",
      body: "Deadlock can occur when a set of tasks waits indefinitely for resources held by one another. Four necessary conditions are mutual exclusion, hold and wait, no preemption of the resources, and circular wait.\n\nA shared global order for acquiring locks prevents cycles if all participating tasks obey it. This does not by itself guarantee fairness.",
      example: "Task A holds X, waits for Y\nTask B holds Y, waits for X",
      task: "Let both tasks acquire X before Y. If B gets X first, describe what happens next.",
      answer:
        "A waits for X without holding Y. B can take Y, finish and release both. The cycle cannot form.",
      quiz: {
        q: "Which condition does a global lock order break?",
        choices: ["Circular wait", "Mutual exclusion", "Resource ownership"],
        correct: 0,
        why: "A cycle cannot follow strictly increasing lock ranks back to its starting point.",
      },
    },
    {
      id: "memory",
      subject: "cs",
      group: "Operating systems",
      level: "Intermediate",
      title: "Paging and address translation",
      body: "Virtual memory divides an address into a virtual page number and an offset. A page table maps the page to a physical frame. The offset is unchanged. A translation lookaside buffer caches recent translations.\n\nA TLB miss may be satisfied by a page table walk. A page fault requires operating system handling, for example when a valid page is currently absent.",
      example:
        "Page size = 4096 bytes\nVirtual address = 9000\nPage = 9000 / 4096 rounded down = 2\nOffset = 9000 − 8192 = 808",
      task: "If virtual page 2 maps to frame 5, find the physical address.",
      answer:
        "5 × 4096 + 808 = 21288. The low 12 bits of a 4 KiB page give the offset.",
      quiz: {
        q: "How many offset bits does a 4 KiB page need?",
        choices: ["4", "12", "10"],
        correct: 1,
        why: "4096 equals 2¹².",
      },
    },
    {
      id: "oop",
      subject: "cs",
      group: "OOP in C++",
      level: "Beginner",
      title: "Encapsulation and invariants",
      body: "Encapsulation puts state and the operations that maintain it behind an interface. An invariant is a rule that should hold whenever a public operation finishes. For a stock counter that rule might be a nonnegative quantity.\n\nMake fields private and expose operations with domain meaning. This also lets the internal storage change without rewriting callers.",
      example:
        "class Stock {\n  int qty=10;\npublic:\n  bool take(int n) {\n    if(n<=0 || n>qty) return false;\n    qty-=n; return true;\n  }\n  int left() const { return qty; }\n};",
      task: "Call take(7), take(4) and take(-1). Predict the final quantity.",
      answer:
        "Only the first call succeeds. The final quantity is 3. Subtracting a negative value would otherwise increase stock.",
      quiz: {
        q: "What protects the nonnegative quantity rule?",
        choices: [
          "Validated operations on private state",
          "A public writable field",
          "A class name",
        ],
        correct: 0,
        why: "Callers cannot bypass the check through ordinary direct writes.",
      },
    },
    {
      id: "poly",
      subject: "cs",
      group: "OOP in C++",
      level: "Intermediate",
      title: "Runtime polymorphism",
      body: "Overloading chooses between signatures at compile time. Overriding provides a derived implementation of a virtual function. Calling through a base reference or pointer dispatches according to the object’s runtime type.\n\nUse override so the compiler catches signature mismatches. A virtual base destructor supports deleting a derived object through a base pointer.",
      example:
        "struct Shape {\n  virtual double area() const = 0;\n  virtual ~Shape() = default;\n};\nstruct Square : Shape {\n  double side=3;\n  double area() const override { return side*side; }\n};",
      task: "Create a Square and bind a Shape reference to it. What does area() return?",
      answer:
        "Square s; Shape& r=s; r.area() returns 9. A reference preserves the dynamic type.",
      quiz: {
        q: "Which keyword asks the compiler to verify an override?",
        choices: ["static", "friend", "override"],
        correct: 2,
        why: "A mismatched signature marked override causes a compile-time error.",
      },
    },
    {
      id: "groom",
      subject: "growth",
      group: "Grooming",
      level: "Beginner",
      title: "Build a five-minute routine",
      body: "Choose a few repeatable steps that make you feel ready before a class or interview. Start with clean clothes, tidy hair, clean glasses if you use them, and a quick check for lint or loose threads.\n\nSet out what you need the night before. Evaluate the routine by whether it feels comfortable and saves you time.",
      example:
        "Evening   Choose a clean outfit and pack your bag.\nMorning   Tidy hair and check clothes in daylight.\nLeaving   Check essentials once.",
      task: "Prepare an outfit for tomorrow using what you already own. Time the morning routine.",
      answer:
        "Write the one step that slowed you down in your notes. Move that step to the evening and try again.",
      quiz: {
        q: "What is a useful measure of a routine?",
        choices: [
          "It needs new products daily",
          "You can repeat it comfortably",
          "It takes longer every week",
        ],
        correct: 1,
        why: "A routine you can repeat helps remove last-minute decisions.",
      },
    },
    {
      id: "style",
      subject: "growth",
      group: "Grooming",
      level: "Beginner",
      title: "Dress for an interview",
      body: "Start with the expected setting. Choose clothes that fit comfortably when sitting, standing and reaching for a notebook. On camera, check lighting and background with the same setup you plan to use.\n\nKeep one reliable combination ready. This leaves more attention for the conversation.",
      example:
        "Check the invitation for a dress code.\nSit in the outfit for five minutes.\nCheck the webcam frame and microphone.",
      task: "Do a short mock introduction on camera. Pick one distraction you can fix before an interview.",
      answer:
        "Examples include moving a bright light out of the frame, clearing a busy background or choosing a quieter place.",
      quiz: {
        q: "What should guide the first outfit decision?",
        choices: [
          "The setting and dress code",
          "The most expensive option",
          "A random trend",
        ],
        correct: 0,
        why: "Context helps you choose an appropriate and comfortable outfit.",
      },
    },
    {
      id: "voice",
      subject: "growth",
      group: "Voice",
      level: "Beginner",
      title: "Speak with deliberate pauses",
      body: "A pause separates ideas and gives a listener time to follow. Take a short paragraph and mark where one thought ends. Read it at a comfortable pitch and volume, leaving a small beat at each mark.\n\nUse your phone to record two takes. Listen for rushed endings and unclear words. Choose one phrase to practise again.",
      example:
        "I built Vistara. / It helps people find stays. / I worked on listing creation, reviews and ownership checks.",
      task: "Explain an Express middleware in 30 seconds. Record a natural take and another with two planned pauses.",
      answer:
        "Compare how easy it is to hear the purpose, the example and the result. Note which pause made a difference.",
      quiz: {
        q: "Where is a natural pause useful?",
        choices: [
          "In every multi-syllable word",
          "Between two complete ideas",
          "Only at the very end",
        ],
        correct: 1,
        why: "Pauses can signal the structure of an explanation.",
      },
    },
    {
      id: "confidence",
      subject: "growth",
      group: "Confidence",
      level: "Beginner",
      title: "Small social challenges",
      body: "Choose a small action you control. Asking one clear question after class is measurable. Trying to impress everyone depends on reactions you cannot control.\n\nWrite your prediction before you act. Afterwards, write what actually happened without guessing what somebody else thought.",
      example:
        "Action      Ask a classmate how they approached a problem.\nPrediction  I might lose my train of thought.\nFallback    Ask which example helped them.",
      task: "Try one low-pressure conversation today. Record one observation and one next step.",
      answer:
        "A useful note might read, “I asked about BFS. We compared queue implementations. Next time I’ll ask a follow-up.”",
      quiz: {
        q: "Which goal is directly under your control?",
        choices: [
          "Ask one specific question",
          "Make everyone agree",
          "Receive a compliment",
        ],
        correct: 0,
        why: "Your own action gives a clear way to practise.",
      },
    },
    {
      id: "explain",
      subject: "growth",
      group: "Communication",
      level: "Beginner",
      title: "Explain a technical idea clearly",
      body: "Begin with the problem your listener cares about. Explain one mechanism and show a concrete example. Pause before offering further detail so the listener can steer the explanation.\n\nUse the same idea with two different audiences. A teammate might want the implementation. A customer may care most about the visible result.",
      example:
        "Problem   Two customers want the final seat.\nMechanism Check and decrement in one database operation.\nResult    Only one request succeeds.",
      task: "Explain a closure to a classmate without using the term lexical environment. Then give the formal definition.",
      answer:
        "Start with a counter that remembers its count between calls. Then explain how the returned function retains access to the enclosing scope.",
      quiz: {
        q: "What usually helps a listener connect a concept to an outcome?",
        choices: [
          "A long list of terms",
          "A concrete example",
          "Faster delivery",
        ],
        correct: 1,
        why: "An example makes the mechanism observable.",
      },
    },
    {
      id: "interview",
      subject: "growth",
      group: "Career",
      level: "Intermediate",
      title: "Tell a project story",
      body: "A clear project story covers the situation, your task, the action you took and the result. Spend most of your time on the decision you made and how you tested it.\n\nUse a real debugging incident. If you have no measured speedup, describe an observable change and the test that confirmed it.",
      example:
        "Situation  An API request failed after deployment.\nTask       Identify the failing layer.\nAction     Inspect the network response and server logs.\nResult     Explain what changed and how you verified it.",
      task: "Write a 60-second answer about a bug you actually fixed in BullEdge or Vistara.",
      answer:
        "Replace each general statement with a concrete symptom, test or observation. Keep claims limited to what you can demonstrate.",
      quiz: {
        q: "What makes a result credible?",
        choices: [
          "An invented statistic",
          "A list of frameworks",
          "A reproducible check",
        ],
        correct: 2,
        why: "A concrete before-and-after check supports your claim.",
      },
    },
    {
      id: "habit",
      subject: "growth",
      group: "Habits",
      level: "Beginner",
      title: "Make study sessions repeatable",
      body: "Attach a small action to a reliable cue. Decide what counts as a minimum session on a busy day. A practical start is to open one due revision after lunch and explain it from memory.\n\nEnd by leaving a specific next action. This reduces the time spent deciding what to do tomorrow.",
      example:
        "After lunch → one revision → one practice attempt\nNext action → trace a sliding window for target 7",
      task: "Write a cue and a minimum session that fit your actual timetable.",
      answer:
        "For example, after opening my laptop for the evening I will answer one quiz and write down any error. Adjust the cue if it rarely happens.",
      quiz: {
        q: "Which plan gives a clear starting signal?",
        choices: [
          "Study more someday",
          "After lunch, open one due topic",
          "Wait for motivation",
        ],
        correct: 1,
        why: "A specific cue makes it clear when to begin.",
      },
    },
    {
      id: "review",
      subject: "growth",
      group: "Reflection",
      level: "Beginner",
      title: "Run a weekly review",
      body: "Separate time spent from evidence of understanding. Choose one topic you can teach, one that still needs a hint and one you avoided. Use the evidence to choose a small priority for next week.\n\nA useful mistake note names the exact step, the reason it failed and the test that would catch it next time.",
      example:
        "Can teach   BFS queue order\nNeeds work  Saving next before reversing a link\nNext test   Reverse a two-node list from memory",
      task: "Review your last three attempts and schedule the hardest one for another pass.",
      answer:
        "Open that topic, save the failing example in a note and use the revision control to add it to the queue.",
      quiz: {
        q: "What is strong evidence of recall?",
        choices: [
          "Solving a new example unaided",
          "Recognizing a familiar heading",
          "Scrolling through notes",
        ],
        correct: 0,
        why: "Generating an answer gives a more direct check than recognizing text.",
      },
    },
  ],
  marks: {},
  activity: {},
  dark: false,
};
