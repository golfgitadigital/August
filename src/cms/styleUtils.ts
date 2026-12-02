import type React from "react";

export interface ElementStyleConfig {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  color?: string;
  textAlign?: "left" | "center" | "right" | "justify";
  textTransform?: "none" | "uppercase" | "lowercase" | "capitalize";
  fontStyle?: "normal" | "italic";
  textDecoration?: "none" | "underline" | "line-through";
  backgroundColor?: string;
  opacity?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  borderRadius?: string;
  borderWidth?: string;
  borderStyle?: "none" | "solid" | "dashed" | "dotted";
  borderColor?: string;
  width?: string;
  maxWidth?: string;
  height?: string;
  objectFit?: "cover" | "contain" | "fill" | "none" | "scale-down";
  objectPosition?: string;
}

const FONT_FAMILY_MAP: Record<string, string> = {
  Manrope: '"Manrope", sans-serif',
  Inter: '"Inter", system-ui, sans-serif',
  "System Sans": 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  Georgia: 'Georgia, "Times New Roman", serif',
  Monospace: '"JetBrains Mono", "Fira Code", ui-monospace, monospace',
};

function normalizeUnit(val?: string, defaultUnit = "px"): string | undefined {
  if (!val) return undefined;
  const trimmed = String(val).trim();
  if (!trimmed) return undefined;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return `${trimmed}${defaultUnit}`;
  }
  return trimmed;
}

export function getElementStyleConfig(
  content: Record<string, Record<string, any>>,
  pageKey: string,
  sectionKey: string,
  fieldKey: string,
): ElementStyleConfig {
  return content?.[pageKey]?.[sectionKey]?._styles?.[fieldKey] || {};
}

export function toReactCssStyle(
  cfg?: ElementStyleConfig | null,
  options?: { inlineTextAlignSupport?: boolean },
): React.CSSProperties | undefined {
  if (!cfg) return undefined;
  const css: React.CSSProperties = {};

  if (cfg.fontFamily) {
    css.fontFamily = FONT_FAMILY_MAP[cfg.fontFamily] || cfg.fontFamily;
  }
  if (cfg.fontSize) css.fontSize = normalizeUnit(cfg.fontSize, "px");
  if (cfg.fontWeight) css.fontWeight = Number(cfg.fontWeight) || cfg.fontWeight;
  if (cfg.lineHeight) css.lineHeight = cfg.lineHeight;
  if (cfg.letterSpacing) css.letterSpacing = normalizeUnit(cfg.letterSpacing, "px");
  if (cfg.color) css.color = cfg.color;
  if (cfg.textAlign) {
    css.textAlign = cfg.textAlign;
    if (options?.inlineTextAlignSupport) {
      css.display = "inline-block";
      css.width = cfg.width ? normalizeUnit(cfg.width, "px") : "100%";
    }
  } else if (
    options?.inlineTextAlignSupport &&
    (cfg.marginTop ||
      cfg.marginBottom ||
      cfg.paddingTop ||
      cfg.paddingBottom ||
      cfg.width ||
      cfg.maxWidth ||
      cfg.height ||
      cfg.backgroundColor ||
      cfg.borderWidth ||
      cfg.borderRadius ||
      cfg.lineHeight ||
      (cfg.opacity !== undefined && cfg.opacity !== ""))
  ) {
    css.display = "inline-block";
  }
  if (cfg.textTransform) css.textTransform = cfg.textTransform;
  if (cfg.fontStyle) css.fontStyle = cfg.fontStyle;
  if (cfg.textDecoration) css.textDecoration = cfg.textDecoration;
  if (cfg.backgroundColor) css.backgroundColor = cfg.backgroundColor;
  if (cfg.opacity !== undefined && cfg.opacity !== "") {
    const num = Number(cfg.opacity);
    if (!Number.isNaN(num)) css.opacity = num > 1 ? num / 100 : num;
  }

  if (cfg.marginTop) css.marginTop = normalizeUnit(cfg.marginTop, "px");
  if (cfg.marginRight) css.marginRight = normalizeUnit(cfg.marginRight, "px");
  if (cfg.marginBottom) css.marginBottom = normalizeUnit(cfg.marginBottom, "px");
  if (cfg.marginLeft) css.marginLeft = normalizeUnit(cfg.marginLeft, "px");

  if (cfg.paddingTop) css.paddingTop = normalizeUnit(cfg.paddingTop, "px");
  if (cfg.paddingRight) css.paddingRight = normalizeUnit(cfg.paddingRight, "px");
  if (cfg.paddingBottom) css.paddingBottom = normalizeUnit(cfg.paddingBottom, "px");
  if (cfg.paddingLeft) css.paddingLeft = normalizeUnit(cfg.paddingLeft, "px");

  if (cfg.borderRadius) css.borderRadius = normalizeUnit(cfg.borderRadius, "px");
  if (cfg.borderWidth) {
    css.borderWidth = normalizeUnit(cfg.borderWidth, "px");
    css.borderStyle = cfg.borderStyle || "solid";
  } else if (cfg.borderStyle && cfg.borderStyle !== "none") {
    css.borderStyle = cfg.borderStyle;
  }
  if (cfg.borderColor) css.borderColor = cfg.borderColor;

  if (cfg.width) css.width = normalizeUnit(cfg.width, "px");
  if (cfg.maxWidth) css.maxWidth = normalizeUnit(cfg.maxWidth, "px");
  if (cfg.height) css.height = normalizeUnit(cfg.height, "px");

  if (cfg.objectFit) css.objectFit = cfg.objectFit;
  if (cfg.objectPosition) css.objectPosition = cfg.objectPosition;

  return Object.keys(css).length > 0 ? css : undefined;
}

