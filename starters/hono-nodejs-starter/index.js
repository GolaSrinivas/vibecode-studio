import { serve } from "@hono/node-server";
import { Hono } from "hono";

const app = new Hono();

app.get("/", (c) => {
  return c.html(`
    <html>
      <body style="font-family: system-ui, sans-serif; background: #09090b; color: #fafafa; display: grid; place-items: center; min-height: 100vh; margin: 0;">
        <div style="text-align: center;">
          <h1>Hono Server Running</h1>
          <p>Visit <code>/api/hello</code> to test the JSON API.</p>
        </div>
      </body>
    </html>
  `);
});

app.get("/api/hello", (c) => {
  return c.json({ message: "Hello from Hono!" });
});

const port = Number(process.env.PORT) || 3000;
console.log(`Hono server running on http://localhost:${port}`);
serve({ fetch: app.fetch, port });
