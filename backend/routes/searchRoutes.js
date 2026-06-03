import { Router } from "express";
import http from "http";

const router = Router();

router.post("/search", (req, res) => {
  const body = JSON.stringify(req.body);

  const options = {
    hostname: "localhost",
    port:     8001,
    path:     "/api/search",
    method:   "POST",
    headers: {
      "Content-Type":   "application/json",
      "Content-Length": Buffer.byteLength(body),
    },
  };

  const pythonReq = http.request(options, (pythonRes) => {
    let data = "";
    pythonRes.on("data", (chunk) => { data += chunk; });
    pythonRes.on("end", () => {
      try {
        res.json(JSON.parse(data));
      } catch {
        res.status(500).json({ ok: false, error: "Invalid response from search service" });
      }
    });
  });

  pythonReq.on("error", () => {
    res.status(503).json({
      ok:    false,
      error: "Search service unavailable. Is the Python server running?",
    });
  });

  pythonReq.write(body);
  pythonReq.end();
});

export default router;