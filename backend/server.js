import express                 from "express";
import cors                    from "cors";
import { UPLOADS_DIR }         from "./config/multerConfig.js";
import { initWebSocketServer } from "./websocket/wsServer.js";
import { fileRoutes }          from "./routes/fileRoutes.js";
import searchRoutes            from "./routes/searchRoutes.js";
import roomRoutes              from "./routes/roomRoutes.js";
import reportRoutes            from "./routes/reportRoutes.js";
import logger                  from "./utils/logger.js";

const app  = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(UPLOADS_DIR));
app.use("/api", fileRoutes);
app.use("/api", searchRoutes);
app.use("/api", roomRoutes);
app.use("/api", reportRoutes);

app.get("/ping", (_req, res) => res.json({ ok: true }));

const httpServer = app.listen(PORT, "0.0.0.0", () => {
  logger.info(`Node server on http://0.0.0.0:${PORT}`);
  logger.info(`Python search service should be on http://0.0.0.0:8001`);
});

initWebSocketServer(httpServer);