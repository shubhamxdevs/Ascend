import { build } from "vite";
import { readFile, writeFile } from "node:fs/promises";
const result = await build({
  build: {
    write: false,
    cssCodeSplit: false,
    rollupOptions: { output: { format: "iife", inlineDynamicImports: true } },
  },
  define: { "import.meta.env.PORTABLE": "true" },
});
const css = result.output.find((a) => a.fileName.endsWith(".css")).source;
const js = result.output.find((a) => a.type === "chunk").code;
const doc = (await readFile("index.html", "utf8"))
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script.*?<\/script>/,
    () => "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script>",
  );
const notices = await readFile("THIRD-PARTY-NOTICES.txt", "utf8");
await writeFile(
  "Ascend.html",
  doc + "\n<!-- " + notices.replaceAll("--", "- -") + " -->",
);
