import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";

const DARK_MODE_KEY = "pref_dark_mode";

export type ThemeColors = {
  background: string;
  card: string;
  cardBorder: string;
  headerBg: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  divider: string;
};

const lightColors: ThemeColors = {
  background: "#F5F5FA",
  card: "#FFFFFF",
  cardBorder: "#E4E4F7",
  headerBg: "#d0177b",
  textPrimary: "#1A1A2E",
  textSecondary: "#5C5D8A",
  accent: "#d0177b",
  divider: "#F0F0F7",
};

const darkColors: ThemeColors = {
  background: "#12121C",
  card: "#1D1D2B",
  cardBorder: "#2A2A3D",
  headerBg: "#8C0F58",
  textPrimary: "#F2F2F7",
  textSecondary: "#A9A9C7",
  accent: "#F04FA0",
  divider: "#2A2A3D",
};

type ThemeContextValue = {
  isDarkMode: boolean;
  isThemeLoaded: boolean;
  colors: ThemeColors;
  setDarkMode: (value: boolean) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

// Binabalot ang buong app para ma-access ng lahat ng screens ang kasalukuyang
// theme at ang function na pang-toggle nito. Naka-persist sa AsyncStorage
// kaya hindi nawawala ang preference tuwing may bagong session.
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(DARK_MODE_KEY);
        if (stored !== null) {
          setIsDarkMode(stored === "true");
        }
      } catch (err) {
        console.log("[Theme] Failed to load dark mode preference:", err);
      } finally {
        setIsThemeLoaded(true);
      }
    })();
  }, []);

  const setDarkMode = async (value: boolean) => {
    setIsDarkMode(value);
    try {
      await AsyncStorage.setItem(DARK_MODE_KEY, String(value));
    } catch (err) {
      console.log("[Theme] Failed to save dark mode preference:", err);
    }
  };

  const colors = isDarkMode ? darkColors : lightColors;

  return (
    <ThemeContext.Provider
      value={{ isDarkMode, isThemeLoaded, colors, setDarkMode }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useAppTheme must be used within AppThemeProvider");
  }
  return ctx;
}
