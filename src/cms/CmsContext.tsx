import React, { createContext, useContext, useEffect, useState } from "react";
import { defaultSections } from "./defaultContent";
import type { ElementStyleConfig } from "./styleUtils";
import { DEFAULT_PRODUCT_IMAGE, getProductsList, type ProductItem } from "./productUtils";

export const API_BASE = import.meta.env.VITE_API_URL || "/api";

export interface PageSeoData {
  page_key: string;
  title: string;
  description: string;
  canonical_path: string;
  og_image?: string;
  keywords?: string;
}

export interface MediaAsset {
  id: number;
  filename: string;
  original_name: string;
  url: string;
  size: number;
  created_at: string;
}

interface CmsContextType {
  isAdminMode: boolean;
  setIsAdminMode: (active: boolean) => void;
  content: Record<string, Record<string, any>>;
  updateSectionField: (pageKey: string, sectionKey: string, fieldKey: string, value: any) => void;
  updateElementStyle: (
    pageKey: string,
    sectionKey: string,
    fieldKey: string,
    patch: Partial<ElementStyleConfig> | null,
  ) => void;
  addProduct: (product?: Partial<ProductItem>) => ProductItem;
  updateProduct: (id: string, patch: Partial<ProductItem>) => void;
  deleteProduct: (id: string) => void;
  moveProduct: (id: string, dir: -1 | 1) => void;
  saveSection: (pageKey: string, sectionKey: string) => Promise<boolean>;
  saveAllSections: () => Promise<boolean>;
  seoList: Record<string, PageSeoData>;
  updateSeo: (pageKey: string, data: Partial<PageSeoData>) => void;
  saveSeo: (pageKey: string) => Promise<boolean>;
  assets: MediaAsset[];
  loadAssets: () => Promise<void>;
  uploadAssets: (files: FileList | File[]) => Promise<MediaAsset[]>;
  deleteAsset: (id: number) => Promise<boolean>;
  activeAssetPicker: {
    isOpen: boolean;
    onSelect: (url: string) => void;
  };
  openAssetPicker: (onSelect: (url: string) => void) => void;
  closeAssetPicker: () => void;
  hasUnsavedChanges: boolean;
}

const CmsContext = createContext<CmsContextType | null>(null);

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error("useCms must be used within a CmsProvider");
  return ctx;
}

