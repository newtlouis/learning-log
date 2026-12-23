import { createServer, type IncomingMessage, type Server } from "node:http";
import { toFieldErrors } from "./errors.js";
import { quoteInputSchema } from "./schema.js";

const MAX_BODY_BYTES = 100_000;

async function readJson(req: IncomingMessage): Promise<unknown> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) throw new Error("too large");
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

export function createApp(): Server {
  return createServer(async (req, res) => {
    const send = (status: number, body: unknown) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };

    if (req.method !== "POST" || req.url !== "/quotes") {
      return send(404, { error: "not found" });
    }

    let body: unknown;
    try {
      body = await readJson(req);
    } catch {
      return send(400, { error: "body must be valid JSON under 100 KB" });
    }

    // After this line, `result.data` has the output type: no casts needed.
    const result = quoteInputSchema.safeParse(body);
    if (!result.success) {
      return send(422, { errors: toFieldErrors(result.error) });
    }
    const { customerEmail, totalCents } = result.data;
    send(201, { customerEmail, totalCents });
  });
}

// Start only when run directly (npm start), not when imported by tests.
if (process.argv[1]?.endsWith("server.ts")) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => console.log(`Listening on http://localhost:${port}`));
}
