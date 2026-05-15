import { createContext, useContext, useEffect, type ReactNode } from "react";
import brand, { type BrandConfig } from "@/lib/brand";

const BrandContext = createContext<BrandConfig>(brand);

export function useBrand() {
  return useContext(BrandContext);
}

export function BrandProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--primary", brand.primaryHsl);
    root.style.setProperty("--sidebar-primary", brand.primaryHsl);
    root.style.setProperty("--secondary", brand.secondaryHsl);
    root.style.setProperty("--ring", brand.secondaryHsl);
    root.style.setProperty("--sidebar-ring", brand.secondaryHsl);
    root.style.setProperty("--accent", brand.accentHsl);
    document.title = brand.brandName;
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) {
      metaDesc.content = brand.metaDescription;
    } else {
      const tag = document.createElement("meta");
      tag.name = "description";
      tag.content = brand.metaDescription;
      document.head.appendChild(tag);
    }
    if (brand.analyticsId) {
      const existing = document.getElementById("gtag-script");
      if (!existing) {
        const s1 = document.createElement("script");
        s1.id = "gtag-script";
        s1.async = true;
        s1.src = `https://www.googletagmanager.com/gtag/js?id=${brand.analyticsId}`;
        document.head.appendChild(s1);
        const s2 = document.createElement("script");
        s2.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${brand.analyticsId}');`;
        document.head.appendChild(s2);
      }
    }
  }, []);

  return <BrandContext.Provider value={brand}>{children}</BrandContext.Provider>;
}
