import React, { useState } from "react";
import { useCms } from "./CmsContext";
import { defaultSections } from "./defaultContent";
import { StyleInspectorPanel } from "./StyleInspectorPanel";
import { StudioInnerPages } from "./StudioInnerPages";
import {
  getBannerLayerStyles,
  getElementStyle,
  getElementStyleConfig,
  getInheritedSectionStyleConfig,
  toReactCssStyle,
} from "./styleUtils";
import { getProductsList, type ProductItem } from "./productUtils";

type DeviceMode = "desktop" | "tablet" | "mobile";

const SHARED_SECTION_META: Record<string, string> = {
  "Home:cta": "Shared CTA banner — edits apply across Home, About, Services, Products, Gallery, and News.",
  "Home:leadership": "Shared Leadership section — edits apply across both Home and About pages.",
  "Home:featured_products": "Synced with the Products catalogue — first 4 products appear here on Home.",
  "Products:items": "Synced Product Catalogue — adding, editing, or deleting products updates both Products and Home.",
  "Home:news_preview": "Synced with News & Insights — first 3 articles appear here on Home.",
  "News:feed": "Synced Trade Briefs — editing articles updates both News and Home.",
  "Services:fmcg": "Shared Service #01 — title, description, and image sync between Home and Services.",
  "Services:trading": "Shared Service #02 — title, description, and image sync between Home and Services.",
  "Services:mining": "Shared Service #03 — title, description, and image sync between Home and Services.",
  "Contact:info": "Shared Contact Details — phone, email, and address also update the site-wide Footer.",
};

