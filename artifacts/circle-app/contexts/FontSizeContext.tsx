import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import { FontSizeLevel } from "./AppContext";

const SCALES: Record<FontSizeLevel, number> = {
  default: 1.0,
  large: 1.2,
  largest: 1.4,
};

interface FontSizeContextType {
  fontScale: number;
  fontSizeLevel: FontSizeLevel;
  setFontSizeLevel: (level: FontSizeLevel) => void;
}

const FontSizeContext = createContext<FontSizeContextType>({
  fontScale: 1.0,
  fontSizeLevel: "default",
  setFontSizeLevel: () => {},
});

export function FontSizeProvider({ children }: { children: React.ReactNode }) {
  const [level, setLevel] = useState<FontSizeLevel>("default");

  useEffect(() => {
    AsyncStorage.getItem("circle_font_size").then((v) => {
      if (v === "large" || v === "largest" || v === "default") setLevel(v);
    });
  }, []);

  // Also watch for user changes by polling (syncs with AppContext user data)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const raw = await AsyncStorage.getItem("circle_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.fontSizeLevel && parsed.fontSizeLevel !== level) {
            setLevel(parsed.fontSizeLevel);
            AsyncStorage.setItem("circle_font_size", parsed.fontSizeLevel);
          }
        }
      } catch {}
    }, 800);
    return () => clearInterval(interval);
  }, [level]);

  const handleSet = (l: FontSizeLevel) => {
    setLevel(l);
    AsyncStorage.setItem("circle_font_size", l);
  };

  return (
    <FontSizeContext.Provider value={{ fontScale: SCALES[level], fontSizeLevel: level, setFontSizeLevel: handleSet }}>
      {children}
    </FontSizeContext.Provider>
  );
}

export function useFontScale() {
  return useContext(FontSizeContext).fontScale;
}

export function useFontSizeContext() {
  return useContext(FontSizeContext);
}
