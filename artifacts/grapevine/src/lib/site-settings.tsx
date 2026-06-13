import { createContext, useContext, useEffect, useState } from "react";

export interface SiteSettings {
  id: number;
  siteName: string;
  tagline: string;
  schoolName: string;
  accentColor: string;
  aboutText: string;
  navItems: string;
  logoLetter: string;
  logoImageUrl: string | null;
  latestSectionTitle: string;
  heroTagline: string;
}

const defaultSettings: SiteSettings = {
  id: 1,
  siteName: "The Grapevine",
  tagline: "The official school magazine",
  schoolName: "Colchester Royal Grammar School",
  accentColor: "#e11d48",
  aboutText: "Written, edited, and published by the students, for the students.",
  navItems: "[]",
  logoLetter: "G",
  logoImageUrl: null,
  latestSectionTitle: "Latest Stories",
  heroTagline: "",
};

function hexToHsl(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

function applyAccentColor(hex: string) {
  if (!hex || !hex.startsWith("#") || hex.length < 7) return;
  try {
    const hsl = hexToHsl(hex);
    document.documentElement.style.setProperty("--primary", hsl);
    document.documentElement.style.setProperty("--ring", hsl);
  } catch {}
}

const SiteSettingsContext = createContext<{
  settings: SiteSettings;
  refresh: () => void;
}>({ settings: defaultSettings, refresh: () => {} });

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);

  const refresh = async () => {
    try {
      const res = await fetch("/api/site-settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        applyAccentColor(data.accentColor);
      }
    } catch {}
  };

  useEffect(() => { refresh(); }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, refresh }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
