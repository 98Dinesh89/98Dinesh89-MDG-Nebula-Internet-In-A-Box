import { Router } from "express";
import db         from "../storage/database.js";

const router = Router();

const insertReport = db.prepare(`
  INSERT INTO reports (reporter_username, reported_username, room_name, reason)
  VALUES (@reporter_username, @reported_username, @room_name, @reason)
`);

// POST /api/report
// Body: { reporterUsername, reportedUsername, room, reason }
router.post("/report", (req, res) => {
  const { reporterUsername, reportedUsername, room, reason } = req.body;

  if (!reporterUsername || !reportedUsername || !room || !reason) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (reporterUsername === reportedUsername) {
    return res.status(400).json({ error: "You cannot report yourself" });
  }

  if (reason.trim().length < 5) {
    return res.status(400).json({ error: "Please provide a reason (min 5 characters)" });
  }

  insertReport.run({
    reporter_username: reporterUsername,
    reported_username: reportedUsername,
    room_name:         room,
    reason:            reason.trim(),
  });

  res.json({ ok: true });
});

export default router;