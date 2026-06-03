import { Router } from "express";
import { upload } from "../config/multerConfig.js";   // ← from its own file now
import { handleFileUpload } from "../handlers/fileHandler.js";

export const fileRoutes = Router();

fileRoutes.post("/upload", upload.single("file"), handleFileUpload);