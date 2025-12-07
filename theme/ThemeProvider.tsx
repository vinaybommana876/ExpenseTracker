// theme/ThemeProvider.tsx
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { View, Appearance, ColorSchemeName } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@theme_preference"; // 'light' | 'dark' or not present (system)

type ThemeContextValue = {
  colorScheme: ColorSchemeName | null;
  isDark: boolean;
  setScheme: (scheme: ColorSchemeName | "system") => Promise<void>;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // initial value: use system (may be null on some platforms)
  const system = Appearance.getColorScheme();
  const [colorScheme, setColorScheme] = useState<ColorSchemeName | null>(system);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const s = await AsyncStorage.getItem(STORAGE_KEY);
        if (s === "light" || s === "dark") {
          if (mounted) setColorScheme(s as ColorSchemeName);
        } else {
          if (mounted) setColorScheme(system);
        }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (_err) {
        if (mounted) setColorScheme(system);
      }
    })();

    // listen for system changes; only apply when user hasn't saved a preference
    const listener = ({ colorScheme: newScheme }: { colorScheme: ColorSchemeName | null }) => {
      (async () => {
        try {
          const saved = await AsyncStorage.getItem(STORAGE_KEY);
          if (!saved) {
            // only follow system if user didn't pick an explicit theme
            setColorScheme(newScheme);
          }
        } catch {
          // ignore
        }
      })();
    };

    const sub = Appearance.addChangeListener(listener);

    return () => {
      mounted = false;
      // newer RN: remove returns an object with remove() or a subscription to call .remove()
      // Appearance.addChangeListener returns a subscription with remove()
      try {
        sub?.remove?.();
      } catch {
        // ignore
      }
    };
    // include `system` so effect re-runs when the environment reports a different initial system scheme
  }, [system]);

  const setScheme = async (scheme: ColorSchemeName | "system") => {
    if (scheme === "system") {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setColorScheme(Appearance.getColorScheme());
      return;
    }
    await AsyncStorage.setItem(STORAGE_KEY, scheme as string);
    setColorScheme(scheme as ColorSchemeName);
  };

  const toggleTheme = () => {
    // if colorScheme is null (unknown), toggle to dark by default
    const current = colorScheme ?? Appearance.getColorScheme() ?? "light";
    setScheme(current === "dark" ? "light" : "dark");
  };

  const value: ThemeContextValue = {
    colorScheme,
    isDark: colorScheme === "dark",
    setScheme,
    toggleTheme,
  };

  // top-level wrapper adds the 'dark' class to enable nativewind dark: variants.
  // We use View instead of a raw fragment so nativewind will see the top-level class.
  return (
    <ThemeContext.Provider value={value}>
      <View className={value.isDark ? "dark" : ""} style={{ flex: 1 }}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
};
