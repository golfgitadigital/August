import React, { useState } from "react";
import type { ElementStyleConfig } from "./styleUtils";
import { getElementStyleHints } from "./styleUtils";
import { PRODUCT_CATEGORIES, type ProductItem } from "./productUtils";

interface StyleInspectorPanelProps {
  activePage: string;
  targetPage: string;
  selectedElement: {
    pageKey?: string;
    sectionKey: string;
    fieldKey: string;
    type: "text" | "image" | "section";
    tag: string;
    productId?: string;
  };
  currentValue: string;
  currentStyle: ElementStyleConfig;
  isSharedSection?: boolean;
  sharedDescription?: string;
  selectedProduct?: ProductItem | null;
  productsList?: ProductItem[];
  onChangeValue: (val: string) => void;
  onUpdateStyle: (patch: Partial<ElementStyleConfig> | null) => void;
  onOpenImageModal?: () => void;
  onAddProduct?: () => void;
  onUpdateProduct?: (id: string, patch: Partial<ProductItem>) => void;
  onDeleteProduct?: (id: string) => void;
  onMoveProduct?: (id: string, dir: -1 | 1) => void;
  onSelectProduct?: (item: ProductItem) => void;
}

const BRAND_TEXT_COLORS = [
  { label: "White", value: "#ffffff" },
  { label: "Navy Ink", value: "#080300" },
  { label: "Brand Orange", value: "#fe9201" },
  { label: "Muted Grey", value: "#5e5c6e" },
  { label: "Soft Silver", value: "#cfcfcf" },
];

const BRAND_BG_COLORS = [
  { label: "Dark Navy", value: "#080300" },
  { label: "Brand Orange", value: "#fe9201" },
  { label: "White", value: "#ffffff" },
  { label: "Off-White", value: "#f5f4f8" },
  { label: "Slate Tint", value: "#181328" },
];

function stripPx(val?: string): string {
  if (!val) return "";
  return val.replace(/px$/i, "");
}

