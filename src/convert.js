import { resolve } from "node:path";
import { generateStudioProductImage } from "./openrouter.js";
import { buildProductPrompt } from "./prompt.js";
import {
  bufferToDataUrl,
  defaultOutputPath,
  encodeImageToDataUrl,
  parseDataUrl,
  saveDataUrlToFile,
} from "./imageUtils.js";

export async function convertImageBuffer(options) {
  const {
    buffer,
    mimeType,
    apiKey,
    model,
    background,
    style,
    promptExtra = "",
    aspectRatio,
    imageSize,
  } = options;

  const inputDataUrl = bufferToDataUrl(buffer, mimeType);

  const prompt = buildProductPrompt({
    background,
    style,
    extra: promptExtra,
  });

  const result = await generateStudioProductImage({
    apiKey,
    model,
    inputDataUrl,
    prompt,
    aspectRatio,
    imageSize,
  });

  const parsed = parseDataUrl(result.dataUrl);

  return {
    buffer: parsed.buffer,
    mimeType: parsed.mimeType,
    dataUrl: result.dataUrl,
    description: result.description,
    usage: result.usage,
  };
}

export async function convertToStudioImage(options) {
  const {
    inputPath,
    outputPath,
    apiKey,
    model,
    background,
    style,
    promptExtra,
    aspectRatio,
    imageSize,
  } = options;

  const absoluteInput = resolve(inputPath);
  const absoluteOutput = resolve(outputPath ?? defaultOutputPath(absoluteInput));

  const inputDataUrl = await encodeImageToDataUrl(absoluteInput);

  const prompt = buildProductPrompt({
    background,
    style,
    extra: promptExtra,
  });

  const result = await generateStudioProductImage({
    apiKey,
    model,
    inputDataUrl,
    prompt,
    aspectRatio,
    imageSize,
  });

  await saveDataUrlToFile(result.dataUrl, absoluteOutput);

  return {
    inputPath: absoluteInput,
    outputPath: absoluteOutput,
    description: result.description,
    usage: result.usage,
  };
}
