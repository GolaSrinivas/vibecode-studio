const express = require("express");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.send(`
    <html>
      <body style="font-family: system-ui, sans-serif; background: #09090b; color: #fafafa; display: grid; place-items: center; min-height: 100vh; margin: 0;">
        <div style="text-align: center;">
          <h1>Express.js Server Running</h1>
          <p>Try visiting <code>/api/health</code> for a JSON response.</p>
        </div>
      </body>
    </html>
  `);
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Express server listening on port ${port}`);
});
