import { useEffect, useState } from "react";
import { Play, SquarePen, Save } from "lucide-react";
import type { Lesson } from "./storage";

// Run only on a deliberate click. No backend endpoint executes student code.
// The iframe has an opaque origin. A disposable worker keeps loops off the UI thread.
function runner(code: string) {
  const source = JSON.stringify(code).replaceAll("<", "\\u003c");
  return `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; worker-src blob:; style-src 'unsafe-inline'">
 <style>pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:10px;font:14px/1.6 monospace}</style>
 <pre>Running…</pre><script>
 const output=document.querySelector('pre')
 const shim="console.log=(...args)=>postMessage(args.map(x=>{try{return typeof x==='object'?JSON.stringify(x):String(x)}catch{return String(x)}}).join(' '));console.error=console.warn=console.log;\\n"
 const file=new Blob([shim,${source}],{type:'text/javascript'})
 const w=new Worker(URL.createObjectURL(file))
 let log=''
 w.onmessage=e=>{
  log+=String(e.data).slice(0,4000)+'\\n'
  output.textContent=log
  if(log.length>12000)w.terminate()
 }
 w.onerror=e=>{output.textContent=e.message||'Check your JavaScript syntax.';w.terminate()}
 setTimeout(()=>{w.terminate();if(output.textContent==='Running…')output.textContent='Stopped after 2 seconds. Use console.log to print a result.'},2000)
 </script>`;
}
function starter(t: Lesson) {
  if (t.id === "layout")
    return (
      '<div class="listings"><div>Delhi</div><div>Agra</div><div>Meerut</div></div>\n<style>\n.listings > div {background:peachpuff; padding:14px}\n' +
      t.example +
      "\n</style>"
    );
  if (t.id === "flex")
    return (
      '<div class="toolbar"><span>★</span><span class="title">My very long project name</span><button class="save">Save</button></div>\n<style>\n' +
      t.example +
      "\n</style>"
    );
  if (t.id === "arrays-js") return t.example + "\nconsole.log(total)";
  return t.example;
}
export function Practice({
  topic: t,
  draft,
  store,
}: {
  topic: Lesson;
  draft?: string;
  store: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState(draft ?? starter(t));
  const [result, run] = useState<{ html: string; id: number }>();
  const js = ["closures", "loop", "arrays-js"].includes(t.id);
  const html = ["layout", "flex", "html"].includes(t.id);
  const dirty = code !== (draft ?? starter(t));
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    if (dirty) window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  function execute() {
    const doc = js
      ? runner(code)
      : "<!doctype html><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'\">" +
        code;
    run({ html: doc, id: Date.now() });
  }
  return (
    <div className="mt-4">
      <button
        className="btn"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <SquarePen />
        {open
          ? "Hide practice area"
          : draft !== undefined
            ? "Open draft"
            : "Practice here"}
      </button>
      {open && (
        <div className="mt-4">
          <p className="muted mb-3">
            {js
              ? "JavaScript console · 2 second limit. Use console.log for output."
              : html
                ? "HTML and CSS preview · scripts and form submissions are disabled."
                : "Use this scratchpad to work through the task. Save your draft before leaving. Run code in your own development environment."}
          </p>
          <textarea
            className="draft"
            aria-label="Practice draft"
            rows={10}
            spellCheck={false}
            maxLength={30000}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {(js || html) && (
              <button className="btn primary" onClick={execute}>
                <Play />
                {js ? "Run JS" : "Preview"}
              </button>
            )}
            <button className="btn" onClick={() => store(code)}>
              <Save />
              {draft === code ? "Draft saved" : "Save draft"}
            </button>
            <button
              className="back ml-auto"
              onClick={() => {
                if (confirm("Reset the editor to the lesson example?")) {
                  setCode(starter(t));
                  run(undefined);
                }
              }}
            >
              Reset
            </button>
          </div>
          {result && (
            <iframe
              key={result.id}
              sandbox={js ? "allow-scripts" : ""}
              className="preview"
              title="Practice output"
              srcDoc={result.html}
            />
          )}
        </div>
      )}
    </div>
  );
}
