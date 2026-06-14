const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function generateStudioProductImage({
  apiKey,
  model,
  inputDataUrl,
  prompt,
  aspectRatio = "1:1",
  imageSize = "1K",
}) {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/shopimagebuilder",
      "X-Title": "Shop Image Builder",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: { url: inputDataUrl },
            },
          ],
        },
      ],
      modalities: ["image", "text"],
      image_config: {
        aspect_ratio: aspectRatio,
        image_size: imageSize,
      },
    }),
  });

  const bodyText = await response.text();
  let payload;

  try {
    payload = JSON.parse(bodyText);
  } catch {
    throw new Error(`OpenRouter returned non-JSON response: ${bodyText.slice(0, 200)}`);
  }

  if (!response.ok) {
    const message =
      payload?.error?.message ??
      payload?.message ??
      `HTTP ${response.status}`;
    throw new Error(`OpenRouter API error: ${message}`);
  }

  const message = payload?.choices?.[0]?.message;
  const images = message?.images;

  if (!images?.length) {
    const text = typeof message?.content === "string" ? message.content : "";
    throw new Error(
      text
        ? `No image was generated. Model response: ${text}`
        : "No image was generated. Check your API key, model access, and input image."
    );
  }

  const dataUrl = images[0]?.image_url?.url;
  if (!dataUrl) {
    throw new Error("Generated image payload was missing image data.");
  }

  return {
    dataUrl,
    description: typeof message.content === "string" ? message.content : "",
    usage: payload.usage,
  };
}
