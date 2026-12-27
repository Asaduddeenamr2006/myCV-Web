// The only mapping from theme data to CSS values. Every emitted value comes
// from a fixed preset, a checked hex color, a bounded number or a local image.
const token = name => `var(--${name})`;
const colors = {
  "@accent": token("color-accent"), "@gold": token("color-accent-gold"),
  "@background": token("color-bg"), "@surface": token("color-bg-card"),
  "@text": token("color-fg"), "@muted": token("color-fg-muted"),
  "@border": token("color-border"),
};
const spacing = { compact: token("space-s"), normal: token("space-m"), relaxed: token("space-l") };
const sectionSpacing = { compact: token("space-xl"), normal: token("space-2xl"), relaxed: token("space-3xl") };

export const THEME_FIELDS = {
  colors: {
    primary: ["--appearance-primary", colors], secondary: ["--appearance-secondary", colors],
    accent: ["--appearance-accent", colors], background: ["--appearance-background", colors],
    surface: ["--appearance-surface", colors], text: ["--appearance-text", colors],
    muted: ["--appearance-muted", colors], border: ["--appearance-border", colors],
  },
  typography: {
    fontFamily: ["--appearance-font", { sans: token("font-sans"), display: token("font-display"), mono: "ui-monospace, monospace" }],
    headingFamily: ["--appearance-heading-font", { sans: token("font-sans"), display: token("font-display"), mono: "ui-monospace, monospace" }],
    size: ["--appearance-body-size", { small: token("fs-small"), normal: token("fs-body"), large: token("fs-h3") }],
    weight: ["--appearance-weight", { regular: token("font-weight-regular"), medium: token("font-weight-medium"), semibold: token("font-weight-semibold"), bold: token("font-weight-bold") }],
    headingWeight: ["--appearance-heading-weight", { regular: token("font-weight-regular"), medium: token("font-weight-medium"), semibold: token("font-weight-semibold"), bold: token("font-weight-bold") }],
    lineHeight: ["--appearance-line-height", { tight: token("line-height-tight"), normal: token("line-height-body"), loose: token("line-height-loose") }],
    headingScale: ["--appearance-heading-scale", { compact: "0.9", normal: "1", large: "1.1" }],
    align: [null, { default: "", start: "start", center: "center", end: "end" }],
  },
  background: {
    type: [null, { solid: "", gradient: "", image: "" }],
    gradient: [null, { dusk: "", violet: "", gold: "" }],
    image: ["--appearance-background-image", "image"],
  },
  surface: {
    variant: [null, { solid: "", outline: "", soft: "" }],
    radius: ["--appearance-radius", { sm: token("radius-sm"), md: token("radius-md"), lg: token("radius-lg"), full: token("radius-full") }],
    shadow: ["--appearance-shadow", { none: "none", sm: token("shadow-sm"), md: token("shadow-md"), lg: token("shadow-lg") }],
    opacity: ["--appearance-surface-opacity", "opacity"],
    glass: [null, { none: "", subtle: "", medium: "", strong: "" }],
  },
  layout: {
    contentWidth: ["--appearance-width", "width"],
    sectionSpacing: ["--appearance-section-spacing", sectionSpacing],
    padding: ["--appearance-padding", spacing],
    cardSpacing: ["--appearance-card-spacing", spacing],
    gridGap: ["--appearance-grid-gap", spacing],
  },
};

export const COLOR_TOKENS = {
  "@accent": "--color-accent", "@gold": "--color-accent-gold",
  "@background": "--color-bg", "@surface": "--color-bg-card",
  "@text": "--color-fg", "@muted": "--color-fg-muted", "@border": "--color-border",
};
