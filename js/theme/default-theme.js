// Values reference the existing CSS tokens, keeping the Phase 2 identity in
// one place. The built-in theme is also the safe fallback for invalid data.
export const DEFAULT_THEME = {
  id: "elegant-flow",
  name: "Elegant Flow",
  description: "Near-black purple, antique gold and the existing type scale.",
  isDefault: true,
  published: true,
  appearance: {
    colors: {
      primary: "@accent", secondary: "@gold", accent: "@accent",
      background: "@background", surface: "@surface", text: "@text",
      muted: "@muted", border: "@border",
    },
    typography: {
      fontFamily: "sans", headingFamily: "display", size: "normal",
      weight: "regular", headingWeight: "semibold", lineHeight: "normal",
      headingScale: "normal", align: "default",
    },
    background: { type: "solid", gradient: "dusk", image: "" },
    surface: { variant: "solid", radius: "lg", shadow: "none", opacity: 1, glass: "none" },
    layout: { contentWidth: "default", sectionSpacing: "normal", padding: "normal", cardSpacing: "normal", gridGap: "normal" },
  },
};
