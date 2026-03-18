import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getCommonStyles, themePalettes, type ThemeId } from "@/lib/styles";
import { getStoredValue, setStoredValue } from "@/lib/storage";

const THEME_STORAGE_KEY = "finverse_theme_v1";
const LEGACY_THEME_STORAGE_KEY = "dhanshiksha_theme_v1";
const LANGUAGE_STORAGE_KEY = "finverse_lang_v1";
const LEGACY_LANGUAGE_STORAGE_KEY = "dhanshiksha_lang_v1";

type LanguageOption = {
  code: string;
  name: string;
};

export const supportedLanguages: LanguageOption[] = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "pt", name: "Portuguese" },
  { code: "it", name: "Italian" },
  { code: "ru", name: "Russian" },
  { code: "ar", name: "Arabic" },
  { code: "bn", name: "Bengali" },
  { code: "mr", name: "Marathi" },
  { code: "ta", name: "Tamil" },
  { code: "te", name: "Telugu" },
  { code: "gu", name: "Gujarati" },
  { code: "kn", name: "Kannada" },
  { code: "ml", name: "Malayalam" },
  { code: "pa", name: "Punjabi" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese" },
  { code: "tr", name: "Turkish" },
  { code: "id", name: "Indonesian" },
  { code: "vi", name: "Vietnamese" },
  { code: "th", name: "Thai" },
  { code: "sw", name: "Swahili" },
  { code: "ur", name: "Urdu" },
];

type TranslationKey =
  | "tab.home"
  | "tab.learning"
  | "tab.games"
  | "home.badge"
  | "home.title"
  | "home.start"
  | "home.profile"
  | "learning.title"
  | "games.title"
  | "profile.title"
  | "profile.theme"
  | "profile.language"
  | "profile.translationDisclaimer";

const translations: Record<string, Partial<Record<TranslationKey, string>>> = {
  en: {
    "tab.home": "Home",
    "tab.learning": "Learning",
    "tab.games": "Games",
    "home.badge": "Teen Money Skills",
    "home.title": "FinVerse",
    "home.start": "Start Learning",
    "home.profile": "Profile & Login",
    "learning.title": "Learning Path",
    "games.title": "Play And Learn",
    "profile.title": "Profile",
    "profile.theme": "Theme",
    "profile.language": "Language",
    "profile.translationDisclaimer": "(Translations may be unreliable.)",
  },
  hi: {
    "tab.home": "होम",
    "tab.learning": "सीखें",
    "tab.games": "गेम्स",
    "home.start": "सीखना शुरू करें",
    "home.profile": "प्रोफाइल और लॉगिन",
    "profile.title": "प्रोफाइल",
    "profile.theme": "थीम",
    "profile.language": "भाषा",
    "profile.translationDisclaimer": "(अनुवाद पूरी तरह सटीक न हो सकता है।)",
  },
  es: {
    "tab.home": "Inicio",
    "tab.learning": "Aprender",
    "tab.games": "Juegos",
    "home.start": "Empezar a aprender",
    "home.profile": "Perfil e inicio",
    "profile.title": "Perfil",
    "profile.theme": "Tema",
    "profile.language": "Idioma",
    "profile.translationDisclaimer": "(Las traducciones pueden no ser fiables.)",
  },
};

const themeOptions: Array<{ id: ThemeId; label: string }> = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "oceanBlue", label: "Ocean Blue" },
  { id: "rubyRed", label: "Ruby Red" },
];

type PreferencesContextValue = {
  themeId: ThemeId;
  languageCode: string;
  setThemeId: (themeId: ThemeId) => Promise<void>;
  setLanguageCode: (languageCode: string) => Promise<void>;
  themeOptions: Array<{ id: ThemeId; label: string }>;
  supportedLanguages: LanguageOption[];
  t: (key: TranslationKey) => string;
  colors: (typeof themePalettes)[ThemeId];
  commonStyles: ReturnType<typeof getCommonStyles>;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

async function safeGetItem(key: string): Promise<string | null> {
  try {
    return await getStoredValue(key);
  } catch {
    return null;
  }
}

async function safeGetItemWithLegacy(
  key: string,
  legacyKey: string,
): Promise<string | null> {
  const currentValue = await safeGetItem(key);
  if (currentValue !== null) {
    return currentValue;
  }

  const legacyValue = await safeGetItem(legacyKey);
  if (legacyValue !== null) {
    await safeSetItem(key, legacyValue);
  }

  return legacyValue;
}

async function safeSetItem(key: string, value: string): Promise<void> {
  try {
    await setStoredValue(key, value);
  } catch {
    // Best-effort persistence for preferences.
  }
}

function isThemeId(value: string): value is ThemeId {
  return value in themePalettes;
}

export function AppPreferencesProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>("dark");
  const [languageCode, setLanguageCodeState] = useState("en");

  useEffect(() => {
    let mounted = true;

    Promise.all([
      safeGetItemWithLegacy(THEME_STORAGE_KEY, LEGACY_THEME_STORAGE_KEY),
      safeGetItemWithLegacy(LANGUAGE_STORAGE_KEY, LEGACY_LANGUAGE_STORAGE_KEY),
    ]).then(
      ([savedTheme, savedLanguage]) => {
        if (!mounted) {
          return;
        }

        if (savedTheme && isThemeId(savedTheme)) {
          setThemeIdState(savedTheme);
        }

        if (savedLanguage) {
          setLanguageCodeState(savedLanguage);
        }
      },
    );

    return () => {
      mounted = false;
    };
  }, []);

  const setThemeId = useCallback(async (nextThemeId: ThemeId) => {
    setThemeIdState(nextThemeId);
    await safeSetItem(THEME_STORAGE_KEY, nextThemeId);
  }, []);

  const setLanguageCode = useCallback(async (nextLanguageCode: string) => {
    setLanguageCodeState(nextLanguageCode);
    await safeSetItem(LANGUAGE_STORAGE_KEY, nextLanguageCode);
  }, []);

  const t = useCallback(
    (key: TranslationKey) => {
      const exact = translations[languageCode]?.[key];
      if (exact) {
        return exact;
      }

      return translations.en[key] ?? key;
    },
    [languageCode],
  );

  const colors = useMemo(() => themePalettes[themeId], [themeId]);
  const commonStyles = useMemo(() => getCommonStyles(colors), [colors]);

  const value = useMemo(
    () => ({
      themeId,
      languageCode,
      setThemeId,
      setLanguageCode,
      themeOptions,
      supportedLanguages,
      t,
      colors,
      commonStyles,
    }),
    [themeId, languageCode, setThemeId, setLanguageCode, t, colors, commonStyles],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useAppPreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }

  return context;
}
