# Shop Image Builder

Convert simple product photos into studio-quality commercial images using **OpenRouter** and **Gemini 2.5 Flash Image** (`google/gemini-2.5-flash-image`).

## Setup

1. Install Node.js 18+.
2. Install dependencies:

```bash
npm install
```

3. Copy the environment file and add your OpenRouter API key:

```bash
cp .env.example .env
```

4. Edit `.env`:

```env
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=google/gemini-2.5-flash-image
PORT=3000
```

Get an API key at [openrouter.ai/keys](https://openrouter.ai/keys).

## Run the API

```bash
npm start
```

Server runs at `http://localhost:3000` by default.

## API

### `GET /health`

Health check.

### `GET /api/options`

Returns supported backgrounds, styles, aspect ratios, and sizes.

### `POST /api/convert`

Upload a product image and receive a studio-quality commercial version.

**Content-Type:** `multipart/form-data`

| Field | Required | Default | Description |
|-------|----------|---------|-------------|
| `image` | yes | — | Product photo (jpg, png, webp, gif) |
| `background` | no | `white` | `white`, `gray`, or `dark` |
| `style` | no | `catalog` | `catalog`, `luxury`, or `lifestyle` |
| `prompt` | no | — | Extra instructions for the model |
| `aspectRatio` | no | `1:1` | e.g. `4:3`, `16:9` |
| `size` | no | `1K` | `1K`, `2K`, or `4K` |
| `model` | no | from env | OpenRouter model override |
| `format` | no | `image` | `image` returns binary image, `json` returns base64 |

**Response (default):** generated image binary (`image/png` or similar)

**Response (`format=json`):**

```json
{
  "mimeType": "image/png",
  "image": "data:image/png;base64,...",
  "description": "Optional model note",
  "usage": {}
}
```

### Examples

Return image file:

```bash
curl -X POST http://localhost:3000/api/convert \
  -F "image=@./image.png" \
  -F "background=white" \
  -F "style=catalog" \
  --output image_commercial.png
```

Return JSON with base64:

```bash
curl -X POST "http://localhost:3000/api/convert?format=json" \
  -F "image=@./image.png" \
  -F "style=luxury" \
  -F "prompt=subtle floor reflection"
```

Luxury gray-background shot:

```bash
curl -X POST http://localhost:3000/api/convert \
  -F "image=@./shoe.png" \
  -F "background=gray" \
  -F "style=luxury" \
  -F "aspectRatio=4:3" \
  --output shoe-studio.png
```

## How it works

1. Accepts an uploaded product image via Express + Multer.
2. Sends the image plus a commercial photography prompt to OpenRouter.
3. Uses `google/gemini-2.5-flash-image` with `modalities: ["image", "text"]` (fast, low-cost image editing).
4. Returns the generated studio image.

## Project structure

```
src/
  server.js       Express API server
  convert.js      Conversion workflow
  openrouter.js   OpenRouter API client
  prompt.js       Studio photography prompts
  imageUtils.js   Image encode/decode helpers
  validate.js     Request validation
  env.js          .env loader
```

## Notes

- Supported input formats: JPG, PNG, WebP, GIF.
- Max upload size: 15 MB.
- Image generation is billed through your OpenRouter account.
