const BACKGROUNDS = {
  white: "pure white seamless studio backdrop",
  gray: "soft neutral gray gradient studio backdrop",
  dark: "dark charcoal studio backdrop with subtle vignette",
};

const STYLES = {
  catalog: "clean e-commerce catalog style, product centered, minimal props",
  luxury:
    "premium luxury brand look, refined highlights, subtle reflective surface",
  lifestyle:
    "soft lifestyle product shot with gentle ambient light, still studio quality",
};

export function buildProductPrompt({ background = "white", style = "catalog", extra = "" } = {}) {
  const bg = BACKGROUNDS[background] ?? BACKGROUNDS.white;
  const look = STYLES[style] ?? STYLES.catalog;

  const lines = [
    "Transform the attached product photo into a professional commercial studio product image.",
    "",
    "Requirements:",
    `- Use a ${bg}.`,
    `- Apply ${look}.`,
    "- Professional three-point studio lighting with soft, realistic shadows.",
    "- Sharp focus on the product, high detail, photorealistic.",
    "- Preserve the exact product identity: shape, color, branding, labels, and materials.",
    "- Remove clutter, messy backgrounds, and amateur lighting from the original photo.",
    "- Output should look like a high-end online store hero or catalog image.",
    "- No text overlays, watermarks, borders, or unrelated objects.",
  ];

  if (extra.trim()) {
    lines.push("", `Additional instructions: ${extra.trim()}`);
  }

  lines.push("", "Generate the final studio product photograph.");

  return lines.join("\n");
}

export const BACKGROUND_OPTIONS = Object.keys(BACKGROUNDS);
export const STYLE_OPTIONS = Object.keys(STYLES);
