import React from "react";
import {
  getBannerLayerStyles,
  getElementStyle,
  getElementStyleConfig,
  getInheritedSectionStyleConfig,
  toReactCssStyle,
} from "./styleUtils";
import { getProductsList, type ProductItem } from "./productUtils";

interface StudioInnerPagesProps {
  activePage: string;
  device: "desktop" | "tablet" | "mobile";
  content: Record<string, Record<string, any>>;
  currentSections: Record<string, any>;
  isSelectedElem: (sectionKey: string, fieldKey: string, pageKey?: string) => boolean;
  selectElem: (
    sectionKey: string,
    fieldKey: string,
    type: "text" | "image" | "section",
    tag: string,
    pageKey?: string,
    productId?: string,
  ) => void;
  updateSectionField: (pageKey: string, sectionKey: string, fieldKey: string, value: any) => void;
  setImagePopup: (
    popup: { pageKey?: string; sectionKey: string; fieldKey: string; currentSrc: string; productId?: string } | null,
  ) => void;
  onAddProduct: () => ProductItem;
  onUpdateProduct: (id: string, patch: Partial<ProductItem>) => void;
  onDeleteProduct: (id: string) => void;
  onMoveProduct: (id: string, dir: -1 | 1) => void;
}

export function StudioInnerPages({
  activePage,
  device,
  content,
  currentSections,
  isSelectedElem,
  selectElem,
  updateSectionField,
  setImagePopup,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onMoveProduct,
}: StudioInnerPagesProps) {
  const isMobile = device === "mobile";
  const padClass = isMobile ? "py-10 px-6" : device === "tablet" ? "py-14 px-8" : "py-16 px-12";

  const elemStyle = (
    sec: string,
    field: string,
    inlineTextAlignSupport = false,
    pageOverride?: string,
  ) => {
    const pKey = pageOverride || activePage;
    if (field === "_section" || field.includes("image") || field.includes("img_")) {
      return getElementStyle(content, pKey, sec, field, { inlineTextAlignSupport });
    }
    return toReactCssStyle(
      {
        ...getInheritedSectionStyleConfig(content, pKey, sec),
        ...getElementStyleConfig(content, pKey, sec, field),
      },
      { inlineTextAlignSupport },
    );
  };

  const EditableSpan = ({
    sec,
    field,
    tag = "TXT",
    className = "",
    inlineAlign = false,
    pageOverride,
  }: {
    sec: string;
    field: string;
    tag?: string;
    className?: string;
    inlineAlign?: boolean;
    pageOverride?: string;
  }) => {
    const pKey = pageOverride || activePage;
    const secData = content?.[pKey]?.[sec] || {};
    return (
      <span
        contentEditable
        suppressContentEditableWarning
        style={elemStyle(sec, field, inlineAlign, pKey)}
        onBlur={(e) => updateSectionField(pKey, sec, field, e.currentTarget.innerText)}
        onClick={(e) => {
          e.stopPropagation();
          selectElem(sec, field, "text", tag, pKey);
        }}
        className={`outline-none hover:ring-1 hover:ring-[#fe9201] rounded px-1 ${
          isSelectedElem(sec, field, pKey) ? "ring-2 ring-[#fe9201]" : ""
        } ${className}`}
      >
        {secData[field]}
      </span>
    );
  };

  const productsList = getProductsList(content);
  const sharedCta = content?.Home?.cta;
  const sharedLeadership = content?.Home?.leadership;
  const showSharedCta = ["About", "Services", "Products", "Gallery", "News"].includes(activePage) && sharedCta;

  return (
    <div className="space-y-0">
      {/* 1. SHARED INNER HERO */}
      {currentSections.hero && (() => {
        const heroBanner = getBannerLayerStyles(content, activePage, "hero", "image", "#080300e3");
        return (
        <div
          onClick={() => selectElem("hero", "_section", "section", "SEC")}
          style={heroBanner.sectionStyle}
          className={`relative bg-[#080300] text-white border-b border-white/10 overflow-hidden transition-all cursor-pointer ${
            isMobile ? "py-12 px-6" : device === "tablet" ? "py-16 px-8" : "py-20 px-12"
          } ${isSelectedElem("hero", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
        >
          <img
            src={
              currentSections.hero.image ||
              currentSections.hero.bg_image ||
              "https://images.unsplash.com/photo-1586528116022-aeda1613c63d?auto=format&fit=crop&w=1400&q=80"
            }
            alt=""
            style={heroBanner.imageStyle}
            onClick={(e) => {
              e.stopPropagation();
              const imgField = "image";
              selectElem("hero", imgField, "image", "IMG");
              setImagePopup({
                pageKey: activePage,
                sectionKey: "hero",
                fieldKey: imgField,
                currentSrc: currentSections.hero.image || currentSections.hero.bg_image,
              });
            }}
            className="absolute inset-0 w-full h-full object-cover transition cursor-pointer"
          />
          <div className="absolute inset-0 pointer-events-none" style={heroBanner.overlayStyle} />
          <div className={`relative z-10 space-y-3 ${isMobile ? "max-w-full" : "max-w-3xl"}`}>
            <div className="flex items-center gap-3.5 text-xs font-extrabold uppercase tracking-[1.38px] text-white">
              <span className="w-9 h-0.5 bg-[#fe9201] inline-block shrink-0" />
              <EditableSpan sec="hero" field="eyebrow" tag="SPAN" inlineAlign />
            </div>
            <h1
              contentEditable
              suppressContentEditableWarning
              style={elemStyle("hero", "title")}
              onBlur={(e) => updateSectionField(activePage, "hero", "title", e.currentTarget.innerText)}
              onClick={(e) => {
                e.stopPropagation();
                selectElem("hero", "title", "text", "H1");
              }}
              className={`font-normal tracking-[-0.045em] leading-[1.08] outline-none text-white rounded px-1 ${
                isMobile ? "text-[42px]" : device === "tablet" ? "text-[52px]" : "text-[64px]"
              } ${isSelectedElem("hero", "title") ? "ring-2 ring-[#fe9201]" : ""}`}
            >
              {currentSections.hero.title}
            </h1>
            <p
              contentEditable
              suppressContentEditableWarning
              style={elemStyle("hero", "copy")}
              onBlur={(e) => updateSectionField(activePage, "hero", "copy", e.currentTarget.innerText)}
              onClick={(e) => {
                e.stopPropagation();
                selectElem("hero", "copy", "text", "P");
              }}
              className={`text-[#bbb] leading-relaxed outline-none rounded px-1 ${
                isMobile ? "text-sm" : "text-base"
              } ${isSelectedElem("hero", "copy") ? "ring-2 ring-[#fe9201]" : ""}`}
            >
              {currentSections.hero.copy}
            </p>
          </div>
        </div>
        );
      })()}

      {/* 2. ABOUT PAGE VISUAL SECTIONS */}
      {activePage === "About" && (
        <>
          {currentSections.story && (
            <div
              onClick={() => selectElem("story", "_section", "section", "SEC")}
              style={elemStyle("story", "_section")}
              className={`bg-white text-[#1a1a2e] ${padClass} cursor-pointer ${
                isSelectedElem("story", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
              }`}
            >
              <div className={`max-w-6xl mx-auto grid gap-10 ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                    <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                    <EditableSpan sec="story" field="eyebrow" tag="SPAN" inlineAlign />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-extrabold text-[#080300] tracking-tight">
                    <EditableSpan sec="story" field="title" tag="H2" />
                  </h2>
                </div>
                <div className="space-y-4">
                  <p className="text-lg font-semibold text-[#080300] leading-relaxed">
                    <EditableSpan sec="story" field="lead" tag="P" />
                  </p>
                  <p className="text-sm text-[#5e5c6e] leading-relaxed">
                    <EditableSpan sec="story" field="body" tag="P" />
                  </p>
                </div>
              </div>
            </div>
          )}

          {currentSections.mission && (
            <div
              onClick={() => selectElem("mission", "_section", "section", "SEC")}
              style={elemStyle("mission", "_section")}
              className={`bg-[#f3f3f3] text-[#1a1a2e] ${padClass} cursor-pointer ${
                isSelectedElem("mission", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
              }`}
            >
              <div className={`max-w-6xl mx-auto grid gap-px bg-[#ccc] border border-[#ccc] ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
                {[1, 2].map((n) => (
                  <div key={n} className="bg-[#f3f3f3] p-8 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                        <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                        <EditableSpan sec="mission" field={`item_${n}_eyebrow`} tag="SPAN" />
                      </div>
                      <span className="text-5xl font-extrabold text-transparent" style={{ WebkitTextStroke: "1px #08030033" }}>
                        <EditableSpan sec="mission" field={`item_${n}_num`} tag="SPAN" />
                      </span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[#080300]">
                      <EditableSpan sec="mission" field={`item_${n}_title`} tag="H2" />
                    </h3>
                    <p className="text-sm text-[#646274]">
                      <EditableSpan sec="mission" field={`item_${n}_desc`} tag="P" />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentSections.values && (
            <div
              onClick={() => selectElem("values", "_section", "section", "SEC")}
              style={elemStyle("values", "_section")}
              className={`bg-white text-[#1a1a2e] ${padClass} cursor-pointer ${
                isSelectedElem("values", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
              }`}
            >
              <div className="max-w-6xl mx-auto space-y-8">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                    <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                    <EditableSpan sec="values" field="eyebrow" tag="SPAN" />
                  </div>
                  <h2 className="text-3xl font-extrabold text-[#080300]">
                    <EditableSpan sec="values" field="title" tag="H2" />
                  </h2>
                </div>
                <div className={`grid ${isMobile ? "grid-cols-1" : "md:grid-cols-3"}`}>
                  {[1, 2, 3].map((v) => (
                    <div key={v} className="p-6 border-l border-[#ddd] space-y-3">
                      <span className="text-[10px] font-extrabold text-[#fe9201]">0{v}</span>
                      <h3 className="text-2xl font-extrabold text-[#080300]">
                        <EditableSpan sec="values" field={`val_${v}_title`} tag="H3" />
                      </h3>
                      <p className="text-sm text-[#666]">
                        <EditableSpan sec="values" field={`val_${v}_desc`} tag="P" />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentSections.about_map && (
            <div
              onClick={() => selectElem("about_map", "_section", "section", "SEC")}
              style={elemStyle("about_map", "_section")}
              className={`bg-[#080300] text-white ${padClass} cursor-pointer ${
                isSelectedElem("about_map", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
              }`}
            >
              <div className="max-w-6xl mx-auto space-y-4">
                <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#fe9201]">
                  <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                  <EditableSpan sec="about_map" field="eyebrow" tag="SPAN" />
                </div>
                <h2 className="text-3xl md:text-4xl font-extrabold text-white">
                  <EditableSpan sec="about_map" field="title" tag="H2" />
                </h2>
                <p className="text-sm text-white/75 max-w-xl">
                  <EditableSpan sec="about_map" field="copy" tag="P" />
                </p>
                <button
                  type="button"
                  style={elemStyle("about_map", "button")}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectElem("about_map", "button", "text", "BTN");
                  }}
                  className="px-6 py-3 bg-[#fe9201] text-[#080300] font-extrabold text-xs uppercase rounded"
                >
                  <EditableSpan sec="about_map" field="button" tag="BTN" />
                </button>
              </div>
            </div>
          )}

          {/* SHARED LEADERSHIP SECTION (Synced with Home > leadership) */}
          {sharedLeadership && (
            <div
              onClick={() => selectElem("leadership", "_section", "section", "SEC", "Home")}
              style={elemStyle("leadership", "_section", false, "Home")}
              className={`bg-[#f5f4f8] text-[#1a1a2e] border-t border-[#e8e6e3] ${padClass} cursor-pointer ${
                isSelectedElem("leadership", "_section", "Home") ? "ring-2 ring-inset ring-[#fe9201]" : ""
              }`}
            >
              <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                      <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                      <EditableSpan sec="leadership" field="eyebrow" tag="SPAN" pageOverride="Home" />
                    </div>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-[#080300]">
                      <EditableSpan sec="leadership" field="title" tag="H2" pageOverride="Home" />
                    </h2>
                    <p className="text-sm text-[#5e5c6e]">
                      <EditableSpan sec="leadership" field="copy" tag="P" pageOverride="Home" />
                    </p>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider bg-sky-100 text-sky-800 border border-sky-300 px-2.5 py-1 rounded-full">
                    🔗 Shared with Home
                  </span>
                </div>

                <div className={`grid gap-6 ${isMobile ? "grid-cols-1" : "md:grid-cols-3"}`}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white border border-[#e3e2e8] rounded overflow-hidden">
                      <img
                        src={sharedLeadership[`leader_${i}_image`]}
                        alt=""
                        style={elemStyle("leadership", `leader_${i}_image`, false, "Home")}
                        onClick={(e) => {
                          e.stopPropagation();
                          selectElem("leadership", `leader_${i}_image`, "image", "IMG", "Home");
                          setImagePopup({
                            pageKey: "Home",
                            sectionKey: "leadership",
                            fieldKey: `leader_${i}_image`,
                            currentSrc: sharedLeadership[`leader_${i}_image`],
                          });
                        }}
                        className={`w-full h-56 object-cover cursor-pointer border-2 ${
                          isSelectedElem("leadership", `leader_${i}_image`, "Home")
                            ? "border-[#fe9201]"
                            : "border-transparent hover:border-[#fe9201]"
                        }`}
                      />
                      <div className="p-5 space-y-1.5">
                        <span className="text-[10px] font-extrabold text-[#fe9201]">0{i}</span>
                        <h3 className="text-base font-extrabold text-[#080300]">
                          <EditableSpan sec="leadership" field={`leader_${i}_name`} tag="H3" pageOverride="Home" />
                        </h3>
                        <div className="text-xs font-bold text-[#fe9201]">
                          <EditableSpan sec="leadership" field={`leader_${i}_role`} tag="B" pageOverride="Home" />
                        </div>
                        <p className="text-xs text-[#626071]">
                          <EditableSpan sec="leadership" field={`leader_${i}_bio`} tag="P" pageOverride="Home" />
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* 3. SERVICES PAGE VISUAL SECTIONS */}
      {activePage === "Services" && (
        <>
          {["fmcg", "trading", "mining"].map((secKey, idx) =>
            currentSections[secKey] ? (
              <div
                key={secKey}
                onClick={() => selectElem(secKey, "_section", "section", "SEC")}
                style={elemStyle(secKey, "_section")}
                className={`${idx % 2 === 1 ? "bg-[#f5f4f8]" : "bg-white"} text-[#1a1a2e] ${padClass} border-b border-[#e8e6e3] cursor-pointer ${
                  isSelectedElem(secKey, "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
                }`}
              >
                <div className={`max-w-6xl mx-auto grid gap-8 items-center ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
                  <div className={idx % 2 === 1 && !isMobile ? "order-2" : ""}>
                    <img
                      src={currentSections[secKey].image}
                      alt=""
                      style={elemStyle(secKey, "image")}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectElem(secKey, "image", "image", "IMG");
                        setImagePopup({
                          pageKey: activePage,
                          sectionKey: secKey,
                          fieldKey: "image",
                          currentSrc: currentSections[secKey].image,
                        });
                      }}
                      className={`w-full h-64 object-cover rounded border-2 cursor-pointer ${
                        isSelectedElem(secKey, "image") ? "border-[#fe9201]" : "border-transparent hover:border-[#fe9201]"
                      }`}
                    />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                        <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                        <EditableSpan sec={secKey} field="eyebrow" tag="SPAN" />
                      </div>
                      <span className="text-[9px] font-bold uppercase bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                        🔗 Synced with Home
                      </span>
                    </div>
                    <h2 className="text-3xl font-extrabold text-[#080300]">
                      <EditableSpan sec={secKey} field="title" tag="H2" />
                    </h2>
                    <p className="text-sm text-[#5e5c6e] leading-relaxed">
                      <EditableSpan sec={secKey} field="copy" tag="P" />
                    </p>
                    <ul className="space-y-2 pt-1">
                      {[1, 2, 3].map((b) => (
                        <li key={b} className="flex items-center gap-2.5 text-xs font-bold text-[#080300]">
                          <span className="w-4 h-4 rounded-full bg-[#fe9201] text-[#080300] inline-flex items-center justify-center text-[10px] font-black shrink-0">
                            ✓
                          </span>
                          <EditableSpan sec={secKey} field={`bullet_${b}`} tag="TXT" />
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      style={elemStyle(secKey, "button")}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectElem(secKey, "button", "text", "BTN");
                      }}
                      className="px-5 py-2.5 bg-[#fe9201] text-[#080300] font-extrabold text-xs uppercase rounded"
                    >
                      <EditableSpan sec={secKey} field="button" tag="BTN" />
                    </button>
                  </div>
                </div>
              </div>
            ) : null,
          )}

          {currentSections.standard && (
            <div
              onClick={() => selectElem("standard", "_section", "section", "SEC")}
              style={elemStyle("standard", "_section")}
              className={`bg-white text-[#1a1a2e] ${padClass} cursor-pointer ${
                isSelectedElem("standard", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
              }`}
            >
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                  <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                  <EditableSpan sec="standard" field="eyebrow" tag="SPAN" />
                </div>
                <h2 className="text-3xl font-extrabold text-[#080300]">
                  <EditableSpan sec="standard" field="title" tag="H2" />
                </h2>
                <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "md:grid-cols-4"}`}>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="p-5 border border-[#e3e2e8] rounded bg-[#faf9f8] space-y-2">
                      <b className="text-xs text-[#fe9201] font-extrabold">0{i}</b>
                      <div className="font-extrabold text-[#080300] text-sm">
                        <EditableSpan sec="standard" field={`item_${i}`} tag="H3" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* 4. PRODUCTS PAGE VISUAL SECTIONS — DYNAMIC ADD / EDIT / REORDER / DELETE */}
      {activePage === "Products" && (currentSections.catalogue || currentSections.items) && (
        <div
          onClick={() => selectElem("catalogue", "_section", "section", "SEC")}
          style={elemStyle("catalogue", "_section")}
          className={`bg-white text-[#1a1a2e] ${padClass} space-y-8 cursor-pointer ${
            isSelectedElem("catalogue", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
          }`}
        >
          <div className="max-w-6xl mx-auto space-y-6">
            {currentSections.catalogue && (
              <div className={`flex justify-between gap-4 flex-wrap ${isMobile ? "flex-col" : "items-end"}`}>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                    <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                    <EditableSpan sec="catalogue" field="eyebrow" tag="SPAN" />
                  </div>
                  <h2 className="text-3xl font-extrabold text-[#080300]">
                    <EditableSpan sec="catalogue" field="title" tag="H2" />
                  </h2>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const created = onAddProduct();
                      selectElem("items", `${created.id}_name`, "text", "H3", "Products", created.id);
                    }}
                    className="px-4 py-2.5 bg-[#fe9201] hover:bg-[#e08200] text-[#080300] font-black text-xs uppercase tracking-wider rounded shadow cursor-pointer"
                  >
                    + Add Product
                  </button>
                  <button
                    type="button"
                    style={elemStyle("catalogue", "btn_download")}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectElem("catalogue", "btn_download", "text", "BTN");
                    }}
                    className="px-5 py-2.5 border border-[#080300] text-[#080300] font-extrabold text-xs uppercase rounded cursor-pointer"
                  >
                    <EditableSpan sec="catalogue" field="btn_download" tag="BTN" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-[11px] bg-sky-50 border border-sky-200 text-sky-900 px-3 py-2 rounded">
              <span>
                <strong>🔗 Synced Product Catalogue ({productsList.length} products):</strong> First 4 products also show on the Home page.
              </span>
              <span className="text-[10px] font-bold text-sky-700">Add / Edit / Reorder / Delete below</span>
            </div>

            <div
              onClick={(e) => {
                e.stopPropagation();
                selectElem("items", "_section", "section", "SEC");
              }}
              style={elemStyle("items", "_section")}
              className={`grid gap-5 p-2 rounded ${isMobile ? "grid-cols-1" : "md:grid-cols-4"} ${
                isSelectedElem("items", "_section") ? "ring-2 ring-[#fe9201]" : ""
              }`}
            >
              {productsList.map((prod, idx) => (
                <div
                  key={prod.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectElem("items", `${prod.id}_name`, "text", "H3", "Products", prod.id);
                  }}
                  className={`border rounded overflow-hidden bg-white shadow-sm relative group transition ${
                    isSelectedElem("items", `${prod.id}_name`) ||
                    isSelectedElem("items", `${prod.id}_cat`) ||
                    isSelectedElem("items", `${prod.id}_image`)
                      ? "border-[#fe9201] ring-2 ring-[#fe9201]/40"
                      : "border-[#e3e2e8]"
                  }`}
                >
                  {/* Card Quick Actions */}
                  <div className="absolute top-2 right-2 z-10 flex items-center gap-1 opacity-90 group-hover:opacity-100">
                    {idx > 0 && (
                      <button
                        type="button"
                        title="Move Left"
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveProduct(prod.id, -1);
                        }}
                        className="w-6 h-6 bg-black/75 hover:bg-[#fe9201] text-white hover:text-[#080300] rounded text-[10px] font-bold flex items-center justify-center cursor-pointer"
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
                          onMoveProduct(prod.id, 1);
                        }}
                        className="w-6 h-6 bg-black/75 hover:bg-[#fe9201] text-white hover:text-[#080300] rounded text-[10px] font-bold flex items-center justify-center cursor-pointer"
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
                          onDeleteProduct(prod.id);
                        }}
                        className="px-2 h-6 bg-rose-600/90 hover:bg-rose-600 text-white rounded text-[10px] font-extrabold flex items-center justify-center cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  <img
                    src={prod.image}
                    alt={prod.name}
                    style={elemStyle("items", `${prod.id}_image`)}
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
                    className={`w-full h-40 object-cover border-b cursor-pointer ${
                      isSelectedElem("items", `${prod.id}_image`)
                        ? "ring-2 ring-[#fe9201]"
                        : "border-[#e3e2e8]"
                    }`}
                  />
                  <div className="p-4 space-y-1.5">
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      style={elemStyle("items", `${prod.id}_cat`)}
                      onBlur={(e) => onUpdateProduct(prod.id, { cat: e.currentTarget.innerText })}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectElem("items", `${prod.id}_cat`, "text", "TXT", "Products", prod.id);
                      }}
                      className={`text-[10px] font-bold uppercase text-[#fe9201] outline-none rounded px-1 ${
                        isSelectedElem("items", `${prod.id}_cat`) ? "ring-2 ring-[#fe9201]" : ""
                      }`}
                    >
                      {prod.cat}
                    </div>
                    <div
                      contentEditable
                      suppressContentEditableWarning
                      style={elemStyle("items", `${prod.id}_name`)}
                      onBlur={(e) => onUpdateProduct(prod.id, { name: e.currentTarget.innerText })}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectElem("items", `${prod.id}_name`, "text", "H3", "Products", prod.id);
                      }}
                      className={`font-extrabold text-[#080300] text-sm outline-none rounded px-1 ${
                        isSelectedElem("items", `${prod.id}_name`) ? "ring-2 ring-[#fe9201]" : ""
                      }`}
                    >
                      {prod.name}
                    </div>
                    {currentSections.catalogue?.enquire_text && (
                      <div className="text-[11px] font-bold uppercase text-[#080300]/70 pt-1">
                        <EditableSpan sec="catalogue" field="enquire_text" tag="TXT" /> →
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {currentSections.catalogue && (
              <p className="text-xs text-[#666] bg-[#f5f4f8] p-4 rounded border border-[#e3e2e8]">
                <EditableSpan sec="catalogue" field="note" tag="P" />
              </p>
            )}
          </div>
        </div>
      )}

      {/* 5. GALLERY PAGE VISUAL SECTIONS — ALL 8 PHOTOS EDITABLE */}
      {activePage === "Gallery" && currentSections.operations && (
        <div
          onClick={() => selectElem("operations", "_section", "section", "SEC")}
          style={elemStyle("operations", "_section")}
          className={`bg-white text-[#1a1a2e] ${padClass} cursor-pointer ${
            isSelectedElem("operations", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
          }`}
        >
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                <EditableSpan sec="operations" field="eyebrow" tag="SPAN" />
              </div>
              <h2 className="text-3xl font-extrabold text-[#080300]">
                <EditableSpan sec="operations" field="title" tag="H2" />
              </h2>
            </div>
            <div className={`grid gap-4 ${isMobile ? "grid-cols-1" : "md:grid-cols-4"}`}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="relative group">
                  <img
                    src={currentSections.operations[`img_${n}`]}
                    alt=""
                    style={elemStyle("operations", `img_${n}`)}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectElem("operations", `img_${n}`, "image", "IMG");
                      setImagePopup({
                        pageKey: activePage,
                        sectionKey: "operations",
                        fieldKey: `img_${n}`,
                        currentSrc: currentSections.operations[`img_${n}`],
                      });
                    }}
                    className={`w-full h-44 object-cover rounded border-2 cursor-pointer ${
                      isSelectedElem("operations", `img_${n}`)
                        ? "border-[#fe9201]"
                        : "border-[#e3e2e8] hover:border-[#fe9201]"
                    }`}
                  />
                  <span className="absolute bottom-2 left-2 text-[9px] font-bold bg-black/70 text-white px-1.5 py-0.5 rounded pointer-events-none">
                    img {n}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. NEWS PAGE VISUAL SECTIONS — ALL 4 ARTICLES FULLY EDITABLE (Synced with Home) */}
      {activePage === "News" && currentSections.feed && (
        <div
          onClick={() => selectElem("feed", "_section", "section", "SEC")}
          style={elemStyle("feed", "_section")}
          className={`bg-white text-[#1a1a2e] ${padClass} cursor-pointer ${
            isSelectedElem("feed", "_section") ? "ring-2 ring-inset ring-[#fe9201]" : ""
          }`}
        >
          <div className="max-w-6xl mx-auto space-y-5">
            <div className="flex items-center justify-between text-[11px] bg-sky-50 border border-sky-200 text-sky-900 px-3 py-2 rounded">
              <span>
                <strong>🔗 Synced Trade Briefs:</strong> Editing articles here updates both News page and Home page automatically.
              </span>
            </div>
            <div className={`grid gap-6 ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="border border-[#e3e2e8] rounded overflow-hidden bg-[#faf9f8]">
                  <img
                    src={currentSections.feed[`art_${n}_image`]}
                    alt=""
                    style={elemStyle("feed", `art_${n}_image`)}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectElem("feed", `art_${n}_image`, "image", "IMG");
                      setImagePopup({
                        pageKey: activePage,
                        sectionKey: "feed",
                        fieldKey: `art_${n}_image`,
                        currentSrc: currentSections.feed[`art_${n}_image`],
                      });
                    }}
                    className={`w-full h-44 object-cover border-2 cursor-pointer ${
                      isSelectedElem("feed", `art_${n}_image`)
                        ? "border-[#fe9201]"
                        : "border-transparent hover:border-[#fe9201]"
                    }`}
                  />
                  <div className="p-5 space-y-2">
                    <div className="text-[11px] font-bold uppercase text-[#fe9201] flex items-center gap-1.5">
                      <EditableSpan sec="feed" field={`art_${n}_cat`} tag="TXT" />
                      <span>·</span>
                      <EditableSpan sec="feed" field={`art_${n}_date`} tag="TXT" />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#080300]">
                      <EditableSpan sec="feed" field={`art_${n}_title`} tag="H3" />
                    </h3>
                    <div className="text-xs font-extrabold uppercase text-[#080300] pt-1">
                      <EditableSpan sec="feed" field="read_more" tag="SPAN" /> →
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. CAREERS PAGE VISUAL SECTIONS */}
      {activePage === "Careers" && (
        <div className={`bg-white text-[#1a1a2e] ${padClass}`}>
          <div className={`max-w-6xl mx-auto grid gap-10 ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
            {currentSections.open_roles && (
              <div
                onClick={() => selectElem("open_roles", "_section", "section", "SEC")}
                style={elemStyle("open_roles", "_section")}
                className="space-y-4 cursor-pointer"
              >
                <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                  <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                  <EditableSpan sec="open_roles" field="eyebrow" tag="SPAN" />
                </div>
                <h2 className="text-3xl font-extrabold text-[#080300]">
                  <EditableSpan sec="open_roles" field="title" tag="H2" />
                </h2>
                <p className="text-sm text-[#5e5c6e]">
                  <EditableSpan sec="open_roles" field="copy" tag="P" />
                </p>
                <div className="space-y-3 pt-2">
                  {[1, 2, 3].map((r) => (
                    <div key={r} className="p-4 border border-[#e3e2e8] rounded bg-[#faf9f8] flex justify-between items-center">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-[#fe9201]">0{r}</span>
                          <span className="font-extrabold text-sm text-[#080300]">
                            <EditableSpan sec="open_roles" field={`role_${r}`} tag="H3" />
                          </span>
                        </div>
                        <div className="text-[11px] text-[#777]">
                          <EditableSpan sec="open_roles" field={`role_${r}_meta`} tag="TXT" />
                        </div>
                      </div>
                      <span>→</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentSections.apply && (
              <div
                onClick={() => selectElem("apply", "_section", "section", "SEC")}
                style={elemStyle("apply", "_section")}
                className="p-8 bg-[#faf9f8] border border-[#e3e2e8] rounded-lg space-y-4 cursor-pointer"
              >
                <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                  <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                  <EditableSpan sec="apply" field="eyebrow" tag="SPAN" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#080300]">
                  <EditableSpan sec="apply" field="title" tag="H2" />
                </h2>
                <div className="space-y-2 opacity-60 pointer-events-none">
                  <div className="h-9 bg-white border border-[#ddd] rounded px-3 flex items-center text-xs text-[#999]">Full name</div>
                  <div className="h-9 bg-white border border-[#ddd] rounded px-3 flex items-center text-xs text-[#999]">Email address</div>
                  <div className="h-20 bg-white border border-[#ddd] rounded p-3 text-xs text-[#999]">Short introduction</div>
                </div>
                <button
                  type="button"
                  style={elemStyle("apply", "btn_submit")}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectElem("apply", "btn_submit", "text", "BTN");
                  }}
                  className="px-6 py-3 bg-[#fe9201] text-[#080300] font-extrabold text-xs uppercase rounded"
                >
                  <EditableSpan sec="apply" field="btn_submit" tag="BTN" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 8. CONTACT PAGE VISUAL SECTIONS */}
      {activePage === "Contact" && (
        <div className={`bg-white text-[#1a1a2e] ${padClass}`}>
          <div className={`max-w-6xl mx-auto grid gap-10 ${isMobile ? "grid-cols-1" : "md:grid-cols-2"}`}>
            {currentSections.info && (
              <div
                onClick={() => selectElem("info", "_section", "section", "SEC")}
                style={elemStyle("info", "_section")}
                className="space-y-5 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                    <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                    <EditableSpan sec="info" field="eyebrow" tag="SPAN" />
                  </div>
                  <span className="text-[9px] font-bold uppercase bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                    🔗 Synced with Footer
                  </span>
                </div>
                <h2 className="text-3xl font-extrabold text-[#080300]">
                  <EditableSpan sec="info" field="title" tag="H2" />
                </h2>
                <p className="text-sm text-[#5e5c6e]">
                  <EditableSpan sec="info" field="copy" tag="P" />
                </p>
                <div className="space-y-3 pt-2 border-t border-[#e8e6e3]">
                  <div className="text-xs font-bold text-[#080300]">
                    <EditableSpan sec="info" field="phone_label" tag="TXT" className="text-[#777]" />:{" "}
                    <EditableSpan sec="info" field="phone" tag="SPAN" />
                  </div>
                  <div className="text-xs font-bold text-[#080300]">
                    <EditableSpan sec="info" field="email_label" tag="TXT" className="text-[#777]" />:{" "}
                    <EditableSpan sec="info" field="email" tag="SPAN" />
                  </div>
                  <div className="text-xs font-bold text-[#080300]">
                    <EditableSpan sec="info" field="address_label" tag="TXT" className="text-[#777]" />:{" "}
                    <EditableSpan sec="info" field="address" tag="SPAN" />
                  </div>
                </div>
                <div className="text-[11px] font-bold text-[#fe9201]">
                  <EditableSpan sec="info" field="map_caption" tag="TXT" />
                </div>
              </div>
            )}

            {currentSections.form && (
              <div
                onClick={() => selectElem("form", "_section", "section", "SEC")}
                style={elemStyle("form", "_section")}
                className="p-8 bg-[#faf9f8] border border-[#e3e2e8] rounded-lg space-y-4 cursor-pointer"
              >
                <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                  <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                  <EditableSpan sec="form" field="eyebrow" tag="SPAN" />
                </div>
                <h2 className="text-2xl font-extrabold text-[#080300]">
                  <EditableSpan sec="form" field="title" tag="H2" />
                </h2>
                <div className="grid grid-cols-2 gap-2 opacity-60 pointer-events-none">
                  <div className="h-9 bg-white border border-[#ddd] rounded px-3 flex items-center text-xs text-[#999]">Company</div>
                  <div className="h-9 bg-white border border-[#ddd] rounded px-3 flex items-center text-xs text-[#999]">Contact name</div>
                  <div className="h-9 bg-white border border-[#ddd] rounded px-3 flex items-center text-xs text-[#999]">Email</div>
                  <div className="h-9 bg-white border border-[#ddd] rounded px-3 flex items-center text-xs text-[#999]">Phone</div>
                  <div className="col-span-2 h-20 bg-white border border-[#ddd] rounded p-3 text-xs text-[#999]">Message</div>
                </div>
                <button
                  type="button"
                  style={elemStyle("form", "btn_submit")}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectElem("form", "btn_submit", "text", "BTN");
                  }}
                  className="px-6 py-3 bg-[#fe9201] text-[#080300] font-extrabold text-xs uppercase rounded"
                >
                  <EditableSpan sec="form" field="btn_submit" tag="BTN" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 9. SHARED CTA BANNER (Synced with Home > cta across About, Services, Products, Gallery, News) */}
      {showSharedCta && (
        <div
          onClick={() => selectElem("cta", "_section", "section", "SEC", "Home")}
          style={elemStyle("cta", "_section", false, "Home")}
          className={`bg-white text-[#080300] border-t-2 border-[#fe9201] cursor-pointer ${
            isMobile ? "py-10 px-6" : "py-12 px-12"
          } ${isSelectedElem("cta", "_section", "Home") ? "ring-2 ring-inset ring-[#fe9201]" : ""}`}
        >
          <div className={`max-w-6xl mx-auto flex gap-6 ${isMobile ? "flex-col items-start" : "items-center justify-between"}`}>
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[1.38px] text-[#080300]">
                <span className="w-9 h-0.5 bg-[#fe9201] inline-block" />
                <EditableSpan sec="cta" field="eyebrow" tag="SPAN" inlineAlign pageOverride="Home" />
                <span className="text-[9px] font-bold uppercase bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
                  🔗 Shared CTA
                </span>
              </div>
              <h2 className="text-3xl font-medium tracking-tight text-[#080300]">
                <EditableSpan sec="cta" field="title" tag="H2" pageOverride="Home" />
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                style={elemStyle("cta", "btn_enquire", false, "Home")}
                onClick={(e) => {
                  e.stopPropagation();
                  selectElem("cta", "btn_enquire", "text", "BTN", "Home");
                }}
                className={`px-6 py-3.5 bg-[#fe9201] text-[#080300] font-extrabold text-xs uppercase tracking-wider rounded cursor-pointer ${
                  isSelectedElem("cta", "btn_enquire", "Home") ? "ring-2 ring-[#080300]" : ""
                }`}
              >
                <EditableSpan sec="cta" field="btn_enquire" tag="BTN" pageOverride="Home" />
              </button>
              <button
                type="button"
                style={elemStyle("cta", "btn_whatsapp", false, "Home")}
                onClick={(e) => {
                  e.stopPropagation();
                  selectElem("cta", "btn_whatsapp", "text", "BTN", "Home");
                }}
                className={`px-6 py-3.5 bg-transparent text-[#080300] border border-[#080300] font-extrabold text-xs uppercase tracking-wider rounded cursor-pointer ${
                  isSelectedElem("cta", "btn_whatsapp", "Home") ? "ring-2 ring-[#fe9201]" : ""
                }`}
              >
                <EditableSpan sec="cta" field="btn_whatsapp" tag="BTN" pageOverride="Home" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
