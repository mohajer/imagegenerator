import express from "express";
import multer from "multer";
import { loadEnv } from "./env.js";
import { convertImageBuffer } from "./convert.js";
import { BACKGROUND_OPTIONS, STYLE_OPTIONS } from "./prompt.js";
import {
  getApiKey,
  getDefaultModel,
  validateConvertOptions,
} from "./validate.js";

loadEnv();

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

const PORT = Number(process.env.PORT) || 3000;

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/options", (_req, res) => {
  res.json({
    backgrounds: BACKGROUND_OPTIONS,
    styles: STYLE_OPTIONS,
    aspectRatios: ["1:1", "4:3", "3:4", "16:9", "9:16"],
    sizes: ["1K", "2K", "4K"],
    defaultModel: getDefaultModel(),
  });
});

app.post("/api/convert", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Missing image file. Use form field 'image'." });
    }

    const options = validateConvertOptions({
      background: req.body.background,
      style: req.body.style,
      aspectRatio: req.body.aspectRatio ?? req.body["aspect-ratio"],
      imageSize: req.body.size ?? req.body.imageSize,
    });

    const result = await convertImageBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      apiKey: getApiKey(),
      model: req.body.model ?? getDefaultModel(),
      background: options.background,
      style: options.style,
      promptExtra: req.body.prompt ?? "",
      aspectRatio: options.aspectRatio,
      imageSize: options.imageSize,
    });

    const responseFormat = req.query.format ?? req.body.format ?? "image";

    if (responseFormat === "json") {
      return res.json({
        mimeType: result.mimeType,
        image: result.dataUrl,
        description: result.description,
        usage: result.usage,
      });
    }

    if (result.description) {
      res.setHeader("X-Model-Description", result.description.slice(0, 500));
    }

    res.setHeader("Content-Type", result.mimeType);
    return res.send(result.buffer);
  } catch (error) {
    const status = error.message.includes("Missing OPENROUTER_API_KEY") ? 503 : 400;
    return res.status(status).json({ error: error.message });
  }
});

app.use((error, _req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "Image file exceeds 15 MB limit." });
    }
    return res.status(400).json({ error: error.message });
  }
  return next(error);
});

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Shop Image Builder API listening on http://localhost:${PORT}`);
});
