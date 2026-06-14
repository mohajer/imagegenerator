import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, extname } from "node:path";

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

const ALLOWED_MIMES = new Set(Object.values(MIME_BY_EXT));

export function getMimeType(filePath) {
  const ext = extname(filePath).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) {
    throw new Error(
      `Unsupported image format "${ext}". Use jpg, png, webp, or gif.`
    );
  }
  return mime;
}

export function assertAllowedMime(mimeType) {
  if (!ALLOWED_MIMES.has(mimeType)) {
    throw new Error(
      `Unsupported image type "${mimeType}". Use jpg, png, webp, or gif.`
    );
  }
}

export function bufferToDataUrl(buffer, mimeType) {
  assertAllowedMime(mimeType);
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

export async function encodeImageToDataUrl(filePath) {
  const mime = getMimeType(filePath);
  const buffer = await readFile(filePath);
  return bufferToDataUrl(buffer, mime);
}

export function parseDataUrl(dataUrl) {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    throw new Error("Invalid image data URL returned from the API.");
  }

  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], "base64"),
  };
}

export async function saveDataUrlToFile(dataUrl, outputPath) {
  const { buffer } = parseDataUrl(dataUrl);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, buffer);
}

export function defaultOutputPath(inputPath) {
  const ext = extname(inputPath) || ".png";
  const base = inputPath.slice(0, -ext.length);
  return `${base}-studio${ext === ".jpg" || ext === ".jpeg" ? ".jpg" : ".png"}`;
}
