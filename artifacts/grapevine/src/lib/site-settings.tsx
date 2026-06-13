import { createContext, useContext, useEffect, useState } from "react";

export interface SiteSettings {
  id: number;
  siteName: string;
  tagline: string;
  schoolName: string;
  accentColor: string;
  aboutText: string;
  navItems: string;
}

const defaultSettings: SiteSettings = {
  id: 1,
  siteName: "The Grapevine",
  tagline: "The official school magazine",
  schoolName: "Colchester Royal Grammar School",
  accentColor: "#e11d48",
  aboutText: "Written, edited, and published by the students, for the students.",
  navItems: "[]",
};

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
