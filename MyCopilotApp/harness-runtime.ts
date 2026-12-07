// HARNESS: not from the docs. One Node server on :8153 that hosts a separate Copilot Runtime per
// doc page at /api/<page-id>/copilotkit, built from each page's pages/<id>/runtime.ts
// (default export: a CopilotRuntime, written from that page's own server snippet, verbatim where
// the page shows one). The quickstart keeps the doc's own server.ts on :8151.
// Page apps reach it at http://10.0.2.2:8153/api/<page-id>/copilotkit (Android emulator).
import { createServer } from "node:http";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { RUNTIMES } from "./pages/runtimes";

// Each page gets both transports the provider can pick: multi-route (GET /info, POST /agent/:id/run, ...)
// and single-route (one POST to the base path with a { method, params, body } envelope). The provider's
// default "auto" transport falls back to single-route when its GET /info fails, and a multi-route-only
// listener then rejects every request ("single-route request envelope ... matched no route", hitl 2026-12-06).
const listeners = Object.fromEntries(
  Object.entries(RUNTIMES).map(([id, runtime]) => [
    id,
    {
      multi: createCopilotNodeListener({ runtime, basePath: `/api/${id}/copilotkit`, cors: true }),
      single: createCopilotNodeListener({ runtime, basePath: `/api/${id}/copilotkit`, cors: true, mode: "single-route" }),
    },
  ]),
);

const port = Number(process.env.PORT ?? 8153);
createServer((req, res) => {
  const m = req.url?.match(/^\/api\/([\w-]+)\/copilotkit(\/[^?]*)?\/?(\?.*)?$/);
  const l = m ? listeners[m[1]] : undefined;
  if (!l) { res.writeHead(404).end(`HARNESS: no runtime for ${req.url}`); return; }
  // A POST to the bare base path is a single-route envelope; everything else is multi-route.
  const bare = !m![2] || m![2] === "/";
  return (req.method === "POST" && bare ? l.single : l.multi)(req, res);
}).listen(port, () => console.log(`harness runtimes on :${port}: ${Object.keys(listeners).join(", ") || "(none)"}`));
