import { Router } from "express";
import { upload } from "../config/multerConfig.js";   
import { handleFileUpload } from "../handlers/fileHandler.js";

export const fileRoutes = Router();

fileRoutes.post("/upload", upload.single("file"), handleFileUpload);