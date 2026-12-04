"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Moon, Sun, Sparkles, Palette, Download } from "lucide-react";

export type ThemeId = "navy" | "amoled" | "light" | "aurora";

export const THEMES: {
  id: ThemeId;
  label: string;
  short: string;
  swatch: string;
  description: string;
}[] = [
  {
    id: "navy",
    label: "Teknoryn Navy",
    short: "Navy",
    swatch: "#00d4ff",
    description: "Signature deep navy & cyan studio palette",
  },
  {
    id: "amoled",
    label: "Midnight AMOLED",
    short: "AMOLED",
    swatch: "#00f0ff",
    description: "True OLED dark for Android screens",
  },
  {
    id: "light",
    label: "Clean Daylight",
    short: "Light",
    swatch: "#0066dc",
    description: "Crisp high-contrast daylight workspace",
  },
  {
    id: "aurora",
    label: "Cyber Aurora",
    short: "Aurora",
    swatch: "#a472ff",
    description: "Soft indigo & electric cyan glow",
  },
];

const STORAGE_KEY = "teknoryn:theme:v1";
const THEME_EVENT = "teknoryn:theme-change";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type ThemeContextValue = {
  theme: ThemeId;
  setTheme: (next: ThemeId) => void;
  cycleTheme: () => void;
  canInstall: boolean;
  installApp: () => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue>({
  theme: "navy",
  setTheme: () => undefined,
  cycleTheme: () => undefined,
  canInstall: false,
  installApp: async () => undefined,
});

function isValidTheme(value: unknown): value is ThemeId {
  return (
    value === "navy" ||
    value === "amoled" ||
    value === "light" ||
    value === "aurora"
  );
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function readThemeSnapshot(): ThemeId {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isValidTheme(saved) ? saved : "navy";
  } catch {
    return "navy";
  }
}

function serverThemeSnapshot(): ThemeId {
  return "navy";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    readThemeSnapshot,
    serverThemeSnapshot,
  );
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    function onBeforeInstall(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  function setTheme(next: ThemeId) {
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {
      // Ignore storage restrictions in private browsing
    }
  }

  function cycleTheme() {
    const idx = THEMES.findIndex((t) => t.id === theme);
    const next = THEMES[(idx + 1) % THEMES.length].id;
    setTheme(next);
  }

  async function installApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice.catch(() => undefined);
    setInstallPrompt(null);
  }

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      cycleTheme,
      canInstall: Boolean(installPrompt),
      installApp,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, installPrompt],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeIcon({ id, size = 15 }: { id: ThemeId; size?: number }) {
  if (id === "light") return <Sun size={size} />;
  if (id === "amoled") return <Moon size={size} />;
  if (id === "aurora") return <Sparkles size={size} />;
  return <Palette size={size} />;
}

export function ThemeSwitcherBar({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme, canInstall, installApp } = useTheme();
  return (
    <div
      className={`theme-switcher-bar ${compact ? "is-compact" : ""}`}
      role="group"
      aria-label="Choose color theme"
    >
      {THEMES.map((item) => {
        const active = theme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`theme-chip ${active ? "is-active" : ""}`}
            aria-pressed={active}
            onClick={() => setTheme(item.id)}
          >
            <span
              className="theme-swatch"
              style={{ background: item.swatch }}
              aria-hidden="true"
            />
            <span>{compact ? item.short : item.label}</span>
          </button>
        );
      })}
      {canInstall && (
        <button
          type="button"
          className="theme-chip install-chip"
          onClick={() => void installApp()}
        >
          <Download size={13} />
          <span>Install App</span>
        </button>
      )}
    </div>
  );
}