export function WebflowStudio({
  page: initialPage = "Home",
  onBackToDashboard,
  onLogout,
}: {
  page?: string;
  onBackToDashboard: () => void;
  onLogout?: () => void;
}) {
  const {
    content,
    updateSectionField,
    updateElementStyle,
    addProduct,
    updateProduct,
    deleteProduct,
    moveProduct,
    saveAllSections,
    hasUnsavedChanges,
    seoList,
    updateSeo,
    saveSeo,
    assets,
    uploadAssets,
  } = useCms();

  const [activePage, setActivePage] = useState<string>(initialPage);
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [rightTab, setRightTab] = useState<"style" | "settings" | "seo">("style");
  const [leftTab, setLeftTab] = useState<"navigator" | "assets">("navigator");

  const [selectedElement, setSelectedElement] = useState<{
    pageKey?: string;
    sectionKey: string;
    fieldKey: string;
    type: "text" | "image" | "section";
    tag: string;
    productId?: string;
  }>({
    pageKey: initialPage,
    sectionKey: "hero",
    fieldKey: initialPage === "Home" ? "title_1" : "title",
    type: "text",
    tag: "H1",
  });

  const [imagePopup, setImagePopup] = useState<{
    pageKey?: string;
    sectionKey: string;
    fieldKey: string;
    currentSrc: string;
    productId?: string;
    x?: number;
    y?: number;
  } | null>(null);

  const [saveStatus, setSaveStatus] = useState<string>("");

  const pages = ["Home", "About", "Services", "Products", "Gallery", "News", "Careers", "Contact"];
  const currentSections = content[activePage] || defaultSections[activePage] || {};

  const handleSave = async () => {
    setSaveStatus("Saving changes to database...");
    const ok = await saveAllSections();
    if (ok) {
      setSaveStatus("Published & Saved to Database!");
      setTimeout(() => setSaveStatus(""), 3500);
    } else {
      setSaveStatus("Failed to save.");
    }
  };

  const currentSeo = seoList[activePage] || {
    page_key: activePage,
    title: `${activePage} | AuGust Aurea Limited`,
    description: `AuGust Aurea Limited ${activePage} page - Reliable trade and distribution across Tanzania.`,
    canonical_path: activePage === "Home" ? "/" : `/${activePage.toLowerCase()}`,
    keywords: "Tanzania wholesale, East Africa corridor, FMCG supply",
    og_image: "https://images.unsplash.com/photo-1786207289475-e08d256f0258?auto=format&fit=crop&w=1200&q=80",
  };

  const containerWidth =
    device === "desktop" ? "100%" : device === "tablet" ? "768px" : "390px";

  const productsList = getProductsList(content);
  const targetPage = selectedElement.pageKey || activePage;
  const sharedDesc = SHARED_SECTION_META[`${targetPage}:${selectedElement.sectionKey}`];
  const selectedProduct: ProductItem | null =
    selectedElement.productId
      ? productsList.find((p) => p.id === selectedElement.productId) || null
      : null;

  // Helper for selecting elements
  const selectElem = (
    sectionKey: string,
    fieldKey: string,
    type: "text" | "image" | "section",
    tag: string,
    pageKey?: string,
    productId?: string,
  ) => {
    setSelectedElement({
      pageKey: pageKey || activePage,
      sectionKey,
      fieldKey,
      type,
      tag,
      productId,
    });
  };

  const isSelectedElem = (sectionKey: string, fieldKey: string, pageKey?: string) =>
    (selectedElement.pageKey || activePage) === (pageKey || activePage) &&
    selectedElement.sectionKey === sectionKey &&
    selectedElement.fieldKey === fieldKey;

  const elemStyle = (
    sectionKey: string,
    fieldKey: string,
    inlineTextAlignSupport = false,
    pageKey?: string,
  ) => {
    const pKey = pageKey || activePage;
    if (fieldKey === "_section" || fieldKey.includes("image") || fieldKey.includes("img_")) {
      return getElementStyle(content, pKey, sectionKey, fieldKey, {
        inlineTextAlignSupport,
      });
    }
    return toReactCssStyle(
      {
        ...getInheritedSectionStyleConfig(content, pKey, sectionKey),
        ...getElementStyleConfig(content, pKey, sectionKey, fieldKey),
      },
      { inlineTextAlignSupport },
    );
  };

  return (
    <div className="admin-portal fixed inset-0 bg-[#121212] text-[#d1d1d1] flex flex-col font-sans select-none overflow-hidden z-[999999]">
      {/* 1. TOP WEBFLOW STUDIO HEADER */}
      <header className="h-[48px] bg-[#1f1f1f] border-b border-[#2e2e2e] flex items-center justify-between px-3 shrink-0 text-xs shadow-lg z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToDashboard}
            className="flex items-center gap-2 bg-[#2d273a] hover:bg-[#3d3352] text-[#fe9201] border border-[#fe9201]/40 font-bold px-3 py-1.5 rounded-lg transition text-xs shadow"
          >
            <span>←</span> Admin Dashboard
          </button>

          <div className="h-4 w-px bg-[#353535]"></div>

          <div className="flex items-center gap-2">
            <span className="text-[#888] font-bold text-[11px] uppercase">Page:</span>
            <select
              value={activePage}
              onChange={(e) => {
                setActivePage(e.target.value);
                const firstSec = Object.keys(content[e.target.value] || defaultSections[e.target.value] || {})[0] || "hero";
                setSelectedElement({
                  pageKey: e.target.value,
                  sectionKey: firstSec,
                  fieldKey: e.target.value === "Home" ? "title_1" : "title",
                  type: "text",
                  tag: "H1",
                });
                setImagePopup(null);
              }}
              className="bg-[#2a2a2a] border border-[#3e3e3e] text-white font-extrabold px-3 py-1 rounded-md outline-none cursor-pointer hover:border-[#fe9201] transition text-xs"
            >
              {pages.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="text-[11px] text-[#777] hidden md:flex items-center gap-1 font-mono">
            <span>body</span> &gt;{" "}
            {targetPage !== activePage && (
              <>
                <span className="text-sky-400">[{targetPage}]</span> &gt;{" "}
              </>
            )}
            <span className="text-[#fe9201]">{selectedElement.sectionKey}</span> &gt;{" "}
            <span className="text-white">{selectedElement.fieldKey}</span>
            {sharedDesc && (
              <span className="ml-2 text-[9px] bg-sky-500/20 text-sky-300 border border-sky-400/30 px-1.5 py-0.5 rounded font-sans font-bold">
                🔗 Synced
              </span>
            )}
          </div>
        </div>

        {/* Device Switcher */}
        <div className="flex items-center bg-[#181818] border border-[#333] rounded-lg p-0.5">
          <button
            onClick={() => setDevice("desktop")}
            className={`px-3 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
              device === "desktop" ? "bg-[#333] text-white shadow-sm" : "text-[#777] hover:text-white"
            }`}
          >
            <span>🖥</span> Desktop
          </button>
          <button
            onClick={() => setDevice("tablet")}
            className={`px-3 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
              device === "tablet" ? "bg-[#333] text-white shadow-sm" : "text-[#777] hover:text-white"
            }`}
          >
            <span>📱</span> Tablet
          </button>
          <button
            onClick={() => setDevice("mobile")}
            className={`px-3 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
              device === "mobile" ? "bg-[#333] text-white shadow-sm" : "text-[#777] hover:text-white"
            }`}
          >
            <span>📲</span> Mobile
          </button>
        </div>

        {/* Publish & Status */}
        <div className="flex items-center gap-3">
          {saveStatus && (
            <span className="text-emerald-400 font-extrabold text-[11px] animate-pulse">
              {saveStatus}
            </span>
          )}

          <a
            href={activePage === "Home" ? "/" : `/${activePage.toLowerCase()}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-[#888] hover:text-white font-bold flex items-center gap-1 transition"
          >
            View Live Site ↗
          </a>

          <button
            onClick={handleSave}
            className={`px-4 py-1.5 rounded-lg font-black text-xs uppercase tracking-wider transition shadow-md flex items-center gap-1.5 ${
              hasUnsavedChanges
                ? "bg-[#fe9201] hover:bg-[#e08200] text-[#080300] ring-2 ring-[#fe9201]/50"
                : "bg-[#2d2d2d] hover:bg-[#383838] text-white"
            }`}
          >
            <span>🚀</span> Publish & Save
          </button>

          {onLogout && (
            <button
              onClick={onLogout}
              title="Sign Out"
              className="px-2.5 py-1.5 bg-[#251f2f] hover:bg-rose-500/20 text-[#a59ebf] hover:text-rose-300 border border-[#3e3450] hover:border-rose-500/40 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Exit</span>
            </button>
          )}
        </div>
      </header>

      {/* 2. MAIN STUDIO WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT SIDEBAR: NAVIGATOR & ASSETS */}
        <aside className="w-[260px] bg-[#1a1a1a] border-r border-[#2b2b2b] flex flex-col shrink-0">
          <div className="flex border-b border-[#2b2b2b] bg-[#222]">
            <button
              onClick={() => setLeftTab("navigator")}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider ${
                leftTab === "navigator"
                  ? "text-white border-b-2 border-[#fe9201] bg-[#1a1a1a]"
                  : "text-[#777] hover:text-white"
              }`}
            >
              Navigator
            </button>
            <button
              onClick={() => setLeftTab("assets")}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider ${
                leftTab === "assets"
                  ? "text-white border-b-2 border-[#fe9201] bg-[#1a1a1a]"
                  : "text-[#777] hover:text-white"
              }`}
            >
              Assets
            </button>
          </div>

          {/* Navigator Tree */}
          {leftTab === "navigator" && (
            <div className="flex-1 overflow-y-auto p-2 space-y-1 text-xs">
              <div className="text-[10px] text-[#666] font-bold uppercase px-2 py-1 tracking-wider">
                Page Hierarchy ({activePage})
              </div>

              {Object.keys(currentSections).map((secKey) => {
                const sec = currentSections[secKey];
                const isSecActive =
                  selectedElement.sectionKey === secKey &&
                  (selectedElement.pageKey || activePage) === activePage;
                const isProductItemsSec = activePage === "Products" && secKey === "items";
                const fieldKeys = Object.keys(sec).filter(
                  (k) => !k.startsWith("_") && k !== "list" && !(isProductItemsSec && /^prod_\d+_/.test(k)),
                );
                const isShared = Boolean(SHARED_SECTION_META[`${activePage}:${secKey}`]);

                return (
                  <div key={secKey} className="space-y-0.5">
                    <div
                      onClick={() => selectElem(secKey, "_section", "section", "SEC")}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded cursor-pointer transition ${
                        isSecActive && selectedElement.fieldKey === "_section"
                          ? "bg-[#fe9201] text-[#080300] font-black"
                          : isSecActive
                            ? "bg-[#2a2a2a] text-white font-bold"
                            : "hover:bg-[#222] text-[#888]"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span className={selectedElement.fieldKey === "_section" && isSecActive ? "text-[#080300]" : "text-[#fe9201]"}>📁</span>
                        <span className="capitalize truncate">{secKey.replace(/_/g, " ")}</span>
                        {isShared && <span title="Shared across pages" className="text-[10px]">🔗</span>}
                      </div>
                      <span className="text-[9px] bg-black/40 text-[#888] px-1.5 rounded uppercase font-mono">
                        Sec
                      </span>
                    </div>

                    <div className="pl-4 space-y-0.5">
                      {isProductItemsSec && (
                        <div className="space-y-1 pb-1">
                          <button
                            type="button"
                            onClick={() => {
                              const created = addProduct();
                              selectElem("items", `${created.id}_name`, "text", "H3", "Products", created.id);
                            }}
                            className="w-full py-1 px-2 bg-[#fe9201]/20 hover:bg-[#fe9201] text-[#fe9201] hover:text-[#080300] border border-[#fe9201]/40 rounded text-[10px] font-black uppercase tracking-wider transition cursor-pointer"
                          >
                            + Add Product
                          </button>
                          {productsList.map((prod, idx) => {
                            const isProdSel = selectedElement.productId === prod.id;
                            return (
                              <div
                                key={prod.id}
                                onClick={() =>
                                  selectElem("items", `${prod.id}_name`, "text", "H3", "Products", prod.id)
                                }
                                className={`flex items-center justify-between px-2 py-1 rounded text-[11px] cursor-pointer transition ${
                                  isProdSel
                                    ? "bg-[#fe9201] text-[#080300] font-black"
                                    : "hover:bg-[#252525] text-[#aaa] hover:text-white"
                                }`}
                              >
                                <span className="truncate">
                                  {idx + 1}. {prod.name}
                                </span>
                                {productsList.length > 1 && (
                                  <button
                                    type="button"
                                    title="Delete product"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteProduct(prod.id);
                                    }}
                                    className={`text-[10px] px-1 rounded font-bold ${
                                      isProdSel ? "text-[#080300] hover:bg-black/15" : "text-rose-400 hover:bg-rose-500/20"
                                    }`}
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {fieldKeys.map((fieldKey) => {
                        const isSelected =
                          isSecActive && selectedElement.fieldKey === fieldKey;
                        const isImg =
                          fieldKey.includes("image") ||
                          fieldKey.includes("bg_") ||
                          fieldKey.includes("truck_image") ||
                          fieldKey.startsWith("img_");
                        const hasCustomStyle = !!sec._styles?.[fieldKey];
                        const tagLabel = isImg
                          ? "IMG"
                          : fieldKey.includes("btn") || fieldKey === "button"
                            ? "BTN"
                            : fieldKey.includes("title")
                              ? secKey === "hero"
                                ? "H1"
                                : "H2"
                              : "TXT";

                        return (
                          <div
                            key={fieldKey}
                            onClick={() => {
                              selectElem(secKey, fieldKey, isImg ? "image" : "text", tagLabel);
                              if (isImg) {
                                setImagePopup({
                                  pageKey: activePage,
                                  sectionKey: secKey,
                                  fieldKey,
                                  currentSrc: sec[fieldKey],
                                });
                              }
                            }}
                            className={`flex items-center justify-between px-2 py-1 rounded text-[11px] cursor-pointer transition ${
                              isSelected
                                ? "bg-[#fe9201] text-[#080300] font-black"
                                : "hover:bg-[#252525] text-[#888] hover:text-white"
                            }`}
                          >
                            <span className="truncate flex items-center gap-1.5">
                              {hasCustomStyle && (
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    isSelected ? "bg-[#080300]" : "bg-[#fe9201]"
                                  }`}
                                  title="Custom styles applied"
                                />
                              )}
                              <span className="truncate">{fieldKey.replace(/_/g, " ")}</span>
                            </span>
                            <span className="text-[9px] opacity-75">{tagLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Assets Tab */}
          {leftTab === "assets" && (
            <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
              <label className="block text-center bg-[#fe9201] text-[#080300] font-black uppercase text-[11px] py-2 rounded-lg cursor-pointer hover:bg-white transition shadow">
                + Upload New Asset
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => e.target.files && uploadAssets(e.target.files)}
                  className="hidden"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 pt-2">
                {assets.map((asset) => (
                  <div
                    key={asset.id}
                    onClick={() => {
                      if (selectedElement.type === "image") {
                        if (selectedElement.productId) {
                          updateProduct(selectedElement.productId, { image: asset.url });
                        } else {
                          updateSectionField(targetPage, selectedElement.sectionKey, selectedElement.fieldKey, asset.url);
                        }
                        if (imagePopup) {
                          setImagePopup({ ...imagePopup, currentSrc: asset.url });
                        }
                      }
                    }}
                    className="border border-[#333] hover:border-[#fe9201] rounded-lg overflow-hidden cursor-pointer group relative bg-black/40"
                  >
                    <img src={asset.url} alt="" className="w-full h-16 object-cover" />
                    <div className="p-1 text-[9px] truncate text-[#aaa]">{asset.original_name}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* CENTER CANVAS: 1:1 AUTHENTIC LIVE DESIGN RENDERING */}
        <main className="flex-1 bg-[#0b0b0b] flex flex-col items-center justify-start p-6 overflow-auto relative">
          <div
            style={{ width: containerWidth, maxWidth: device === "desktop" ? "1280px" : undefined }}
            className={`studio-canvas-content ${
              device === "mobile" ? "canvas-mobile" : device === "tablet" ? "canvas-tablet" : "canvas-desktop"
            } bg-[#080300] text-white h-fit min-h-full rounded-lg shadow-2xl overflow-x-hidden relative border border-[#2b2b2b] transition-all duration-300 antialiased font-['Manrope',sans-serif]`}
          >
            {/* === PAGE: HOME CANVAS === */}
            {activePage === "Home" && (
              <div className="space-y-0">
                {/* 1. Hero Section */}
                {currentSections.hero && (() => {
                  const heroBanner = getBannerLayerStyles(content, "Home", "hero", "bg_image", "#080300d9");
                  return (
                  <div
                    onClick={() => selectElem("hero", "_section", "section", "SEC")}
                    style={heroBanner.sectionStyle}
                    className={`relative overflow-hidden bg-[#080300] text-white group cursor-pointer transition-all ${
                      isSelectedElem("hero", "_section")
                        ? "ring-2 ring-inset ring-[#fe9201]"
                        : "hover:ring-1 hover:ring-inset hover:ring-[#fe9201]/40"
                    } ${device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-24 px-12"}`}
                  >
                    <img
                      src={currentSections.hero.bg_image || "https://images.unsplash.com/photo-1786207289475-e08d256f0258?auto=format&fit=crop&w=1800&q=85"}
                      alt=""
                      style={heroBanner.imageStyle}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectElem("hero", "bg_image", "image", "IMG");
                        setImagePopup({ pageKey: "Home", sectionKey: "hero", fieldKey: "bg_image", currentSrc: currentSections.hero.bg_image });
                      }}
                      className={`absolute inset-0 w-full h-full object-cover transition cursor-pointer ${
                        isSelectedElem("hero", "bg_image") ? "ring-2 ring-inset ring-[#fe9201]" : ""
                      }`}
                    />
                    <div className="absolute inset-0 pointer-events-none" style={heroBanner.overlayStyle} />
                    <div className={`relative z-10 space-y-4 ${device === "mobile" ? "max-w-full" : "max-w-3xl"}`}>
                      <div className="flex items-center gap-3.5 text-xs font-extrabold uppercase tracking-[1.38px] text-white">
                        <span className="w-9 h-0.5 bg-[#fe9201] inline-block shrink-0"></span>
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("hero", "eyebrow", true)}
                          onBlur={(e) => updateSectionField("Home", "hero", "eyebrow", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("hero", "eyebrow", "text", "SPAN");
                          }}
                          className={`outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 ${
                            isSelectedElem("hero", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.hero.eyebrow}
                        </span>
                      </div>

                      <h1 className={`font-normal leading-[1.08] tracking-[-0.045em] text-white ${
                        device === "mobile"
                          ? "text-[42px]"
                          : device === "tablet"
                            ? "text-[52px]"
                            : "text-[64px]"
                      }`}>
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("hero", "title_1", true)}
                          onBlur={(e) => updateSectionField("Home", "hero", "title_1", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("hero", "title_1", "text", "H1");
                          }}
                          className={`outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 ${
                            isSelectedElem("hero", "title_1") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.hero.title_1}
                        </span>
                        <br />
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("hero", "title_2", true)}
                          onBlur={(e) => updateSectionField("Home", "hero", "title_2", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("hero", "title_2", "text", "H1");
                          }}
                          className={`outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 ${
                            isSelectedElem("hero", "title_2") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.hero.title_2}
                        </span>
                        <span className="text-[#fe9201]">.</span>
                      </h1>

                      <p
                        contentEditable
                        suppressContentEditableWarning
                        style={elemStyle("hero", "copy")}
                        onBlur={(e) => updateSectionField("Home", "hero", "copy", e.currentTarget.innerText)}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectElem("hero", "copy", "text", "P");
                        }}
                        className={`text-[#cfcfcf] leading-relaxed outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 ${
                          device === "mobile" ? "text-sm max-w-full" : "text-base max-w-xl"
                        } ${isSelectedElem("hero", "copy") ? "ring-2 ring-[#fe9201]" : ""}`}
                      >
                        {currentSections.hero.copy}
                      </p>

                      <div className={`flex gap-3 pt-3 ${device === "mobile" ? "flex-col w-full" : "items-center"}`}>
                        <button
                          type="button"
                          style={elemStyle("hero", "btn_primary")}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("hero", "btn_primary", "text", "BTN");
                          }}
                          className={`h-12 px-6 bg-[#fe9201] text-[#080300] font-extrabold text-[11px] tracking-[0.14em] uppercase rounded flex items-center justify-center gap-3 border border-[#fe9201] cursor-pointer ${
                            isSelectedElem("hero", "btn_primary") ? "ring-2 ring-white" : ""
                          }`}
                        >
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => updateSectionField("Home", "hero", "btn_primary", e.currentTarget.innerText)}
                            className="outline-none"
                          >
                            {currentSections.hero.btn_primary || "Enquire Now"}
                          </span>
                          <span className="text-base font-bold">→</span>
                        </button>
                        <button
                          type="button"
                          style={elemStyle("hero", "btn_secondary")}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("hero", "btn_secondary", "text", "BTN");
                          }}
                          className={`h-12 px-6 bg-transparent text-white font-extrabold text-[11px] tracking-[0.14em] uppercase rounded flex items-center justify-center gap-3 border border-white cursor-pointer hover:bg-white hover:text-[#080300] transition-colors ${
                            isSelectedElem("hero", "btn_secondary") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => updateSectionField("Home", "hero", "btn_secondary", e.currentTarget.innerText)}
                            className="outline-none"
                          >
                            {currentSections.hero.btn_secondary || "View Products"}
                          </span>
                          <span className="text-base font-bold">→</span>
                        </button>
                      </div>
                    </div>

                    {/* Hero Right Map Watermark - Hidden on mobile view */}
                    {device !== "mobile" && (
                      <div className="absolute right-4 top-[15%] h-[68%] opacity-20 pointer-events-none hidden md:block">
                        <svg
                          className="h-full w-auto"
                          viewBox="0 0 150 190"
                          role="img"
                          aria-label="Tanzania trade network map"
                        >
                          <path
                            fill="rgba(255, 255, 255, 0.05)"
                            stroke="white"
                            strokeWidth="1.2"
                            d="M31 8 55 18 72 15 92 24 115 22 126 39 119 57 128 76 117 94 111 123 92 138 81 166 64 180 47 164 31 158 23 136 28 117 16 97 20 75 11 57 20 39 17 21Z"
                          />
                          <path
                            fill="none"
                            stroke="#fe9201"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                            d="M95 57 66 81 45 42M95 57 86 25M66 81 48 130M66 81 19 73M95 57l24-5"
                          />
                          {[[95, 57], [66, 81], [45, 42], [86, 25], [48, 130], [19, 73], [119, 52]].map((d, i) => (
                            <circle key={i} cx={d[0]} cy={d[1]} r="3" fill="#fe9201" />
                          ))}
                        </svg>
                      </div>
                    )}

                    {/* Hero Bottom Index - Hidden on mobile */}
                    {device !== "mobile" && (
                      <div className="absolute right-8 bottom-6 text-xs font-bold tracking-[1.41px] items-center gap-3 text-white hidden md:flex">
                        DAR ES SALAAM <span className="w-10 h-px bg-[#fe9201] inline-block"></span> 06.7924° S
                      </div>
                    )}
                  </div>
                  );
                })()}

                {/* 2. Credentials Bar */}
                {currentSections.credentials && (
                  <div
                    onClick={() => selectElem("credentials", "_section", "section", "SEC")}
                    style={elemStyle("credentials", "_section")}
                    className={`bg-white border-b border-[#e3e2e8] text-[#080300] transition-all cursor-pointer ${
                      device === "mobile"
                        ? "py-4 px-4 grid grid-cols-2 gap-2"
                        : "py-6 px-12 grid grid-cols-2 md:grid-cols-4"
                    } ${isSelectedElem("credentials", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    {Object.keys(currentSections.credentials)
                      .filter((k) => !k.startsWith("_"))
                      .map((k, idx) => (
                        <div
                          key={k}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("credentials", k, "text", "SPAN");
                          }}
                          className={`flex items-center justify-center gap-3 py-2 cursor-pointer hover:text-[#fe9201] transition-colors ${
                            idx < 3 ? "md:border-r md:border-[#ddd]" : ""
                          } ${idx % 2 === 0 ? "border-r border-[#ddd] md:border-r" : ""}`}
                        >
                          <span className="text-[#fe9201] text-base font-bold">✦</span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("credentials", k, true)}
                            onBlur={(e) => updateSectionField("Home", "credentials", k, e.currentTarget.innerText)}
                            className={`outline-none font-bold text-xs uppercase tracking-[0.52px] text-[#080300] rounded px-1 ${
                              isSelectedElem("credentials", k) ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.credentials[k]}
                          </span>
                        </div>
                      ))}
                  </div>
                )}

                {/* 3. Who We Are Section */}
                {currentSections.who && (
                  <div
                    onClick={() => selectElem("who", "_section", "section", "SEC")}
                    style={elemStyle("who", "_section")}
                    className={`bg-[#f5f4f8] text-[#1a1a2e] transition-all cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("who", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className={`max-w-6xl mx-auto items-center ${
                      device === "mobile" ? "grid grid-cols-1 gap-8" : "grid md:grid-cols-[1fr_1.25fr] gap-12"
                    }`}>
                      <div className="space-y-6">
                        <div className="grid grid-cols-[auto_1fr] gap-6 items-start">
                          <span
                            className={`font-extrabold text-transparent select-none leading-[0.85] ${
                              device === "mobile" ? "text-[46px] tracking-[-3px]" : "text-[69px] tracking-[-5px]"
                            }`}
                            style={{ WebkitTextStroke: "1px #08030033" }}
                          >
                            01
                          </span>
                          <div>
                            <div className="flex items-center gap-3.5 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300] mb-4">
                              <span className="w-9 h-0.5 bg-[#fe9201] inline-block shrink-0"></span>
                              <span
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("who", "eyebrow", true)}
                                onBlur={(e) => updateSectionField("Home", "who", "eyebrow", e.currentTarget.innerText)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("who", "eyebrow", "text", "SPAN");
                                }}
                                className={`outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 ${
                                  isSelectedElem("who", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                                }`}
                              >
                                {currentSections.who.eyebrow}
                              </span>
                            </div>

                            <h2 className={`font-extrabold text-[#080300] leading-[1.08] m-0 ${
                              device === "mobile"
                                ? "text-[28px] sm:text-[32px] tracking-[-1.2px]"
                                : "text-4xl md:text-5xl tracking-[-2px]"
                            }`}>
                              <span
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("who", "title_1", true)}
                                onBlur={(e) => updateSectionField("Home", "who", "title_1", e.currentTarget.innerText)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("who", "title_1", "text", "H2");
                                }}
                                className={`outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 text-[#080300] ${
                                  isSelectedElem("who", "title_1") ? "ring-2 ring-[#fe9201]" : ""
                                }`}
                              >
                                {currentSections.who.title_1}
                              </span>
                              <br />
                              <span
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("who", "title_2", true)}
                                onBlur={(e) => updateSectionField("Home", "who", "title_2", e.currentTarget.innerText)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("who", "title_2", "text", "H2");
                                }}
                                className={`outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 text-[#080300] ${
                                  isSelectedElem("who", "title_2") ? "ring-2 ring-[#fe9201]" : ""
                                }`}
                              >
                                {currentSections.who.title_2}
                              </span>
                              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#080300] ml-2.5 align-middle mb-1"></span>
                            </h2>
                          </div>
                        </div>

                        <p
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("who", "copy")}
                          onBlur={(e) => updateSectionField("Home", "who", "copy", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("who", "copy", "text", "P");
                          }}
                          className={`text-base text-[#555365] leading-relaxed max-w-md outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 ${
                            isSelectedElem("who", "copy") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.who.copy}
                        </p>

                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("who", "link_text", "text", "LINK");
                          }}
                          className="inline-flex items-center gap-3 text-base font-extrabold text-[#080300] cursor-pointer hover:text-[#fe9201] transition-colors"
                        >
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("who", "link_text", true)}
                            onBlur={(e) => updateSectionField("Home", "who", "link_text", e.currentTarget.innerText)}
                            className={`outline-none rounded px-1 ${
                              isSelectedElem("who", "link_text") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.who.link_text}
                          </span>
                          <span className="text-lg font-bold">→</span>
                        </div>
                      </div>

                      <div className="relative">
                        <img
                          src={currentSections.who.image || "https://images.unsplash.com/photo-1586528116022-aeda1613c63d?auto=format&fit=crop&w=1400&q=80"}
                          alt=""
                          style={elemStyle("who", "image")}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("who", "image", "image", "IMG");
                            setImagePopup({ sectionKey: "who", fieldKey: "image", currentSrc: currentSections.who.image });
                          }}
                          className={`w-full object-cover rounded shadow-lg border-2 hover:border-[#fe9201] cursor-pointer ${
                            isSelectedElem("who", "image") ? "border-[#fe9201]" : "border-transparent"
                          } ${device === "mobile" ? "h-72" : "h-96"}`}
                        />
                        <div className="absolute -bottom-3 -left-3 bg-white p-4 border-t-2 border-[#fe9201] shadow-lg">
                          <b
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("who", "badge_bold", true)}
                            onBlur={(e) => updateSectionField("Home", "who", "badge_bold", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("who", "badge_bold", "text", "B");
                            }}
                            className={`block text-sm md:text-base text-[#080300] font-extrabold outline-none rounded px-0.5 ${
                              isSelectedElem("who", "badge_bold") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.who.badge_bold}
                          </b>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("who", "badge_sub", true)}
                            onBlur={(e) => updateSectionField("Home", "who", "badge_sub", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("who", "badge_sub", "text", "SPAN");
                            }}
                            className={`text-xs text-[#777] outline-none rounded px-0.5 ${
                              isSelectedElem("who", "badge_sub") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.who.badge_sub}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Services Intro + Visual Cards */}
                {currentSections.services_intro && (
                  <div
                    onClick={() => selectElem("services_intro", "_section", "section", "SEC")}
                    style={elemStyle("services_intro", "_section")}
                    className={`bg-[#faf9f8] text-[#1a1a2e] border-t border-[#e8e6e3] cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("services_intro", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className="max-w-6xl mx-auto space-y-10">
                      <div className="max-w-3xl mx-auto text-center space-y-3">
                        <div className="flex items-center justify-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                          <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("services_intro", "eyebrow", true)}
                            onBlur={(e) => updateSectionField("Home", "services_intro", "eyebrow", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("services_intro", "eyebrow", "text", "SPAN");
                            }}
                            className={`outline-none rounded px-1 ${
                              isSelectedElem("services_intro", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.services_intro.eyebrow}
                          </span>
                        </div>
                        <h2
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("services_intro", "title")}
                          onBlur={(e) => updateSectionField("Home", "services_intro", "title", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("services_intro", "title", "text", "H2");
                          }}
                          className={`text-4xl font-extrabold text-[#080300] tracking-tight outline-none rounded px-1 ${
                            isSelectedElem("services_intro", "title") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.services_intro.title}
                        </h2>
                        <p
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("services_intro", "copy")}
                          onBlur={(e) => updateSectionField("Home", "services_intro", "copy", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("services_intro", "copy", "text", "P");
                          }}
                          className={`text-sm text-[#626071] outline-none rounded px-1 ${
                            isSelectedElem("services_intro", "copy") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.services_intro.copy}
                        </p>
                      </div>

                      {currentSections.services_cards && (
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("services_cards", "_section", "section", "SEC");
                          }}
                          style={elemStyle("services_cards", "_section")}
                          className={`grid gap-5 ${device === "mobile" ? "grid-cols-1" : "md:grid-cols-3"} ${
                            isSelectedElem("services_cards", "_section") ? "ring-2 ring-[#fe9201] rounded p-1" : ""
                          }`}
                        >
                          {[1, 2, 3, 4, 5].map((n) => {
                            const sharedSvcKeys: Record<number, string> = { 1: "fmcg", 2: "trading", 3: "mining" };
                            const sharedKey = sharedSvcKeys[n];
                            const cardPage = sharedKey ? "Services" : "Home";
                            const cardSec = sharedKey || "services_cards";
                            const titleField = sharedKey ? "title" : `svc_${n}_title`;
                            const copyField = sharedKey ? "copy" : `svc_${n}_copy`;
                            const imageField = sharedKey ? "image" : `svc_${n}_image`;
                            const cardData = content?.[cardPage]?.[cardSec] || currentSections.services_cards;
                            const numLabel = currentSections.services_cards[`svc_${n}_num`] || `0${n}`;

                            return (
                              <div key={n} className="bg-white border border-[#e3e2e8] rounded overflow-hidden shadow-sm">
                                <div className="relative h-44">
                                  <img
                                    src={cardData[imageField] || currentSections.services_cards[`svc_${n}_image`]}
                                    alt=""
                                    style={elemStyle(cardSec, imageField, false, cardPage)}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectElem(cardSec, imageField, "image", "IMG", cardPage);
                                      setImagePopup({
                                        pageKey: cardPage,
                                        sectionKey: cardSec,
                                        fieldKey: imageField,
                                        currentSrc: cardData[imageField] || currentSections.services_cards[`svc_${n}_image`],
                                      });
                                    }}
                                    className={`w-full h-full object-cover cursor-pointer border-2 ${
                                      isSelectedElem(cardSec, imageField, cardPage)
                                        ? "border-[#fe9201]"
                                        : "border-transparent hover:border-[#fe9201]"
                                    }`}
                                  />
                                  <span className="absolute top-3 left-3 bg-[#080300] text-white text-[10px] font-extrabold px-2 py-1 rounded">
                                    {numLabel}
                                  </span>
                                  {sharedKey && (
                                    <span className="absolute top-3 right-3 bg-sky-600/90 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                                      🔗 Synced
                                    </span>
                                  )}
                                </div>
                                <div className="p-5 space-y-1.5">
                                  <div className="text-[10px] font-bold uppercase text-[#fe9201]">
                                    {numLabel} / Service
                                  </div>
                                  <div
                                    contentEditable
                                    suppressContentEditableWarning
                                    style={elemStyle(cardSec, titleField, false, cardPage)}
                                    onBlur={(e) => updateSectionField(cardPage, cardSec, titleField, e.currentTarget.innerText)}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectElem(cardSec, titleField, "text", "H3", cardPage);
                                    }}
                                    className={`text-lg font-extrabold text-[#080300] outline-none rounded px-1 ${
                                      isSelectedElem(cardSec, titleField, cardPage) ? "ring-2 ring-[#fe9201]" : ""
                                    }`}
                                  >
                                    {cardData[titleField] || currentSections.services_cards[`svc_${n}_title`]}
                                  </div>
                                  <p
                                    contentEditable
                                    suppressContentEditableWarning
                                    style={elemStyle(cardSec, copyField, false, cardPage)}
                                    onBlur={(e) => updateSectionField(cardPage, cardSec, copyField, e.currentTarget.innerText)}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectElem(cardSec, copyField, "text", "P", cardPage);
                                    }}
                                    className={`text-xs text-[#626071] leading-relaxed outline-none rounded px-1 ${
                                      isSelectedElem(cardSec, copyField, cardPage) ? "ring-2 ring-[#fe9201]" : ""
                                    }`}
                                  >
                                    {cardData[copyField] || currentSections.services_cards[`svc_${n}_copy`]}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 5. Where We Operate Dark Section */}
                {currentSections.operate && (
                  <div
                    onClick={() => selectElem("operate", "_section", "section", "SEC")}
                    style={elemStyle("operate", "_section")}
                    className={`bg-[#080300] text-white border-t border-white/10 cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("operate", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className="max-w-6xl mx-auto space-y-10">
                      <div className="flex items-start gap-6">
                        <span
                          className="font-extrabold text-transparent select-none leading-[0.85] text-[56px] tracking-[-3px]"
                          style={{ WebkitTextStroke: "1px #ffffff40" }}
                        >
                          03
                        </span>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#fe9201]">
                            <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("operate", "eyebrow", true)}
                              onBlur={(e) => updateSectionField("Home", "operate", "eyebrow", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("operate", "eyebrow", "text", "SPAN");
                              }}
                              className={`outline-none rounded px-1 ${
                                isSelectedElem("operate", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.operate.eyebrow}
                            </span>
                          </div>
                          <h2 className={`font-extrabold leading-tight text-white ${device === "mobile" ? "text-2xl" : "text-4xl"}`}>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("operate", "title_1", true)}
                              onBlur={(e) => updateSectionField("Home", "operate", "title_1", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("operate", "title_1", "text", "H2");
                              }}
                              className={`outline-none rounded px-1 ${
                                isSelectedElem("operate", "title_1") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.operate.title_1}
                            </span>
                            <br />
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("operate", "title_2", true)}
                              onBlur={(e) => updateSectionField("Home", "operate", "title_2", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("operate", "title_2", "text", "H2");
                              }}
                              className={`outline-none rounded px-1 ${
                                isSelectedElem("operate", "title_2") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.operate.title_2}
                            </span>
                          </h2>
                        </div>
                      </div>

                      <div className={`grid gap-8 items-center ${device === "mobile" ? "grid-cols-1" : "md:grid-cols-3"}`}>
                        <div className="space-y-4">
                          <p
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("operate", "copy")}
                            onBlur={(e) => updateSectionField("Home", "operate", "copy", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("operate", "copy", "text", "P");
                            }}
                            className={`text-sm text-white/75 leading-relaxed outline-none rounded px-1 ${
                              isSelectedElem("operate", "copy") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.operate.copy}
                          </p>
                          <div className="space-y-2.5">
                            {["loc_1", "loc_2", "loc_3", "loc_4"].map((lk) => (
                              <div
                                key={lk}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("operate", lk, "text", "SPAN");
                                }}
                                className="flex items-center gap-2.5 text-xs font-bold text-white"
                              >
                                <span className="w-4 h-4 rounded-full bg-[#fe9201] text-[#080300] inline-flex items-center justify-center text-[10px] font-black">
                                  ✓
                                </span>
                                <span
                                  contentEditable
                                  suppressContentEditableWarning
                                  style={elemStyle("operate", lk, true)}
                                  onBlur={(e) => updateSectionField("Home", "operate", lk, e.currentTarget.innerText)}
                                  className={`outline-none rounded px-1 ${
                                    isSelectedElem("operate", lk) ? "ring-2 ring-[#fe9201]" : ""
                                  }`}
                                >
                                  {currentSections.operate[lk]}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-center">
                          <svg className="h-56 w-auto opacity-80" viewBox="0 0 150 190" aria-hidden="true">
                            <path
                              fill="rgba(255,255,255,0.06)"
                              stroke="#fff"
                              strokeWidth="1.2"
                              d="M31 8 55 18 72 15 92 24 115 22 126 39 119 57 128 76 117 94 111 123 92 138 81 166 64 180 47 164 31 158 23 136 28 117 16 97 20 75 11 57 20 39 17 21Z"
                            />
                            <path
                              fill="none"
                              stroke="#fe9201"
                              strokeWidth="1.2"
                              strokeDasharray="2 2"
                              d="M95 57 66 81 45 42M95 57 86 25M66 81 48 130M66 81 19 73M95 57l24-5"
                            />
                          </svg>
                        </div>

                        <div className="border border-white/15 bg-white/5 p-6 rounded space-y-3">
                          <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">
                            Regional Corridor
                          </span>
                          <h3
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("operate", "reserved_title")}
                            onBlur={(e) => updateSectionField("Home", "operate", "reserved_title", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("operate", "reserved_title", "text", "H3");
                            }}
                            className={`text-xl font-extrabold text-white outline-none rounded px-1 ${
                              isSelectedElem("operate", "reserved_title") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.operate.reserved_title}
                          </h3>
                          <p
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("operate", "reserved_countries")}
                            onBlur={(e) => updateSectionField("Home", "operate", "reserved_countries", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("operate", "reserved_countries", "text", "P");
                            }}
                            className={`text-xs text-white/80 whitespace-pre-line outline-none rounded px-1 ${
                              isSelectedElem("operate", "reserved_countries") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.operate.reserved_countries}
                          </p>
                          <small
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("operate", "reserved_sub")}
                            onBlur={(e) => updateSectionField("Home", "operate", "reserved_sub", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("operate", "reserved_sub", "text", "SMALL");
                            }}
                            className={`block text-[11px] text-[#fe9201] outline-none rounded px-1 ${
                              isSelectedElem("operate", "reserved_sub") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.operate.reserved_sub}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. How We Work / Process Section */}
                {currentSections.process && (
                  <div
                    onClick={() => selectElem("process", "_section", "section", "SEC")}
                    style={elemStyle("process", "_section")}
                    className={`bg-white text-[#1a1a2e] cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("process", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className="max-w-6xl mx-auto space-y-10">
                      <div className="flex items-start gap-6">
                        <span
                          className="font-extrabold text-transparent select-none leading-[0.85] text-[56px] tracking-[-3px]"
                          style={{ WebkitTextStroke: "1px #08030033" }}
                        >
                          04
                        </span>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                            <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("process", "eyebrow", true)}
                              onBlur={(e) => updateSectionField("Home", "process", "eyebrow", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("process", "eyebrow", "text", "SPAN");
                              }}
                              className={`outline-none rounded px-1 ${
                                isSelectedElem("process", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.process.eyebrow}
                            </span>
                          </div>
                          <h2
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("process", "title")}
                            onBlur={(e) => updateSectionField("Home", "process", "title", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("process", "title", "text", "H2");
                            }}
                            className={`text-3xl md:text-4xl font-extrabold text-[#080300] outline-none rounded px-1 ${
                              isSelectedElem("process", "title") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.process.title}
                          </h2>
                        </div>
                      </div>

                      <div className={`grid gap-6 ${device === "mobile" ? "grid-cols-1" : "md:grid-cols-5"}`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <div key={n} className="space-y-2.5 border-t-2 border-[#fe9201] pt-4">
                            <span className="w-8 h-8 rounded-full bg-[#080300] text-white text-xs font-extrabold inline-flex items-center justify-center">
                              0{n}
                            </span>
                            <h3
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("process", `step_${n}`)}
                              onBlur={(e) => updateSectionField("Home", "process", `step_${n}`, e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("process", `step_${n}`, "text", "H3");
                              }}
                              className={`text-sm font-extrabold text-[#080300] outline-none rounded px-1 ${
                                isSelectedElem("process", `step_${n}`) ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.process[`step_${n}`]}
                            </h3>
                            <p
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("process", `step_${n}_desc`)}
                              onBlur={(e) => updateSectionField("Home", "process", `step_${n}_desc`, e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("process", `step_${n}_desc`, "text", "P");
                              }}
                              className={`text-xs text-[#626071] leading-relaxed outline-none rounded px-1 ${
                                isSelectedElem("process", `step_${n}_desc`) ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.process[`step_${n}_desc`]}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 7. Commitments Dark Section */}
                {currentSections.commitments && (() => {
                  const commitBanner = getBannerLayerStyles(content, "Home", "commitments", "bg_image", "rgba(8, 3, 0, 0.91)");
                  return (
                  <div
                    onClick={() => selectElem("commitments", "_section", "section", "SEC")}
                    style={commitBanner.sectionStyle}
                    className={`bg-[#080300] text-white border-t border-white/10 relative overflow-hidden transition-all cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("commitments", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <img
                      src={currentSections.commitments.bg_image || "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=1400&q=80"}
                      alt=""
                      style={commitBanner.imageStyle}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectElem("commitments", "bg_image", "image", "IMG");
                        setImagePopup({
                          pageKey: "Home",
                          sectionKey: "commitments",
                          fieldKey: "bg_image",
                          currentSrc: currentSections.commitments.bg_image,
                        });
                      }}
                      className="absolute inset-0 w-full h-full object-cover transition cursor-pointer"
                    />
                    <div className="absolute inset-0 pointer-events-none" style={commitBanner.overlayStyle} />
                    <div className={`relative z-10 max-w-6xl mx-auto items-center ${
                      device === "mobile" ? "grid grid-cols-1 gap-8" : "grid md:grid-cols-2 gap-12"
                    }`}>
                      <div className="space-y-4">
                        <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#fe9201]">
                          <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("commitments", "eyebrow", true)}
                            onBlur={(e) => updateSectionField("Home", "commitments", "eyebrow", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("commitments", "eyebrow", "text", "SPAN");
                            }}
                            className={`outline-none rounded px-1 ${
                              isSelectedElem("commitments", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.commitments.eyebrow}
                          </span>
                        </div>
                        <h2 className={`font-extrabold leading-tight text-white ${
                          device === "mobile" ? "text-2xl sm:text-3xl" : "text-4xl"
                        }`}>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("commitments", "title_1", true)}
                            onBlur={(e) => updateSectionField("Home", "commitments", "title_1", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("commitments", "title_1", "text", "H2");
                            }}
                            className={`outline-none rounded px-1 ${
                              isSelectedElem("commitments", "title_1") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.commitments.title_1}
                          </span>
                          <br />
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("commitments", "title_2", true)}
                            onBlur={(e) => updateSectionField("Home", "commitments", "title_2", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("commitments", "title_2", "text", "H2");
                            }}
                            className={`outline-none rounded px-1 ${
                              isSelectedElem("commitments", "title_2") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.commitments.title_2}
                          </span>
                        </h2>
                        <div className={`grid gap-3 pt-2 text-xs font-bold text-[#cfcfcf] ${
                          device === "mobile" ? "grid-cols-1" : "grid-cols-2"
                        }`}>
                          {["commit_1", "commit_2", "commit_3", "commit_4", "commit_5", "commit_6"].map((k) => (
                            <div
                              key={k}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("commitments", k, "text", "SPAN");
                              }}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <span className="text-[#fe9201]">✓</span>
                              <span
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("commitments", k, true)}
                                onBlur={(e) => updateSectionField("Home", "commitments", k, e.currentTarget.innerText)}
                                className={`outline-none rounded px-1 ${
                                  isSelectedElem("commitments", k) ? "ring-2 ring-[#fe9201]" : ""
                                }`}
                              >
                                {currentSections.commitments[k]}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="pt-2">
                          <button
                            type="button"
                            style={elemStyle("commitments", "button")}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("commitments", "button", "text", "BTN");
                            }}
                            className={`px-5 py-3 bg-[#fe9201] text-[#080300] font-extrabold text-xs uppercase tracking-wider rounded cursor-pointer ${
                              isSelectedElem("commitments", "button") ? "ring-2 ring-white" : ""
                            }`}
                          >
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              onBlur={(e) => updateSectionField("Home", "commitments", "button", e.currentTarget.innerText)}
                              className="outline-none"
                            >
                              {currentSections.commitments.button}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3 bg-[#140e09] border border-white/15 p-4 rounded">
                          <div>
                            <b
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("commitments", "badge_corridor", true)}
                              onBlur={(e) => updateSectionField("Home", "commitments", "badge_corridor", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("commitments", "badge_corridor", "text", "B");
                              }}
                              className={`block text-base font-extrabold text-white outline-none rounded px-1 ${
                                isSelectedElem("commitments", "badge_corridor") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.commitments.badge_corridor}
                            </b>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("commitments", "badge_corridor_sub", true)}
                              onBlur={(e) => updateSectionField("Home", "commitments", "badge_corridor_sub", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("commitments", "badge_corridor_sub", "text", "SPAN");
                              }}
                              className={`text-xs text-[#fe9201] outline-none rounded px-1 ${
                                isSelectedElem("commitments", "badge_corridor_sub") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.commitments.badge_corridor_sub}
                            </span>
                          </div>
                          <div>
                            <b
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("commitments", "badge_base", true)}
                              onBlur={(e) => updateSectionField("Home", "commitments", "badge_base", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("commitments", "badge_base", "text", "B");
                              }}
                              className={`block text-base font-extrabold text-white outline-none rounded px-1 ${
                                isSelectedElem("commitments", "badge_base") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.commitments.badge_base}
                            </b>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("commitments", "badge_base_sub", true)}
                              onBlur={(e) => updateSectionField("Home", "commitments", "badge_base_sub", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("commitments", "badge_base_sub", "text", "SPAN");
                              }}
                              className={`text-xs text-[#fe9201] outline-none rounded px-1 ${
                                isSelectedElem("commitments", "badge_base_sub") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.commitments.badge_base_sub}
                            </span>
                          </div>
                        </div>

                        <img
                          src={currentSections.commitments.truck_image || "https://images.unsplash.com/photo-1657725099160-53c81f45e4df?auto=format&fit=crop&w=1400&q=80"}
                          alt=""
                          style={elemStyle("commitments", "truck_image")}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("commitments", "truck_image", "image", "IMG");
                            setImagePopup({ sectionKey: "commitments", fieldKey: "truck_image", currentSrc: currentSections.commitments.truck_image });
                          }}
                          className={`w-full object-cover rounded shadow-lg border-2 hover:border-[#fe9201] cursor-pointer ${
                            isSelectedElem("commitments", "truck_image") ? "border-[#fe9201]" : "border-transparent"
                          } ${device === "mobile" ? "h-56" : "h-64"}`}
                        />
                      </div>
                    </div>
                  </div>
                  );
                })()}

                {/* 8. Featured Products Preview */}
                {currentSections.featured_products && (
                  <div
                    onClick={() => selectElem("featured_products", "_section", "section", "SEC")}
                    style={elemStyle("featured_products", "_section")}
                    className={`bg-white text-[#1a1a2e] cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("featured_products", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className="max-w-6xl mx-auto space-y-8">
                      <div className={`flex justify-between gap-4 flex-wrap ${device === "mobile" ? "flex-col" : "items-end"}`}>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                            <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("featured_products", "eyebrow", true)}
                              onBlur={(e) => updateSectionField("Home", "featured_products", "eyebrow", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("featured_products", "eyebrow", "text", "SPAN");
                              }}
                              className={`outline-none rounded px-1 ${
                                isSelectedElem("featured_products", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.featured_products.eyebrow}
                            </span>
                            <span className="text-[9px] font-bold uppercase bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                              🔗 Synced with Products ({productsList.length})
                            </span>
                          </div>
                          <h2
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("featured_products", "title")}
                            onBlur={(e) => updateSectionField("Home", "featured_products", "title", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("featured_products", "title", "text", "H2");
                            }}
                            className={`text-3xl md:text-4xl font-extrabold text-[#080300] outline-none rounded px-1 ${
                              isSelectedElem("featured_products", "title") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.featured_products.title}
                          </h2>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const created = addProduct();
                              selectElem("items", `${created.id}_name`, "text", "H3", "Products", created.id);
                            }}
                            className="px-3.5 py-2 bg-[#fe9201] hover:bg-[#e08200] text-[#080300] font-black text-[11px] uppercase tracking-wider rounded shadow cursor-pointer"
                          >
                            + Add Product
                          </button>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("featured_products", "view_all", true)}
                            onBlur={(e) => updateSectionField("Home", "featured_products", "view_all", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("featured_products", "view_all", "text", "LINK");
                            }}
                            className={`text-xs font-extrabold uppercase tracking-wider text-[#080300] border-b-2 border-[#fe9201] pb-1 outline-none ${
                              isSelectedElem("featured_products", "view_all") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.featured_products.view_all} →
                          </span>
                        </div>
                      </div>

                      <div className={`grid gap-5 ${device === "mobile" ? "grid-cols-1" : "md:grid-cols-4"}`}>
                        {productsList.slice(0, 4).map((prod, idx) => (
                          <div
                            key={prod.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("items", `${prod.id}_name`, "text", "H3", "Products", prod.id);
                            }}
                            className={`border rounded overflow-hidden bg-white cursor-pointer group relative transition ${
                              selectedElement.productId === prod.id
                                ? "border-[#fe9201] ring-2 ring-[#fe9201]/40"
                                : "border-[#e3e2e8] hover:border-[#fe9201]"
                            }`}
                          >
                            <div className="absolute top-2 right-2 z-10 flex items-center gap-1 opacity-90 group-hover:opacity-100">
                              {idx > 0 && (
                                <button
                                  type="button"
                                  title="Move Left"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveProduct(prod.id, -1);
                                  }}
                                  className="w-5 h-5 bg-black/75 hover:bg-[#fe9201] text-white hover:text-[#080300] rounded text-[9px] font-bold flex items-center justify-center cursor-pointer"
                                >
                                  ←
                                </button>
                              )}
                              {idx < productsList.length - 1 && (
                                <button
                                  type="button"
                                  title="Move Right"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    moveProduct(prod.id, 1);
                                  }}
                                  className="w-5 h-5 bg-black/75 hover:bg-[#fe9201] text-white hover:text-[#080300] rounded text-[9px] font-bold flex items-center justify-center cursor-pointer"
                                >
                                  →
                                </button>
                              )}
                              {productsList.length > 1 && (
                                <button
                                  type="button"
                                  title="Delete Product"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteProduct(prod.id);
                                  }}
                                  className="px-1.5 h-5 bg-rose-600/90 hover:bg-rose-600 text-white rounded text-[9px] font-extrabold flex items-center justify-center cursor-pointer"
                                >
                                  ✕
                                </button>
                              )}
                            </div>

                            <img
                              src={prod.image}
                              alt={prod.name}
                              style={elemStyle("items", `${prod.id}_image`, false, "Products")}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("items", `${prod.id}_image`, "image", "IMG", "Products", prod.id);
                                setImagePopup({
                                  pageKey: "Products",
                                  sectionKey: "items",
                                  fieldKey: `${prod.id}_image`,
                                  currentSrc: prod.image,
                                  productId: prod.id,
                                });
                              }}
                              className="w-full h-36 object-cover cursor-pointer"
                            />
                            <div className="p-4 space-y-1">
                              <div
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("items", `${prod.id}_cat`, false, "Products")}
                                onBlur={(e) => updateProduct(prod.id, { cat: e.currentTarget.innerText })}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("items", `${prod.id}_cat`, "text", "TXT", "Products", prod.id);
                                }}
                                className="text-[10px] font-bold uppercase text-[#fe9201] outline-none rounded px-0.5"
                              >
                                {prod.cat}
                              </div>
                              <div
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("items", `${prod.id}_name`, false, "Products")}
                                onBlur={(e) => updateProduct(prod.id, { name: e.currentTarget.innerText })}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("items", `${prod.id}_name`, "text", "H3", "Products", prod.id);
                                }}
                                className="font-extrabold text-[#080300] text-sm outline-none rounded px-0.5"
                              >
                                {prod.name}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="text-center">
                        <button
                          type="button"
                          style={elemStyle("featured_products", "btn_download")}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("featured_products", "btn_download", "text", "BTN");
                          }}
                          className={`px-6 py-3 border border-[#080300] text-[#080300] font-extrabold text-xs uppercase rounded cursor-pointer ${
                            isSelectedElem("featured_products", "btn_download") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => updateSectionField("Home", "featured_products", "btn_download", e.currentTarget.innerText)}
                            className="outline-none"
                          >
                            {currentSections.featured_products.btn_download}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 9. Leadership Team Section */}
                {currentSections.leadership && (
                  <div
                    onClick={() => selectElem("leadership", "_section", "section", "SEC")}
                    style={elemStyle("leadership", "_section")}
                    className={`bg-[#f5f4f8] text-[#1a1a2e] border-t border-[#e8e6e3] cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("leadership", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className="max-w-6xl mx-auto space-y-8">
                      <div className="space-y-2 max-w-2xl">
                        <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                          <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("leadership", "eyebrow", true)}
                            onBlur={(e) => updateSectionField("Home", "leadership", "eyebrow", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("leadership", "eyebrow", "text", "SPAN");
                            }}
                            className={`outline-none rounded px-1 ${
                              isSelectedElem("leadership", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.leadership.eyebrow}
                          </span>
                        </div>
                        <h2
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("leadership", "title")}
                          onBlur={(e) => updateSectionField("Home", "leadership", "title", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("leadership", "title", "text", "H2");
                          }}
                          className={`text-3xl md:text-4xl font-extrabold text-[#080300] outline-none rounded px-1 ${
                            isSelectedElem("leadership", "title") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.leadership.title}
                        </h2>
                        <p
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("leadership", "copy")}
                          onBlur={(e) => updateSectionField("Home", "leadership", "copy", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("leadership", "copy", "text", "P");
                          }}
                          className={`text-sm text-[#5e5c6e] outline-none rounded px-1 ${
                            isSelectedElem("leadership", "copy") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.leadership.copy}
                        </p>
                      </div>

                      <div className={`grid gap-6 ${device === "mobile" ? "grid-cols-1" : "md:grid-cols-3"}`}>
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="bg-white border border-[#e3e2e8] rounded overflow-hidden">
                            <img
                              src={currentSections.leadership[`leader_${i}_image`]}
                              alt=""
                              style={elemStyle("leadership", `leader_${i}_image`)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("leadership", `leader_${i}_image`, "image", "IMG");
                                setImagePopup({
                                  sectionKey: "leadership",
                                  fieldKey: `leader_${i}_image`,
                                  currentSrc: currentSections.leadership[`leader_${i}_image`],
                                });
                              }}
                              className={`w-full h-56 object-cover cursor-pointer border-2 ${
                                isSelectedElem("leadership", `leader_${i}_image`) ? "border-[#fe9201]" : "border-transparent hover:border-[#fe9201]"
                              }`}
                            />
                            <div className="p-5 space-y-1.5">
                              <span className="text-[10px] font-extrabold text-[#fe9201]">0{i}</span>
                              <h3
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("leadership", `leader_${i}_name`)}
                                onBlur={(e) => updateSectionField("Home", "leadership", `leader_${i}_name`, e.currentTarget.innerText)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("leadership", `leader_${i}_name`, "text", "H3");
                                }}
                                className={`text-base font-extrabold text-[#080300] outline-none rounded px-1 ${
                                  isSelectedElem("leadership", `leader_${i}_name`) ? "ring-2 ring-[#fe9201]" : ""
                                }`}
                              >
                                {currentSections.leadership[`leader_${i}_name`]}
                              </h3>
                              <div
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("leadership", `leader_${i}_role`)}
                                onBlur={(e) => updateSectionField("Home", "leadership", `leader_${i}_role`, e.currentTarget.innerText)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("leadership", `leader_${i}_role`, "text", "B");
                                }}
                                className={`text-xs font-bold text-[#fe9201] outline-none rounded px-1 ${
                                  isSelectedElem("leadership", `leader_${i}_role`) ? "ring-2 ring-[#fe9201]" : ""
                                }`}
                              >
                                {currentSections.leadership[`leader_${i}_role`]}
                              </div>
                              <p
                                contentEditable
                                suppressContentEditableWarning
                                style={elemStyle("leadership", `leader_${i}_bio`)}
                                onBlur={(e) => updateSectionField("Home", "leadership", `leader_${i}_bio`, e.currentTarget.innerText)}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("leadership", `leader_${i}_bio`, "text", "P");
                                }}
                                className={`text-xs text-[#626071] outline-none rounded px-1 ${
                                  isSelectedElem("leadership", `leader_${i}_bio`) ? "ring-2 ring-[#fe9201]" : ""
                                }`}
                              >
                                {currentSections.leadership[`leader_${i}_bio`]}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. Trade News Preview */}
                {currentSections.news_preview && (
                  <div
                    onClick={() => selectElem("news_preview", "_section", "section", "SEC")}
                    style={elemStyle("news_preview", "_section")}
                    className={`bg-white text-[#1a1a2e] border-t border-[#e8e6e3] cursor-pointer ${
                      device === "mobile" ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
                    } ${isSelectedElem("news_preview", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className="max-w-6xl mx-auto space-y-8">
                      <div className={`flex justify-between gap-4 ${device === "mobile" ? "flex-col" : "items-end"}`}>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                            <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              style={elemStyle("news_preview", "eyebrow", true)}
                              onBlur={(e) => updateSectionField("Home", "news_preview", "eyebrow", e.currentTarget.innerText)}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectElem("news_preview", "eyebrow", "text", "SPAN");
                              }}
                              className={`outline-none rounded px-1 ${
                                isSelectedElem("news_preview", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                              }`}
                            >
                              {currentSections.news_preview.eyebrow}
                            </span>
                          </div>
                          <h2
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("news_preview", "title")}
                            onBlur={(e) => updateSectionField("Home", "news_preview", "title", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("news_preview", "title", "text", "H2");
                            }}
                            className={`text-3xl md:text-4xl font-extrabold text-[#080300] outline-none rounded px-1 ${
                              isSelectedElem("news_preview", "title") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.news_preview.title}
                          </h2>
                        </div>
                        <span
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("news_preview", "view_all", true)}
                          onBlur={(e) => updateSectionField("Home", "news_preview", "view_all", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("news_preview", "view_all", "text", "LINK");
                          }}
                          className={`text-xs font-extrabold uppercase tracking-wider text-[#080300] border-b-2 border-[#fe9201] pb-1 outline-none ${
                            isSelectedElem("news_preview", "view_all") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.news_preview.view_all} →
                        </span>
                      </div>

                      <div className={`grid gap-6 ${device === "mobile" ? "grid-cols-1" : "md:grid-cols-3"}`}>
                        {[1, 2, 3].map((n) => {
                          const newsFeed = content.News?.feed || defaultSections.News.feed;
                          return (
                            <div
                              key={n}
                              className="border border-[#e3e2e8] hover:border-[#fe9201] rounded overflow-hidden bg-[#faf9f8] transition"
                            >
                              <img
                                src={newsFeed[`art_${n}_image`]}
                                alt={newsFeed[`art_${n}_title`]}
                                style={elemStyle("feed", `art_${n}_image`, false, "News")}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  selectElem("feed", `art_${n}_image`, "image", "IMG", "News");
                                  setImagePopup({
                                    pageKey: "News",
                                    sectionKey: "feed",
                                    fieldKey: `art_${n}_image`,
                                    currentSrc: newsFeed[`art_${n}_image`],
                                  });
                                }}
                                className={`w-full h-36 object-cover cursor-pointer border-2 ${
                                  isSelectedElem("feed", `art_${n}_image`, "News")
                                    ? "border-[#fe9201]"
                                    : "border-transparent hover:border-[#fe9201]"
                                }`}
                              />
                              <div className="p-4 space-y-1.5">
                                <div className="text-[10px] font-bold uppercase text-[#fe9201] flex items-center gap-1">
                                  <span
                                    contentEditable
                                    suppressContentEditableWarning
                                    style={elemStyle("feed", `art_${n}_cat`, true, "News")}
                                    onBlur={(e) => updateSectionField("News", "feed", `art_${n}_cat`, e.currentTarget.innerText)}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectElem("feed", `art_${n}_cat`, "text", "TXT", "News");
                                    }}
                                    className="outline-none rounded px-0.5"
                                  >
                                    {newsFeed[`art_${n}_cat`]}
                                  </span>
                                  <span>·</span>
                                  <span
                                    contentEditable
                                    suppressContentEditableWarning
                                    style={elemStyle("feed", `art_${n}_date`, true, "News")}
                                    onBlur={(e) => updateSectionField("News", "feed", `art_${n}_date`, e.currentTarget.innerText)}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectElem("feed", `art_${n}_date`, "text", "TXT", "News");
                                    }}
                                    className="outline-none rounded px-0.5"
                                  >
                                    {newsFeed[`art_${n}_date`]}
                                  </span>
                                </div>
                                <div
                                  contentEditable
                                  suppressContentEditableWarning
                                  style={elemStyle("feed", `art_${n}_title`, false, "News")}
                                  onBlur={(e) => updateSectionField("News", "feed", `art_${n}_title`, e.currentTarget.innerText)}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectElem("feed", `art_${n}_title`, "text", "H3", "News");
                                  }}
                                  className={`text-sm font-extrabold text-[#080300] leading-snug outline-none rounded px-0.5 ${
                                    isSelectedElem("feed", `art_${n}_title`, "News") ? "ring-2 ring-[#fe9201]" : ""
                                  }`}
                                >
                                  {newsFeed[`art_${n}_title`]}
                                </div>
                                <div className="text-[9px] text-sky-700 font-bold uppercase">
                                  🔗 Synced with News page
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* 11. CTA Banner */}
                {currentSections.cta && (
                  <div
                    onClick={() => selectElem("cta", "_section", "section", "SEC")}
                    style={elemStyle("cta", "_section")}
                    className={`bg-white text-[#080300] border-t-2 border-[#fe9201] cursor-pointer ${
                      device === "mobile" ? "py-10 px-6" : "py-12 px-12"
                    } ${isSelectedElem("cta", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
                  >
                    <div className={`max-w-6xl mx-auto flex gap-6 ${
                      device === "mobile" ? "flex-col items-start" : "items-center justify-between"
                    }`}>
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                          <span className="w-9 h-0.5 bg-[#fe9201] inline-block"></span>
                          <span
                            contentEditable
                            suppressContentEditableWarning
                            style={elemStyle("cta", "eyebrow", true)}
                            onBlur={(e) => updateSectionField("Home", "cta", "eyebrow", e.currentTarget.innerText)}
                            onClick={(e) => {
                              e.stopPropagation();
                              selectElem("cta", "eyebrow", "text", "SPAN");
                            }}
                            className={`outline-none rounded px-1 ${
                              isSelectedElem("cta", "eyebrow") ? "ring-2 ring-[#fe9201]" : ""
                            }`}
                          >
                            {currentSections.cta.eyebrow}
                          </span>
                        </div>
                        <h2
                          contentEditable
                          suppressContentEditableWarning
                          style={elemStyle("cta", "title")}
                          onBlur={(e) => updateSectionField("Home", "cta", "title", e.currentTarget.innerText)}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("cta", "title", "text", "H2");
                          }}
                          className={`text-3xl font-medium tracking-tight text-[#080300] outline-none rounded px-1 ${
                            isSelectedElem("cta", "title") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.cta.title}
                        </h2>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          style={elemStyle("cta", "btn_enquire")}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("cta", "btn_enquire", "text", "BTN");
                          }}
                          className={`px-6 py-3.5 bg-[#fe9201] text-[#080300] font-extrabold text-xs uppercase tracking-wider rounded cursor-pointer ${
                            isSelectedElem("cta", "btn_enquire") ? "ring-2 ring-[#080300]" : ""
                          }`}
                        >
                          {currentSections.cta.btn_enquire}
                        </button>
                        <button
                          type="button"
                          style={elemStyle("cta", "btn_whatsapp")}
                          onClick={(e) => {
                            e.stopPropagation();
                            selectElem("cta", "btn_whatsapp", "text", "BTN");
                          }}
                          className={`px-6 py-3.5 bg-transparent text-[#080300] border border-[#080300] font-extrabold text-xs uppercase tracking-wider rounded cursor-pointer ${
                            isSelectedElem("cta", "btn_whatsapp") ? "ring-2 ring-[#fe9201]" : ""
                          }`}
                        >
                          {currentSections.cta.btn_whatsapp}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* === PAGE: OTHER PAGES (About, Services, Products, Gallery, News, Careers, Contact) === */}
            {activePage !== "Home" && (
              <StudioInnerPages
                activePage={activePage}
                device={device}
                content={content}
                currentSections={currentSections}
                isSelectedElem={isSelectedElem}
                selectElem={selectElem}
                updateSectionField={updateSectionField}
                setImagePopup={setImagePopup}
                onAddProduct={() => addProduct()}
                onUpdateProduct={updateProduct}
                onDeleteProduct={deleteProduct}
                onMoveProduct={moveProduct}
              />
            )}
          </div>

          {/* Webflow Image Settings Floating Dialog (Matches User's Reference Screenshot) */}
          {imagePopup && (
            <div className="absolute top-16 right-8 bg-[#252525] text-white border border-[#444] rounded-xl shadow-2xl p-4 w-[340px] z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between border-b border-[#3c3c3c] pb-2 mb-3">
                <span className="font-extrabold text-xs flex items-center gap-1.5 text-white">
                  <span className="text-[#fe9201]">🖼</span> Image settings
                </span>
                <button onClick={() => setImagePopup(null)} className="text-[#888] hover:text-white text-sm">
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex items-center gap-3 bg-[#181818] p-2.5 rounded-lg border border-[#3c3c3c] mb-2">
                    <img src={imagePopup.currentSrc} alt="" className="w-14 h-14 object-cover rounded-md" />
                    <div className="flex-1 truncate text-[11px] text-[#aaa]">
                      <b className="text-white block truncate">{imagePopup.currentSrc.split("/").pop()}</b>
                      <span>1361 × 1156px • 2.18 MB</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setLeftTab("assets")}
                    className="w-full bg-[#383838] hover:bg-[#484848] text-white font-bold py-2 rounded-lg text-xs transition border border-[#555]"
                  >
                    Replace Image...
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] uppercase font-bold">Image URL / Path</label>
                  <input
                    type="text"
                    value={imagePopup.currentSrc}
                    onChange={(e) => {
                      if (imagePopup.productId) {
                        updateProduct(imagePopup.productId, { image: e.target.value });
                      } else {
                        updateSectionField(
                          imagePopup.pageKey || activePage,
                          imagePopup.sectionKey,
                          imagePopup.fieldKey,
                          e.target.value,
                        );
                      }
                      setImagePopup({ ...imagePopup, currentSrc: e.target.value });
                    }}
                    className="w-full bg-[#181818] border border-[#3c3c3c] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#fe9201]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-[#888] uppercase font-bold">Alt Text (Accessibility & SEO)</label>
                  <input
                    type="text"
                    placeholder="Describe image for Google image search..."
                    className="w-full bg-[#181818] border border-[#3c3c3c] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#fe9201]"
                  />
                </div>
              </div>
            </div>
          )}
        </main>

        {/* RIGHT INSPECTOR (STYLE | SETTINGS | FULL COMPREHENSIVE SEO) */}
        <aside className="w-[330px] bg-[#1a1a1a] border-l border-[#2b2b2b] flex flex-col shrink-0">
          <div className="flex border-b border-[#2b2b2b] bg-[#222]">
            <button
              onClick={() => setRightTab("style")}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider ${
                rightTab === "style"
                  ? "text-white border-b-2 border-[#fe9201] bg-[#1a1a1a]"
                  : "text-[#777] hover:text-white"
              }`}
            >
              Style
            </button>
            <button
              onClick={() => setRightTab("settings")}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider ${
                rightTab === "settings"
                  ? "text-white border-b-2 border-[#fe9201] bg-[#1a1a1a]"
                  : "text-[#777] hover:text-white"
              }`}
            >
              Settings
            </button>
            <button
              onClick={() => setRightTab("seo")}
              className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider ${
                rightTab === "seo"
                  ? "text-white border-b-2 border-[#fe9201] bg-[#1a1a1a]"
                  : "text-[#777] hover:text-white"
              }`}
            >
              Page SEO
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
            {/* 1. TAB: STYLE */}
            {rightTab === "style" && (
              <StyleInspectorPanel
                activePage={activePage}
                targetPage={targetPage}
                selectedElement={selectedElement}
                isSharedSection={Boolean(sharedDesc)}
                sharedDescription={sharedDesc}
                selectedProduct={selectedProduct}
                productsList={productsList}
                currentValue={
                  selectedElement.fieldKey === "_section"
                    ? ""
                    : content?.[targetPage]?.[selectedElement.sectionKey]?.[selectedElement.fieldKey] || ""
                }
                currentStyle={getElementStyleConfig(
                  content,
                  targetPage,
                  selectedElement.sectionKey,
                  selectedElement.fieldKey,
                )}
                onChangeValue={(val) =>
                  updateSectionField(
                    targetPage,
                    selectedElement.sectionKey,
                    selectedElement.fieldKey,
                    val,
                  )
                }
                onUpdateStyle={(patch) =>
                  updateElementStyle(
                    targetPage,
                    selectedElement.sectionKey,
                    selectedElement.fieldKey,
                    patch,
                  )
                }
                onOpenImageModal={() => {
                  const src = selectedProduct
                    ? selectedProduct.image
                    : content?.[targetPage]?.[selectedElement.sectionKey]?.[selectedElement.fieldKey] || "";
                  setImagePopup({
                    pageKey: targetPage,
                    sectionKey: selectedElement.sectionKey,
                    fieldKey: selectedElement.fieldKey,
                    currentSrc: src,
                    productId: selectedProduct?.id,
                  });
                }}
                onAddProduct={() => {
                  const created = addProduct();
                  selectElem("items", `${created.id}_name`, "text", "H3", "Products", created.id);
                }}
                onUpdateProduct={updateProduct}
                onDeleteProduct={(id) => {
                  deleteProduct(id);
                  if (selectedElement.productId === id) {
                    selectElem("items", "_section", "section", "SEC", "Products");
                  }
                }}
                onMoveProduct={moveProduct}
                onSelectProduct={(prod) =>
                  selectElem("items", `${prod.id}_name`, "text", "H3", "Products", prod.id)
                }
              />
            )}

            {/* 2. TAB: SETTINGS */}
            {rightTab === "settings" && (
              <div className="space-y-4">
                <div className="text-[10px] text-[#888] font-bold uppercase tracking-wider">
                  Element Attributes & Behavior
                </div>
                {selectedElement.type === "image" ? (
                  <button
                    onClick={() =>
                      setImagePopup({
                        pageKey: targetPage,
                        sectionKey: selectedElement.sectionKey,
                        fieldKey: selectedElement.fieldKey,
                        currentSrc: selectedProduct
                          ? selectedProduct.image
                          : content?.[targetPage]?.[selectedElement.sectionKey]?.[selectedElement.fieldKey] || "",
                        productId: selectedProduct?.id,
                      })
                    }
                    className="w-full bg-[#fe9201] text-[#080300] font-black uppercase text-xs py-2 rounded-lg"
                  >
                    Open Image Settings Modal
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-[#888] uppercase font-bold">HTML Tag Type</label>
                      <select className="w-full bg-[#141414] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white">
                        <option>Heading 1 (H1)</option>
                        <option>Heading 2 (H2)</option>
                        <option>Heading 3 (H3)</option>
                        <option>Paragraph (P)</option>
                        <option>Text Span</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-[#888] uppercase font-bold">Visibility & Display</label>
                      <select className="w-full bg-[#141414] border border-[#333] rounded px-2.5 py-1.5 text-xs text-white">
                        <option>Visible on All Devices</option>
                        <option>Hide on Mobile</option>
                        <option>Hide on Desktop</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. TAB: COMPREHENSIVE FULL-SPECTRUM PAGE SEO */}
            {rightTab === "seo" && (
              <div className="space-y-4">
                <div className="bg-[#fe9201]/10 border border-[#fe9201]/30 p-2.5 rounded-lg flex items-center justify-between">
                  <span className="text-[11px] font-black text-[#fe9201] uppercase">
                    Page SEO Suite: {activePage}
                  </span>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full">
                    Health: 98%
                  </span>
                </div>

                {/* Primary Focus Keyword */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <label className="text-white font-bold uppercase">Primary Focus Keyword</label>
                    <span className="text-[#fe9201] font-bold">Target #1</span>
                  </div>
                  <input
                    type="text"
                    value={currentSeo.keywords || ""}
                    onChange={(e) => updateSeo(activePage, { keywords: e.target.value })}
                    className="w-full bg-[#141414] border border-[#333] rounded-lg p-2 text-xs text-white outline-none focus:border-[#fe9201]"
                    placeholder="e.g. FMCG distribution Tanzania"
                  />
                </div>

                {/* Meta Title with Character Counter */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <label className="text-white font-bold uppercase">SEO Meta Title Tag</label>
                    <span
                      className={`font-mono font-bold ${
                        currentSeo.title.length > 60 ? "text-amber-400" : "text-emerald-400"
                      }`}
                    >
                      {currentSeo.title.length}/60 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    value={currentSeo.title}
                    onChange={(e) => updateSeo(activePage, { title: e.target.value })}
                    className="w-full bg-[#141414] border border-[#333] rounded-lg p-2 text-xs text-white outline-none focus:border-[#fe9201]"
                  />
                  <div className="w-full bg-[#252525] h-1 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        currentSeo.title.length <= 60 ? "bg-emerald-400" : "bg-amber-400"
                      }`}
                      style={{ width: `${Math.min(100, (currentSeo.title.length / 60) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Meta Description with Character Counter */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <label className="text-white font-bold uppercase">Meta Description Tag</label>
                    <span
                      className={`font-mono font-bold ${
                        currentSeo.description.length > 160 ? "text-amber-400" : "text-emerald-400"
                      }`}
                    >
                      {currentSeo.description.length}/160 chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={currentSeo.description}
                    onChange={(e) => updateSeo(activePage, { description: e.target.value })}
                    className="w-full bg-[#141414] border border-[#333] rounded-lg p-2 text-xs text-white outline-none focus:border-[#fe9201]"
                  />
                  <div className="w-full bg-[#252525] h-1 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        currentSeo.description.length <= 160 ? "bg-emerald-400" : "bg-amber-400"
                      }`}
                      style={{ width: `${Math.min(100, (currentSeo.description.length / 160) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Canonical URL Path */}
                <div className="space-y-1">
                  <label className="text-[10px] text-white font-bold uppercase">Canonical URL Path</label>
                  <input
                    type="text"
                    value={currentSeo.canonical_path}
                    onChange={(e) => updateSeo(activePage, { canonical_path: e.target.value })}
                    className="w-full bg-[#141414] border border-[#333] rounded-lg p-2 text-xs text-white outline-none focus:border-[#fe9201]"
                    placeholder="/services"
                  />
                </div>

                {/* OpenGraph Image for WhatsApp / LinkedIn / Facebook */}
                <div className="space-y-1">
                  <label className="text-[10px] text-white font-bold uppercase">
                    Social Preview Image (OG Image)
                  </label>
                  <input
                    type="text"
                    value={currentSeo.og_image || ""}
                    onChange={(e) => updateSeo(activePage, { og_image: e.target.value })}
                    className="w-full bg-[#141414] border border-[#333] rounded-lg p-2 text-xs text-white outline-none focus:border-[#fe9201]"
                  />
                  {currentSeo.og_image && (
                    <img
                      src={currentSeo.og_image}
                      alt=""
                      className="w-full h-24 object-cover rounded-lg border border-[#333] mt-1.5"
                    />
                  )}
                </div>

                {/* Live Google Search Preview Snippet */}
                <div className="border border-[#2d2d2d] bg-[#121212] p-3 rounded-lg space-y-1">
                  <div className="text-[10px] text-[#777] font-bold uppercase">Google SERP Snippet Preview</div>
                  <div className="text-[11px] text-[#1a0dab] dark:text-[#8ab4f8] font-medium truncate cursor-pointer hover:underline">
                    {currentSeo.title}
                  </div>
                  <div className="text-[9px] text-[#006621] dark:text-[#34a853] truncate">
                    https://augustaurea.co.tz{currentSeo.canonical_path}
                  </div>
                  <div className="text-[10px] text-[#4d5156] dark:text-[#bdc1c6] line-clamp-2">
                    {currentSeo.description}
                  </div>
                </div>

                {/* Save SEO Button */}
                <button
                  onClick={async () => {
                    const ok = await saveSeo(activePage);
                    setSaveStatus(ok ? "SEO Metadata Saved to MySQL!" : "Failed to save SEO.");
                    setTimeout(() => setSaveStatus(""), 3000);
                  }}
                  className="w-full bg-[#fe9201] text-[#080300] font-black uppercase text-xs py-2.5 rounded-lg transition shadow-md hover:bg-white"
                >
                  Save Full Page SEO
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
