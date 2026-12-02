import React from "react";
import { useCms } from "./CmsContext";
import {
  getElementStyle,
  getElementStyleConfig,
  getInheritedSectionStyleConfig,
  toReactCssStyle,
} from "./styleUtils";

export function EditableText({
  page,
  section,
  field,
  as: Component = "span",
  className = "",
  style,
  disableCmsStyle = false,
  inlineTextAlignSupport = true,
  overrideValue,
  children,
}: {
  page: string;
  section: string;
  field: string;
  as?: any;
  className?: string;
  style?: React.CSSProperties;
  disableCmsStyle?: boolean;
  inlineTextAlignSupport?: boolean;
  overrideValue?: string;
  children?: React.ReactNode;
}) {
  const { isAdminMode, content, updateSectionField } = useCms();
  const value = overrideValue !== undefined ? overrideValue : (content[page]?.[section]?.[field] ?? children);
  const cmsStyle = disableCmsStyle
    ? undefined
    : toReactCssStyle(
        {
          ...getInheritedSectionStyleConfig(content, page, section),
          ...getElementStyleConfig(content, page, section, field),
        },
        { inlineTextAlignSupport },
      );
  const mergedStyle = cmsStyle || style ? { ...cmsStyle, ...style } : undefined;

  if (!isAdminMode) {
    return (
      <Component className={className} style={mergedStyle}>
        {value}
      </Component>
    );
  }

  return (
    <Component
      className={`${className} relative group outline-none rounded transition-all duration-200 hover:ring-2 hover:ring-[#fe9201]/70 hover:bg-[#fe9201]/10 px-1`}
      style={mergedStyle}
      contentEditable
      suppressContentEditableWarning
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const text = e.currentTarget.innerText;
        updateSectionField(page, section, field, text);
      }}
    >
      {value}
    </Component>
  );
}

export function EditableImage({
  page,
  section,
  field,
  alt = "",
  className = "",
  style,
  fallbackSrc,
  overrideSrc,
}: {
  page: string;
  section: string;
  field: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  fallbackSrc: string;
  overrideSrc?: string;
}) {
  const { isAdminMode, content, updateSectionField, openAssetPicker } = useCms();
  const currentSrc = overrideSrc || content[page]?.[section]?.[field] || fallbackSrc;
  const cmsStyle = getElementStyle(content, page, section, field);
  const mergedStyle = cmsStyle || style ? { ...cmsStyle, ...style } : undefined;

  if (!isAdminMode) {
    return <img src={currentSrc} alt={alt} className={className} style={mergedStyle} />;
  }

  return (
    <div className="relative group overflow-hidden inline-block w-full h-full">
      <img
        src={currentSrc}
        alt={alt}
        className={`${className} transition-all duration-200 group-hover:brightness-75`}
        style={mergedStyle}
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-2 transition-opacity z-10">
        <button
          type="button"
          onClick={() => {
            openAssetPicker((selectedUrl) => {
              updateSectionField(page, section, field, selectedUrl);
            });
          }}
          className="bg-[#fe9201] text-[#080300] text-xs font-extrabold uppercase px-3 py-2 rounded shadow hover:bg-white transition-colors"
        >
          Replace Image
        </button>
        <span className="text-[10px] text-white/90 bg-black/60 px-2 py-0.5 rounded">
          {section} • {field}
        </span>
      </div>
    </div>
  );
}
