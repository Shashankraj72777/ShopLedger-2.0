import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const files = {
  "/": "index.html",
  "/index.html": "index.html",
  "/style.css": "style.css",
};
for (const key of ["app", "sample", "core", "icons"])
  files["/src/" + key + ".mjs"] = "src/" + key + ".mjs";
const server = createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  if (!Object.hasOwn(files, path)) return res.writeHead(404).end();
  const type = path.endsWith("css")
    ? "text/css"
    : path.endsWith("mjs")
      ? "application/javascript"
      : "text/html";
  try {
    res
      .writeHead(200, {
        "Content-Type": type + "; charset=utf-8",
        "Cache-Control": "no-store",
      })
      .end(await readFile(new URL(files[path], import.meta.url)));
  } catch {
    res.end();
  }
});
server.listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + server.address().port),
);