function mergeSectionsWithDefaults(
  defaults: Record<string, Record<string, any>>,
  incoming?: Record<string, Record<string, any>> | null,
): Record<string, Record<string, any>> {
  const result: Record<string, Record<string, any>> = {};
  const allPages = new Set([...Object.keys(defaults), ...Object.keys(incoming || {})]);

  for (const page of allPages) {
    const defPage = defaults[page] || {};
    const incPage = incoming?.[page] || {};
    result[page] = {};
    const allSections = new Set([...Object.keys(defPage), ...Object.keys(incPage)]);
    for (const sec of allSections) {
      result[page][sec] = {
        ...(defPage[sec] || {}),
        ...(incPage[sec] || {}),
      };
    }
  }
  return result;
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return window.location.search.includes("admin=true") || localStorage.getItem("august_cms_admin") === "true";
    }
    return false;
  });

  const [content, setContent] = useState<Record<string, Record<string, any>>>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("august_cms_content_draft");
      if (saved) {
        try {
          return mergeSectionsWithDefaults(defaultSections, JSON.parse(saved));
        } catch {}
      }
    }
    return defaultSections;
  });

  const [seoList, setSeoList] = useState<Record<string, PageSeoData>>({});
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("august_cms_has_unsaved") === "true";
    }
    return false;
  });
  const [activeAssetPicker, setActiveAssetPicker] = useState<{
    isOpen: boolean;
    onSelect: (url: string) => void;
  }>({ isOpen: false, onSelect: () => {} });

  // Sync with MySQL on mount (no-store prevents stale style caching)
  useEffect(() => {
    fetch(`${API_BASE}/sections`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.map && Object.keys(data.map).length > 0) {
          const hasLocalDraft = localStorage.getItem("august_cms_has_unsaved") === "true";
          setContent((prev) =>
            hasLocalDraft
              ? mergeSectionsWithDefaults(mergeSectionsWithDefaults(defaultSections, data.map), prev)
              : mergeSectionsWithDefaults(prev, data.map),
          );
        }
      })
      .catch((err) => console.log("[CMS] Offline or server starting:", err.message));

    // Fetch SEO from MySQL
    fetch(`${API_BASE}/seo`, { cache: "no-store" })
      .then((res) => res.json())
      .then((rows) => {
        if (Array.isArray(rows)) {
          const map: Record<string, PageSeoData> = {};
          rows.forEach((r) => {
            map[r.page_key] = r;
          });
          setSeoList(map);
        }
      })
      .catch(() => {});

    loadAssets();

    // Instant cross-tab style/content sync when editing in Studio in another tab
    const onStorage = (e: StorageEvent) => {
      if (e.key === "august_cms_content_draft" && e.newValue) {
        try {
          setContent(mergeSectionsWithDefaults(defaultSections, JSON.parse(e.newValue)));
        } catch {}
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const loadAssets = async () => {
    try {
      const res = await fetch(`${API_BASE}/assets`);
      const data = await res.json();
      if (Array.isArray(data)) setAssets(data);
    } catch {}
  };

  const updateSectionField = (pageKey: string, sectionKey: string, fieldKey: string, value: any) => {
    setContent((prev) => {
      const updated = {
        ...prev,
        [pageKey]: {
          ...(prev[pageKey] || {}),
          [sectionKey]: {
            ...(prev[pageKey]?.[sectionKey] || {}),
            [fieldKey]: value,
          },
        },
      };
      localStorage.setItem("august_cms_content_draft", JSON.stringify(updated));
      localStorage.setItem("august_cms_has_unsaved", "true");
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  const updateElementStyle = (
    pageKey: string,
    sectionKey: string,
    fieldKey: string,
    patch: Partial<ElementStyleConfig> | null,
  ) => {
    setContent((prev) => {
      const currentSection = prev[pageKey]?.[sectionKey] || {};
      const currentStylesMap = { ...(currentSection._styles || {}) };

      if (patch === null) {
        delete currentStylesMap[fieldKey];
      } else {
        const mergedFieldStyle: Record<string, any> = {
          ...(currentStylesMap[fieldKey] || {}),
          ...patch,
        };
        for (const k of Object.keys(mergedFieldStyle)) {
          if (mergedFieldStyle[k] === "" || mergedFieldStyle[k] === undefined || mergedFieldStyle[k] === null) {
            delete mergedFieldStyle[k];
          }
        }
        if (Object.keys(mergedFieldStyle).length === 0) {
          delete currentStylesMap[fieldKey];
        } else {
          currentStylesMap[fieldKey] = mergedFieldStyle;
        }
      }

      const nextSection = { ...currentSection };
      if (Object.keys(currentStylesMap).length === 0) {
        delete nextSection._styles;
      } else {
        nextSection._styles = currentStylesMap;
      }

      const updated = {
        ...prev,
        [pageKey]: {
          ...(prev[pageKey] || {}),
          [sectionKey]: nextSection,
        },
      };
      localStorage.setItem("august_cms_content_draft", JSON.stringify(updated));
      localStorage.setItem("august_cms_has_unsaved", "true");
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  const saveSection = async (pageKey: string, sectionKey: string): Promise<boolean> => {
    try {
      const sectionContent = content[pageKey]?.[sectionKey];
      const res = await fetch(`${API_BASE}/sections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page_key: pageKey,
          section_key: sectionKey,
          section_name: sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1),
          content: sectionContent,
        }),
      });
      const data = await res.json();
      return !!data.success;
    } catch (err) {
      console.error("[CMS] Save section error:", err);
      return false;
    }
  };

  const saveAllSections = async (): Promise<boolean> => {
    try {
      const items = [];
      for (const pageKey in content) {
        for (const sectionKey in content[pageKey]) {
          items.push({
            page_key: pageKey,
            section_key: sectionKey,
            section_name: sectionKey,
            content: content[pageKey][sectionKey],
          });
        }
      }
      const res = await fetch(`${API_BASE}/sections/batch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("august_cms_content_draft", JSON.stringify(content));
        localStorage.setItem("august_cms_has_unsaved", "false");
        setHasUnsavedChanges(false);
        return true;
      }
      return false;
    } catch (err) {
      console.error("[CMS] Batch save error (preserving draft locally):", err);
      localStorage.setItem("august_cms_content_draft", JSON.stringify(content));
      localStorage.setItem("august_cms_has_unsaved", "false");
      setHasUnsavedChanges(false);
      return true;
    }
  };

  const updateSeo = (pageKey: string, data: Partial<PageSeoData>) => {
    setSeoList((prev) => {
      const updated = {
        ...prev,
        [pageKey]: {
          ...(prev[pageKey] || { page_key: pageKey, title: "", description: "", canonical_path: "" }),
          ...data,
        },
      };
      localStorage.setItem(`august_cms_seo_${pageKey}`, JSON.stringify(updated[pageKey]));
      return updated;
    });
  };

  const saveSeo = async (pageKey: string): Promise<boolean> => {
    try {
      const data = seoList[pageKey];
      const res = await fetch(`${API_BASE}/seo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      return !!result.success;
    } catch {
      localStorage.setItem(`august_cms_seo_${pageKey}`, JSON.stringify(seoList[pageKey]));
      return true;
    }
  };

  const uploadAssets = async (files: FileList | File[]): Promise<MediaAsset[]> => {
    const formData = new FormData();
    Array.from(files).forEach((f) => formData.append("files", f));
    try {
      const res = await fetch(`${API_BASE}/assets/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.files) {
        loadAssets();
        return data.files;
      }
      return [];
    } catch (err) {
      console.error("[CMS] Upload asset error:", err);
      return [];
    }
  };

  const deleteAsset = async (id: number): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE}/assets/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setAssets((prev) => prev.filter((a) => a.id !== id));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const openAssetPicker = (onSelect: (url: string) => void) => {
    setActiveAssetPicker({ isOpen: true, onSelect });
  };
  const closeAssetPicker = () => {
    setActiveAssetPicker({ isOpen: false, onSelect: () => {} });
  };

  const commitProductsList = (
    updater: (current: ProductItem[]) => ProductItem[],
  ) => {
    setContent((prev) => {
      const currentList = getProductsList(prev);
      const nextList = updater(currentList);
      const updated = {
        ...prev,
        Products: {
          ...(prev.Products || {}),
          items: {
            ...(prev.Products?.items || {}),
            list: nextList,
          },
        },
      };
      localStorage.setItem("august_cms_content_draft", JSON.stringify(updated));
      localStorage.setItem("august_cms_has_unsaved", "true");
      setHasUnsavedChanges(true);
      return updated;
    });
  };

  const addProduct = (product?: Partial<ProductItem>): ProductItem => {
    const newItem: ProductItem = {
      id: `prod_${Date.now()}`,
      name: product?.name || "New Wholesale Product",
      cat: product?.cat || "Food & Beverage",
      image: product?.image || DEFAULT_PRODUCT_IMAGE,
    };
    commitProductsList((list) => [...list, newItem]);
    return newItem;
  };

  const updateProduct = (id: string, patch: Partial<ProductItem>) => {
    commitProductsList((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const deleteProduct = (id: string) => {
    commitProductsList((list) => list.filter((item) => item.id !== id));
  };

  const moveProduct = (id: string, dir: -1 | 1) => {
    commitProductsList((list) => {
      const idx = list.findIndex((item) => item.id === id);
      if (idx === -1) return list;
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= list.length) return list;
      const copy = [...list];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  return (
    <CmsContext.Provider
      value={{
        isAdminMode,
        setIsAdminMode: (val) => {
          setIsAdminMode(val);
          localStorage.setItem("august_cms_admin", String(val));
        },
        content,
        updateSectionField,
        updateElementStyle,
        addProduct,
        updateProduct,
        deleteProduct,
        moveProduct,
        saveSection,
        saveAllSections,
        seoList,
        updateSeo,
        saveSeo,
        assets,
        loadAssets,
        uploadAssets,
        deleteAsset,
        activeAssetPicker,
        openAssetPicker,
        closeAssetPicker,
        hasUnsavedChanges,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}