export function StyleInspectorPanel({
  activePage,
  targetPage,
  selectedElement,
  currentValue,
  currentStyle,
  isSharedSection = false,
  sharedDescription,
  selectedProduct,
  productsList = [],
  onChangeValue,
  onUpdateStyle,
  onOpenImageModal,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onMoveProduct,
  onSelectProduct,
}: StyleInspectorPanelProps) {
  const [copiedStyle, setCopiedStyle] = useState<ElementStyleConfig | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    typography: true,
    spacing: true,
    size: true,
    background: true,
    border: false,
  });

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hints = getElementStyleHints(
    selectedElement.sectionKey,
    selectedElement.fieldKey,
    selectedElement.type,
  );
  const styleKeysCount = Object.keys(currentStyle).length;
  const isImage = selectedElement.type === "image";
  const isSection = selectedElement.type === "section";
  const showTypography = !isImage;
  const showProductManager =
    Boolean(selectedProduct) ||
    (targetPage === "Products" && selectedElement.sectionKey === "items") ||
    selectedElement.sectionKey === "featured_products";

  const spacingInputClass =
    "w-12 bg-[#111] border border-[#3a3a3a] focus:border-[#fe9201] rounded px-1 py-0.5 text-center text-[10px] font-mono text-white outline-none";

  return (
    <div className="space-y-3 pb-6">
      {/* 1. ACTIVE ELEMENT SELECTOR + COPY/PASTE/RESET */}
      <div className="border-b border-[#2b2b2b] pb-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#888] font-bold uppercase tracking-wider">
            Active Element Selector
          </span>
          {styleKeysCount > 0 && (
            <span className="text-[9px] bg-[#fe9201]/20 text-[#fe9201] px-1.5 py-0.5 rounded-full font-bold">
              {styleKeysCount} styled
            </span>
          )}
        </div>

        <div className="bg-[#fe9201]/10 text-[#fe9201] border border-[#fe9201]/30 rounded-lg px-3 py-1.5 font-bold text-xs flex items-center justify-between">
          <span className="truncate">
            {targetPage !== activePage ? `${targetPage} › ` : ""}
            {selectedElement.sectionKey} &rsaquo;{" "}
            {isSection ? "Section Container" : selectedElement.fieldKey}
          </span>
          <span className="text-[9px] bg-black/50 px-1.5 py-0.5 rounded uppercase font-mono shrink-0 ml-2">
            {selectedElement.tag}
          </span>
        </div>

        {isSharedSection && (
          <div className="bg-sky-500/10 border border-sky-400/30 rounded-lg px-2.5 py-1.5 text-[10px] text-sky-200 leading-snug">
            <strong className="text-sky-300 font-extrabold">🔗 Shared Multi-Page Section:</strong>{" "}
            {sharedDescription ||
              "Any edit or style change here automatically syncs across every page displaying this section."}
          </div>
        )}

        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => setCopiedStyle({ ...currentStyle })}
            disabled={styleKeysCount === 0}
            className="flex-1 bg-[#252525] hover:bg-[#323232] disabled:opacity-40 text-[#ccc] text-[10px] font-bold py-1 px-2 rounded border border-[#363636] transition cursor-pointer"
          >
            Copy Style
          </button>
          <button
            type="button"
            onClick={() => copiedStyle && onUpdateStyle(copiedStyle)}
            disabled={!copiedStyle}
            className="flex-1 bg-[#252525] hover:bg-[#323232] disabled:opacity-40 text-[#fe9201] text-[10px] font-bold py-1 px-2 rounded border border-[#363636] transition cursor-pointer"
          >
            Paste Style
          </button>
          <button
            type="button"
            onClick={() => onUpdateStyle(null)}
            disabled={styleKeysCount === 0}
            className="bg-[#252525] hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-40 text-[#999] text-[10px] font-bold py-1 px-2 rounded border border-[#363636] transition cursor-pointer"
            title="Reset custom styles on this element"
          >
            Reset
          </button>
        </div>
      </div>

      {/* 1B. PRODUCT CATALOGUE CRUD MANAGER (ADD / EDIT / REORDER / DELETE) */}
      {showProductManager && (
        <div className="border border-[#fe9201]/40 rounded-lg bg-[#1d1710] p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#fe9201]">
              Product Manager ({productsList.length} items)
            </span>
            {onAddProduct && (
              <button
                type="button"
                onClick={onAddProduct}
                className="bg-[#fe9201] hover:bg-white text-[#080300] font-black text-[10px] uppercase px-2.5 py-1 rounded transition cursor-pointer"
              >
                + Add Product
              </button>
            )}
          </div>

          {selectedProduct && onUpdateProduct && (
            <div className="space-y-2 pt-1 border-t border-[#fe9201]/20">
              <div className="space-y-1">
                <label className="text-[9px] text-[#bbb] font-bold uppercase block">
                  Product Name
                </label>
                <input
                  type="text"
                  value={selectedProduct.name}
                  onChange={(e) => onUpdateProduct(selectedProduct.id, { name: e.target.value })}
                  className="w-full bg-[#111] border border-[#3a3a3a] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-[#bbb] font-bold uppercase block">
                  Category
                </label>
                <select
                  value={
                    PRODUCT_CATEGORIES.includes(selectedProduct.cat) ? selectedProduct.cat : "__custom__"
                  }
                  onChange={(e) => {
                    if (e.target.value !== "__custom__") {
                      onUpdateProduct(selectedProduct.id, { cat: e.target.value });
                    }
                  }}
                  className="w-full bg-[#111] border border-[#3a3a3a] rounded px-2 py-1 text-xs text-white outline-none"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                  {!PRODUCT_CATEGORIES.includes(selectedProduct.cat) && (
                    <option value="__custom__">{selectedProduct.cat}</option>
                  )}
                </select>
                <input
                  type="text"
                  placeholder="Or type custom category..."
                  value={selectedProduct.cat}
                  onChange={(e) => onUpdateProduct(selectedProduct.id, { cat: e.target.value })}
                  className="w-full bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-[11px] text-[#ddd] outline-none mt-1"
                />
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                {onMoveProduct && (
                  <>
                    <button
                      type="button"
                      onClick={() => onMoveProduct(selectedProduct.id, -1)}
                      className="flex-1 bg-[#252525] hover:bg-[#333] text-white text-[10px] font-bold py-1.5 rounded border border-[#3a3a3a] cursor-pointer"
                    >
                      ↑ Move Up
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveProduct(selectedProduct.id, 1)}
                      className="flex-1 bg-[#252525] hover:bg-[#333] text-white text-[10px] font-bold py-1.5 rounded border border-[#3a3a3a] cursor-pointer"
                    >
                      ↓ Move Down
                    </button>
                  </>
                )}
                {onDeleteProduct && productsList.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(selectedProduct.id)}
                    className="bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-[10px] font-bold px-2.5 py-1.5 rounded border border-rose-500/40 transition cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          )}

          {!selectedProduct && productsList.length > 0 && onSelectProduct && (
            <div className="space-y-1 max-h-40 overflow-y-auto pt-1">
              {productsList.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => onSelectProduct(item)}
                  className="flex items-center justify-between px-2 py-1 rounded bg-[#14110c] hover:bg-[#2a2216] border border-[#332a1d] cursor-pointer text-[11px]"
                >
                  <span className="truncate text-white font-semibold">
                    {idx + 1}. {item.name}
                  </span>
                  {onDeleteProduct && productsList.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteProduct(item.id);
                      }}
                      className="text-rose-400 hover:text-rose-300 text-[10px] font-bold px-1.5"
                      title="Delete product"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. CONTENT / VALUE QUICK EDIT */}
      {!isSection && !isImage && !selectedProduct && (
        <div className="space-y-1.5 border-b border-[#2b2b2b] pb-3">
          <label className="text-[10px] text-[#aaa] font-bold uppercase tracking-wider block">
            Element Text / Value ({targetPage})
          </label>
          <textarea
            rows={2}
            value={currentValue}
            onChange={(e) => onChangeValue(e.target.value)}
            className="w-full bg-[#121212] border border-[#333] rounded-lg p-2 text-xs text-white outline-none focus:border-[#fe9201]"
          />
        </div>
      )}

      {isImage && onOpenImageModal && (
        <div className="border-b border-[#2b2b2b] pb-3">
          <button
            type="button"
            onClick={onOpenImageModal}
            className="w-full bg-[#2a2a2a] hover:bg-[#353535] text-white font-bold text-[11px] py-2 rounded-lg border border-[#444] transition cursor-pointer"
          >
            Change / Upload Image Source
          </button>
        </div>
      )}

      {/* 3. TYPOGRAPHY */}
      {showTypography && (
        <div className="border border-[#2b2b2b] rounded-lg bg-[#161616] overflow-hidden">
          <button
            type="button"
            onClick={() => toggleGroup("typography")}
            className="w-full px-3 py-2 bg-[#202020] flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-white cursor-pointer"
          >
            <span>Typography</span>
            <span className="text-[#888]">{openGroups.typography ? "−" : "+"}</span>
          </button>

          {openGroups.typography && (
            <div className="p-3 space-y-3">
              {/* Font Family */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#888] font-bold uppercase">Font Family</label>
                <select
                  value={currentStyle.fontFamily || ""}
                  onChange={(e) => onUpdateStyle({ fontFamily: e.target.value })}
                  className="w-full bg-[#111] border border-[#333] rounded px-2 py-1.5 text-xs text-white outline-none focus:border-[#fe9201]"
                >
                  <option value="">Default (Manrope)</option>
                  <option value="Manrope">Manrope</option>
                  <option value="Inter">Inter</option>
                  <option value="System Sans">System Sans</option>
                  <option value="Georgia">Georgia (Serif)</option>
                  <option value="Monospace">Monospace</option>
                </select>
              </div>

              {/* Font Weight + Quick Pills */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-[#888] font-bold uppercase">Font Weight</label>
                  <span className="text-[9px] text-[#666] font-mono">
                    Default: {hints.fontWeight || "inherit"}
                  </span>
                </div>
                <select
                  value={currentStyle.fontWeight || ""}
                  onChange={(e) => onUpdateStyle({ fontWeight: e.target.value })}
                  className="w-full bg-[#111] border border-[#333] rounded px-2 py-1.5 text-xs text-white outline-none focus:border-[#fe9201]"
                >
                  <option value="">Theme Default ({hints.fontWeight || "Auto"})</option>
                  <option value="300">300 — Light</option>
                  <option value="400">400 — Regular</option>
                  <option value="500">500 — Medium</option>
                  <option value="600">600 — Semi Bold</option>
                  <option value="700">700 — Bold</option>
                  <option value="800">800 — Extra Bold</option>
                </select>
                <div className="grid grid-cols-5 gap-1">
                  {["400", "500", "600", "700", "800"].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() =>
                        onUpdateStyle({ fontWeight: currentStyle.fontWeight === w ? "" : w })
                      }
                      className={`py-1 rounded text-[10px] font-bold border transition cursor-pointer ${
                        currentStyle.fontWeight === w
                          ? "bg-[#fe9201] text-[#080300] border-[#fe9201]"
                          : "bg-[#1e1e1e] text-[#aaa] border-[#333] hover:text-white"
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size, Line Height, Letter Spacing */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] font-bold uppercase block">Size</label>
                  <input
                    type="text"
                    placeholder={stripPx(hints.fontSize) || "16"}
                    value={stripPx(currentStyle.fontSize)}
                    onChange={(e) => onUpdateStyle({ fontSize: e.target.value })}
                    className="w-full bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] font-bold uppercase block">Height</label>
                  <input
                    type="text"
                    placeholder={hints.lineHeight || "1.2"}
                    value={currentStyle.lineHeight || ""}
                    onChange={(e) => onUpdateStyle({ lineHeight: e.target.value })}
                    className="w-full bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] font-bold uppercase block">Tracking</label>
                  <input
                    type="text"
                    placeholder={hints.letterSpacing || "0px"}
                    value={currentStyle.letterSpacing || ""}
                    onChange={(e) => onUpdateStyle({ letterSpacing: e.target.value })}
                    className="w-full bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                  />
                </div>
              </div>

              {/* Text Size Quick Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] text-[#777]">
                  <span>Size Slider (px)</span>
                  <span className="font-mono text-[#fe9201]">{currentStyle.fontSize || "Default"}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={110}
                  value={parseInt(stripPx(currentStyle.fontSize) || "48", 10) || 48}
                  onChange={(e) => onUpdateStyle({ fontSize: `${e.target.value}px` })}
                  className="w-full accent-[#fe9201] cursor-pointer"
                />
              </div>

              {/* Color Picker & Brand Swatches */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-[#888] font-bold uppercase">Text Color</label>
                  {currentStyle.color && (
                    <button
                      type="button"
                      onClick={() => onUpdateStyle({ color: "" })}
                      className="text-[9px] text-[#fe9201] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={currentStyle.color || hints.color || "#ffffff"}
                    onChange={(e) => onUpdateStyle({ color: e.target.value })}
                    className="w-8 h-7 rounded bg-transparent border border-[#333] cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    placeholder={hints.color || "#ffffff"}
                    value={currentStyle.color || ""}
                    onChange={(e) => onUpdateStyle({ color: e.target.value })}
                    className="flex-1 bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                  />
                </div>
                <div className="flex items-center gap-1.5 pt-0.5">
                  {BRAND_TEXT_COLORS.map((swatch) => (
                    <button
                      key={swatch.value}
                      type="button"
                      title={swatch.label}
                      onClick={() => onUpdateStyle({ color: swatch.value })}
                      className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                        currentStyle.color?.toLowerCase() === swatch.value
                          ? "border-[#fe9201] scale-110 ring-2 ring-[#fe9201]/40"
                          : "border-[#444] hover:scale-105"
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    />
                  ))}
                </div>
              </div>

              {/* Alignment & Transform & Style */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] font-bold uppercase">Align</label>
                  <div className="grid grid-cols-4 bg-[#111] border border-[#333] rounded overflow-hidden">
                    {(["left", "center", "right", "justify"] as const).map((al) => (
                      <button
                        key={al}
                        type="button"
                        onClick={() =>
                          onUpdateStyle({ textAlign: currentStyle.textAlign === al ? undefined : al })
                        }
                        className={`py-1 text-[10px] font-bold uppercase cursor-pointer ${
                          currentStyle.textAlign === al
                            ? "bg-[#fe9201] text-[#080300]"
                            : "text-[#999] hover:text-white"
                        }`}
                        title={`Align ${al}`}
                      >
                        {al[0].toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] font-bold uppercase">Case</label>
                  <div className="grid grid-cols-4 bg-[#111] border border-[#333] rounded overflow-hidden">
                    {[
                      { val: "none", label: "—" },
                      { val: "uppercase", label: "AA" },
                      { val: "lowercase", label: "aa" },
                      { val: "capitalize", label: "Aa" },
                    ].map((tr) => (
                      <button
                        key={tr.val}
                        type="button"
                        onClick={() =>
                          onUpdateStyle({
                            textTransform:
                              currentStyle.textTransform === tr.val ? undefined : (tr.val as any),
                          })
                        }
                        className={`py-1 text-[10px] font-bold cursor-pointer ${
                          currentStyle.textTransform === tr.val
                            ? "bg-[#fe9201] text-[#080300]"
                            : "text-[#999] hover:text-white"
                        }`}
                      >
                        {tr.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Italic & Underline */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateStyle({
                      fontStyle: currentStyle.fontStyle === "italic" ? undefined : "italic",
                    })
                  }
                  className={`flex-1 py-1 rounded text-[11px] font-bold italic border cursor-pointer ${
                    currentStyle.fontStyle === "italic"
                      ? "bg-[#fe9201] text-[#080300] border-[#fe9201]"
                      : "bg-[#111] text-[#aaa] border-[#333] hover:text-white"
                  }`}
                >
                  Italic
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateStyle({
                      textDecoration:
                        currentStyle.textDecoration === "underline" ? undefined : "underline",
                    })
                  }
                  className={`flex-1 py-1 rounded text-[11px] font-bold underline border cursor-pointer ${
                    currentStyle.textDecoration === "underline"
                      ? "bg-[#fe9201] text-[#080300] border-[#fe9201]"
                      : "bg-[#111] text-[#aaa] border-[#333] hover:text-white"
                  }`}
                >
                  Underline
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. SPACING: INTERACTIVE BOX MODEL */}
      <div className="border border-[#2b2b2b] rounded-lg bg-[#161616] overflow-hidden">
        <button
          type="button"
          onClick={() => toggleGroup("spacing")}
          className="w-full px-3 py-2 bg-[#202020] flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-white cursor-pointer"
        >
          <span>Spacing (Margin & Padding)</span>
          <span className="text-[#888]">{openGroups.spacing ? "−" : "+"}</span>
        </button>

        {openGroups.spacing && (
          <div className="p-3">
            <div className="border border-[#fe9201]/35 bg-[#1c1a16] p-2 rounded-lg text-center space-y-1.5">
              <div className="text-[9px] text-[#fe9201] font-bold uppercase tracking-wider">
                Margin (px)
              </div>
              <input
                type="text"
                placeholder="0"
                title="Margin Top"
                value={stripPx(currentStyle.marginTop)}
                onChange={(e) => onUpdateStyle({ marginTop: e.target.value })}
                className={spacingInputClass}
              />
              <div className="flex items-center justify-between gap-1.5">
                <input
                  type="text"
                  placeholder="0"
                  title="Margin Left"
                  value={stripPx(currentStyle.marginLeft)}
                  onChange={(e) => onUpdateStyle({ marginLeft: e.target.value })}
                  className={spacingInputClass}
                />

                {/* Inner Padding Box */}
                <div className="flex-1 border border-[#4a4a5e] bg-[#23232c] p-2 rounded space-y-1.5">
                  <div className="text-[9px] text-[#aaa] font-bold uppercase tracking-wider">
                    Padding (px)
                  </div>
                  <input
                    type="text"
                    placeholder="0"
                    title="Padding Top"
                    value={stripPx(currentStyle.paddingTop)}
                    onChange={(e) => onUpdateStyle({ paddingTop: e.target.value })}
                    className={spacingInputClass}
                  />
                  <div className="flex items-center justify-between gap-1">
                    <input
                      type="text"
                      placeholder="0"
                      title="Padding Left"
                      value={stripPx(currentStyle.paddingLeft)}
                      onChange={(e) => onUpdateStyle({ paddingLeft: e.target.value })}
                      className={spacingInputClass}
                    />
                    <span className="text-[9px] text-[#fe9201] font-mono truncate px-1">
                      {selectedElement.fieldKey}
                    </span>
                    <input
                      type="text"
                      placeholder="0"
                      title="Padding Right"
                      value={stripPx(currentStyle.paddingRight)}
                      onChange={(e) => onUpdateStyle({ paddingRight: e.target.value })}
                      className={spacingInputClass}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="0"
                    title="Padding Bottom"
                    value={stripPx(currentStyle.paddingBottom)}
                    onChange={(e) => onUpdateStyle({ paddingBottom: e.target.value })}
                    className={spacingInputClass}
                  />
                </div>

                <input
                  type="text"
                  placeholder="0"
                  title="Margin Right"
                  value={stripPx(currentStyle.marginRight)}
                  onChange={(e) => onUpdateStyle({ marginRight: e.target.value })}
                  className={spacingInputClass}
                />
              </div>
              <input
                type="text"
                placeholder="0"
                title="Margin Bottom"
                value={stripPx(currentStyle.marginBottom)}
                onChange={(e) => onUpdateStyle({ marginBottom: e.target.value })}
                className={spacingInputClass}
              />
            </div>
          </div>
        )}
      </div>

      {/* 5. SIZE & IMAGE DISPLAY */}
      <div className="border border-[#2b2b2b] rounded-lg bg-[#161616] overflow-hidden">
        <button
          type="button"
          onClick={() => toggleGroup("size")}
          className="w-full px-3 py-2 bg-[#202020] flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-white cursor-pointer"
        >
          <span>{isImage ? "Size & Image Fit" : "Size & Layout"}</span>
          <span className="text-[#888]">{openGroups.size ? "−" : "+"}</span>
        </button>

        {openGroups.size && (
          <div className="p-3 space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] text-[#888] font-bold uppercase block">Width</label>
                <input
                  type="text"
                  placeholder="auto"
                  value={currentStyle.width || ""}
                  onChange={(e) => onUpdateStyle({ width: e.target.value })}
                  className="w-full bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-[#888] font-bold uppercase block">Max W</label>
                <input
                  type="text"
                  placeholder="none"
                  value={currentStyle.maxWidth || ""}
                  onChange={(e) => onUpdateStyle({ maxWidth: e.target.value })}
                  className="w-full bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-[#888] font-bold uppercase block">Height</label>
                <input
                  type="text"
                  placeholder="auto"
                  value={currentStyle.height || ""}
                  onChange={(e) => onUpdateStyle({ height: e.target.value })}
                  className="w-full bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                />
              </div>
            </div>

            {isImage && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] font-bold uppercase">Object Fit</label>
                  <select
                    value={currentStyle.objectFit || ""}
                    onChange={(e) => onUpdateStyle({ objectFit: e.target.value as any })}
                    className="w-full bg-[#111] border border-[#333] rounded px-2 py-1 text-xs text-white outline-none focus:border-[#fe9201]"
                  >
                    <option value="">Default (cover)</option>
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                    <option value="fill">Fill</option>
                    <option value="scale-down">Scale Down</option>
                    <option value="none">None</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] font-bold uppercase">Position</label>
                  <select
                    value={currentStyle.objectPosition || ""}
                    onChange={(e) => onUpdateStyle({ objectPosition: e.target.value })}
                    className="w-full bg-[#111] border border-[#333] rounded px-2 py-1 text-xs text-white outline-none focus:border-[#fe9201]"
                  >
                    <option value="">Default (center)</option>
                    <option value="center">Center</option>
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 6. BACKGROUND & OPACITY */}
      <div className="border border-[#2b2b2b] rounded-lg bg-[#161616] overflow-hidden">
        <button
          type="button"
          onClick={() => toggleGroup("background")}
          className="w-full px-3 py-2 bg-[#202020] flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-white cursor-pointer"
        >
          <span>Background & Opacity</span>
          <span className="text-[#888]">{openGroups.background ? "−" : "+"}</span>
        </button>

        {openGroups.background && (
          <div className="p-3 space-y-3">
            {!isImage && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-[#888] font-bold uppercase">
                    Background Fill
                  </label>
                  {currentStyle.backgroundColor && (
                    <button
                      type="button"
                      onClick={() => onUpdateStyle({ backgroundColor: "" })}
                      className="text-[9px] text-[#fe9201] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={
                      currentStyle.backgroundColor && currentStyle.backgroundColor !== "transparent"
                        ? currentStyle.backgroundColor
                        : "#080300"
                    }
                    onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
                    className="w-8 h-7 rounded bg-transparent border border-[#333] cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    placeholder="transparent"
                    value={currentStyle.backgroundColor || ""}
                    onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
                    className="flex-1 bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="Transparent"
                    onClick={() => onUpdateStyle({ backgroundColor: "transparent" })}
                    className="w-5 h-5 rounded-full border border-[#555] bg-[repeating-linear-gradient(45deg,#333,#333_3px,#111_3px,#111_6px)] cursor-pointer"
                  />
                  {BRAND_BG_COLORS.map((swatch) => (
                    <button
                      key={swatch.value}
                      type="button"
                      title={swatch.label}
                      onClick={() => onUpdateStyle({ backgroundColor: swatch.value })}
                      className={`w-5 h-5 rounded-full border transition cursor-pointer ${
                        currentStyle.backgroundColor?.toLowerCase() === swatch.value
                          ? "border-[#fe9201] scale-110 ring-2 ring-[#fe9201]/40"
                          : "border-[#444] hover:scale-105"
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-[#888] font-bold uppercase">Opacity</span>
                <span className="font-mono text-[#fe9201]">
                  {currentStyle.opacity
                    ? `${Math.round(
                        Number(currentStyle.opacity) > 1
                          ? Number(currentStyle.opacity)
                          : Number(currentStyle.opacity) * 100,
                      )}%`
                    : "Default"}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={
                  currentStyle.opacity !== undefined && currentStyle.opacity !== ""
                    ? Math.round(
                        Number(currentStyle.opacity) > 1
                          ? Number(currentStyle.opacity)
                          : Number(currentStyle.opacity) * 100,
                      )
                    : 100
                }
                onChange={(e) =>
                  onUpdateStyle({ opacity: String(Number(e.target.value) / 100) })
                }
                className="w-full accent-[#fe9201] cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>

      {/* 7. BORDERS & RADIUS */}
      <div className="border border-[#2b2b2b] rounded-lg bg-[#161616] overflow-hidden">
        <button
          type="button"
          onClick={() => toggleGroup("border")}
          className="w-full px-3 py-2 bg-[#202020] flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-white cursor-pointer"
        >
          <span>Borders & Corners</span>
          <span className="text-[#888]">{openGroups.border ? "−" : "+"}</span>
        </button>

        {openGroups.border && (
          <div className="p-3 space-y-2.5">
            <div className="space-y-1">
              <label className="text-[10px] text-[#888] font-bold uppercase block">
                Corner Radius (px)
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="0"
                  value={stripPx(currentStyle.borderRadius)}
                  onChange={(e) => onUpdateStyle({ borderRadius: e.target.value })}
                  className="w-20 bg-[#111] border border-[#333] focus:border-[#fe9201] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                />
                {["0", "4", "8", "16", "999"].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onUpdateStyle({ borderRadius: `${r}px` })}
                    className={`flex-1 py-1 rounded text-[9px] font-bold border cursor-pointer ${
                      stripPx(currentStyle.borderRadius) === r
                        ? "bg-[#fe9201] text-[#080300] border-[#fe9201]"
                        : "bg-[#1e1e1e] text-[#aaa] border-[#333]"
                    }`}
                  >
                    {r === "999" ? "Pill" : r}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] text-[#888] font-bold uppercase block">Width</label>
                <input
                  type="text"
                  placeholder="0"
                  value={stripPx(currentStyle.borderWidth)}
                  onChange={(e) => onUpdateStyle({ borderWidth: e.target.value })}
                  className="w-full bg-[#111] border border-[#333] rounded px-2 py-1 text-xs text-white font-mono outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-[#888] font-bold uppercase block">Style</label>
                <select
                  value={currentStyle.borderStyle || "solid"}
                  onChange={(e) => onUpdateStyle({ borderStyle: e.target.value as any })}
                  className="w-full bg-[#111] border border-[#333] rounded px-1.5 py-1 text-xs text-white outline-none"
                >
                  <option value="solid">Solid</option>
                  <option value="dashed">Dashed</option>
                  <option value="dotted">Dotted</option>
                  <option value="none">None</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-[#888] font-bold uppercase block">Color</label>
                <input
                  type="color"
                  value={currentStyle.borderColor || "#fe9201"}
                  onChange={(e) => onUpdateStyle({ borderColor: e.target.value })}
                  className="w-full h-7 rounded bg-transparent border border-[#333] cursor-pointer p-0.5"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