export function getElementStyle(
  content: Record<string, Record<string, any>>,
  pageKey: string,
  sectionKey: string,
  fieldKey: string,
  options?: { inlineTextAlignSupport?: boolean },
): React.CSSProperties | undefined {
  return toReactCssStyle(getElementStyleConfig(content, pageKey, sectionKey, fieldKey), options);
}

/**
 * Extracts typography and text-color overrides set on `_section` so child
 * elements (whose CSS rules like `.section-title h2` or `.hero h1` normally
 * specify fixed colors/weights) respect section-level styling cleanly.
 */
export function getInheritedSectionStyleConfig(
  content: Record<string, Record<string, any>>,
  pageKey: string,
  sectionKey: string,
): ElementStyleConfig {
  const sec = getElementStyleConfig(content, pageKey, sectionKey, "_section");
  const inherited: ElementStyleConfig = {};
  if (sec.fontFamily) inherited.fontFamily = sec.fontFamily;
  if (sec.fontWeight) inherited.fontWeight = sec.fontWeight;
  if (sec.lineHeight) inherited.lineHeight = sec.lineHeight;
  if (sec.letterSpacing) inherited.letterSpacing = sec.letterSpacing;
  if (sec.color) inherited.color = sec.color;
  if (sec.textAlign) inherited.textAlign = sec.textAlign;
  if (sec.textTransform) inherited.textTransform = sec.textTransform;
  if (sec.fontStyle) inherited.fontStyle = sec.fontStyle;
  if (sec.textDecoration) inherited.textDecoration = sec.textDecoration;
  return inherited;
}

/**
 * Computes consistent section, background-image, and overlay styles for Hero,
 * InnerHero, and Commitments banners across both Studio and Frontend so setting
 * `_section` Background Fill to `transparent` or a custom tint removes/updates
 * the dark overlay everywhere.
 */
export function getBannerLayerStyles(
  content: Record<string, Record<string, any>>,
  pageKey: string,
  sectionKey: string,
  imageFieldKey: string,
  defaultOverlayColor: string,
): {
  sectionStyle: React.CSSProperties | undefined;
  overlayStyle: React.CSSProperties;
  imageStyle: React.CSSProperties | undefined;
} {
  const sectionCfg = getElementStyleConfig(content, pageKey, sectionKey, "_section");
  const imageCfg = getElementStyleConfig(content, pageKey, sectionKey, imageFieldKey);
  const sectionStyle = toReactCssStyle(sectionCfg);
  const imageStyle = toReactCssStyle(imageCfg);

  const bg = sectionCfg.backgroundColor?.trim();
  let overlayStyle: React.CSSProperties;

  if (bg === "transparent" || bg === "none") {
    // Keep the dark backing (#080300) on the section container so any image opacity
    // < 1 does not expose white <body> behind white hero text as a milky veil,
    // while completely removing the dark overlay layer itself.
    if (sectionStyle) {
      delete sectionStyle.backgroundColor;
    }
    overlayStyle = { backgroundColor: "transparent", background: "transparent", display: "none" };
  } else if (bg) {
    const hasAlpha =
      bg.startsWith("rgba(") ||
      bg.startsWith("hsla(") ||
      /^#[0-9a-fA-F]{8}$/.test(bg) ||
      /^#[0-9a-fA-F]{4}$/.test(bg);
    overlayStyle = hasAlpha
      ? { backgroundColor: bg }
      : { backgroundColor: bg, opacity: 0.78 };
  } else {
    overlayStyle = { backgroundColor: defaultOverlayColor };
  }

  return {
    sectionStyle: sectionStyle && Object.keys(sectionStyle).length > 0 ? sectionStyle : undefined,
    overlayStyle,
    imageStyle,
  };
}

/**
 * Returns helpful theme baseline hints for the Style Inspector UI
 * matching each existing element's default CSS in the design system.
 */
export function getElementStyleHints(
  sectionKey: string,
  fieldKey: string,
  type: "text" | "image" | "section",
): {
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  letterSpacing: string;
  color: string;
  isButton: boolean;
} {
  const f = fieldKey.toLowerCase();
  const s = sectionKey.toLowerCase();

  if (f.includes("btn") || f === "button") {
    return {
      fontSize: "14px",
      fontWeight: "800",
      lineHeight: "1.2",
      letterSpacing: "0.05em",
      color: f.includes("secondary") ? "#ffffff" : "#080300",
      isButton: true,
    };
  }
  if (f === "eyebrow" || f.includes("eyebrow")) {
    return {
      fontSize: "12px",
      fontWeight: "800",
      lineHeight: "1",
      letterSpacing: "1.38px",
      color: s === "hero" || s === "commitments" ? "#ffffff" : "#080300",
      isButton: false,
    };
  }
  if (s === "hero" && (f === "title" || f === "title_1" || f === "title_2")) {
    return {
      fontSize: "clamp(48px, 7vw, 86px)",
      fontWeight: "400",
      lineHeight: "1.08",
      letterSpacing: "-0.045em",
      color: "#ffffff",
      isButton: false,
    };
  }
  if (f.includes("title")) {
    return {
      fontSize: "48px",
      fontWeight: "800",
      lineHeight: "1.08",
      letterSpacing: "-2px",
      color: s === "commitments" || s === "operate" ? "#ffffff" : "#080300",
      isButton: false,
    };
  }
  if (type === "image") {
    return {
      fontSize: "",
      fontWeight: "",
      lineHeight: "",
      letterSpacing: "",
      color: "",
      isButton: false,
    };
  }
  return {
    fontSize: "16px",
    fontWeight: "400",
    lineHeight: "1.6",
    letterSpacing: "0px",
    color: s === "hero" ? "#ffffffd9" : "#5e5c6e",
    isButton: false,
  };
}
