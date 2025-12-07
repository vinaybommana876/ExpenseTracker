import { Ionicons } from "@expo/vector-icons";
import { useRouter, useSegments } from "expo-router";
import { useRef } from "react";
import { Animated, Platform, TouchableOpacity, View } from "react-native";
// 🎨 Import the central color configuration
import { Colors } from "../theme/colors"; // Adjust path as needed

type Props = {
  isDark: boolean;
  toggleTheme: () => void;
};

// Define the structure for an item in the navigation bar
interface NavItem {
  key: string;
  route: string;
  iconActive: string;
  iconInactive: string;
}

// Helper function to create the initial map of Animated.Values
const initializeAnimations = (items: NavItem[]) => {
  return items.reduce<Record<string, Animated.Value>>((acc, item) => {
    acc[item.key] = new Animated.Value(1); // Start all scales at 1
    return acc;
  }, {});
};

export default function BottomNav({ isDark, toggleTheme }: Props) {
  const router = useRouter();
  const segments = useSegments();
  // We check the last segment, which should be 'home', 'SettingsScreen', or 'ProfileScreen'
  const active = (segments[segments.length - 1] || "home").toLowerCase();

  // 🎯 Get the current theme object for easy access to all colors
  const currentTheme = isDark ? Colors.dark : Colors.light;

  const items: NavItem[] = [
    {
      key: "home",
      route: "/",
      iconActive: "home",
      iconInactive: "home-outline",
    },
    // 💡 UPDATED ROUTES: Using the paths that match your specified folder structure: /Pages/ScreenName
    // We use the file name (e.g., 'SettingsScreen') as the route name, but the key is still 'settings'
    // for easy comparison with the segment array result.
    {
      key: "settings",
      route: "/Pages/SettingsScreen",
      iconActive: "settings",
      iconInactive: "settings-outline",
    },
    {
      key: "profile",
      route: "/Pages/ProfileScreen",
      iconActive: "person",
      iconInactive: "person-outline",
    },
    {
      key: "theme",
      route: "/",
      iconActive: isDark ? "moon-outline" : "sunny",
      iconInactive: isDark ? "moon-outline" : "sunny-outline",
    },
  ];

  // **SIMPLIFICATION:** Initialize the animation map once using useRef
  const scaleAnimMap = useRef(initializeAnimations(items)).current;

  // --- Animation Handlers ---

  const handlePressIn = (key: string) => {
    // Scale down when pressed
    Animated.spring(scaleAnimMap[key], {
      toValue: 0.9,
      useNativeDriver: true,
      tension: 100, // Makes it a bit snappier
    }).start();
  };

  const handlePressOut = (key: string, route: string) => {
    // Reset scale when released
    Animated.spring(scaleAnimMap[key], {
      toValue: 1, // Back to original size
      useNativeDriver: true,
      friction: 5, // A small spring effect
    }).start(() => {
      // Execute navigation/action *after* the animation starts resetting
      if (key === "theme") {
        toggleTheme();
      } else {
        router.push(route as any);
      }
    });
  };

  // --- Helper to determine color based on context ---
  const getIconColor = (isThemeButton: boolean, isActive: boolean) => {
    if (isThemeButton) {
      // Theme button color (Moon/Sunny)
      // Using a specific color for the Moon/Sunny icon in both themes
      return isDark ? Colors.dark.secondary : Colors.light.secondary;
    }

    if (isActive) {
      // Active navigation item color
      return currentTheme.primary;
    }

    // Inactive navigation item color
    return currentTheme.subtleText;
  };

  return (
    <View
      className={`absolute left-10 right-10 ${
        Platform.OS === "ios" ? "bottom-8" : "bottom-12"
      } flex-row items-center justify-between rounded-[40px] px-3 py-4 ${
        // Tailwind classes are kept for structure, but glass effect colors are moved to style
        isDark
          ? "bg-white/3 border-white/6 border"
          : "border-black/6 border bg-white/90"
      }`}
      style={{
        // 🚀 Glass Card Background Color (Base color + Opacity for glass effect)
        backgroundColor: isDark
          ? `${currentTheme.glassCard.baseBg}0A` // 4% Opacity
          : `${currentTheme.glassCard.baseBg}B3`, // 70% Opacity
        borderWidth: 1,
        // 🚀 Glass Card Border Color (Base color + Opacity)
        borderColor: isDark
          ? `${currentTheme.glassCard.baseBorder}0F` // 6% Opacity
          : `${currentTheme.glassCard.baseBorder}99`, // 60% Opacity
      }}
    >
      <View className="flex-1 flex-row items-center justify-between">
        {items.map((it) => {
          // Note: The 'active' logic checks the item key against the last segment.
          // '/Pages/ProfileScreen' segments: ['Pages', 'ProfileScreen']
          // The key used here must match the last segment (converted to lowercase):
          // To fix this, we need to map keys to segments:
          const segmentMatch =
            it.key === "home"
              ? active === "home"
              : active.toLowerCase().includes(it.key); // e.g. 'profilescreen' includes 'profile'

          const isActive = segmentMatch;
          const isThemeButton = it.key === "theme";

          let iconName: string;
          if (isThemeButton) {
            iconName = isDark ? "moon" : "sunny";
          } else {
            iconName = isActive ? it.iconActive : it.iconInactive;
          }

          const scale = scaleAnimMap[it.key];
          const iconColor = getIconColor(isThemeButton, isActive);

          return (
            <Animated.View
              key={it.key}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                transform: [{ scale: scale }], // Apply the scale animation here
              }}
            >
              <TouchableOpacity
                onPressIn={() => handlePressIn(it.key)}
                onPressOut={() => handlePressOut(it.key, it.route)}
                activeOpacity={1}
                className="w-full items-center py-2"
              >
                <Ionicons
                  name={iconName as any}
                  size={28}
                  // 🚀 Use the determined color from the getIconColor helper
                  style={{ color: iconColor }}
                />
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}
