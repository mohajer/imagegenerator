import { BACKGROUND_OPTIONS, STYLE_OPTIONS } from "./prompt.js";

const IMAGE_SIZES = ["1K", "2K", "4K"];

export function validateConvertOptions({
  background = "white",
  style = "catalog",
  aspectRatio = "1:1",
  imageSize = "1K",
} = {}) {
  if (!BACKGROUND_OPTIONS.includes(background)) {
    throw new Error(
      `Invalid background "${background}". Use: ${BACKGROUND_OPTIONS.join(", ")}`
    );
  }

  if (!STYLE_OPTIONS.includes(style)) {
    throw new Error(
      `Invalid style "${style}". Use: ${STYLE_OPTIONS.join(", ")}`
    );
  }

  if (!/^\d+:\d+$/.test(aspectRatio)) {
    throw new Error(`Invalid aspect ratio "${aspectRatio}". Use e.g. 1:1 or 4:3.`);
  }

  if (!IMAGE_SIZES.includes(imageSize)) {
    throw new Error(`Invalid size "${imageSize}". Use: ${IMAGE_SIZES.join(", ")}`);
  }

  return { background, style, aspectRatio, imageSize };
}

export function getDefaultModel(override) {
  return override ?? process.env.OPENROUTER_MODEL ?? "google/gemini-2.5-flash-image";
}

export function getApiKey() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("Missing OPENROUTER_API_KEY environment variable.");
  }
  return apiKey;
}
