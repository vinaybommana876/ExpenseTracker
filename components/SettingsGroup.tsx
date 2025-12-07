import React from "react";
import { Text, View } from "react-native";
import { Colors } from "../theme/colors"; // Necessary for ThemeType definition

// --- TYPE DEFINITIONS ---
type ThemeType = typeof Colors.light;

interface SettingsGroupProps {
  title: string;
  children: React.ReactNode;
  currentTheme: ThemeType;
  isDark: boolean;
}

export const SettingsGroup: React.FC<SettingsGroupProps> = ({
  title,
  children,
  currentTheme,
  isDark,
}) => {
  const glassBgColor = currentTheme.glassCard.baseBg;

  return (
    <View className="mb-8">
      <Text
        className="mb-3 ml-4 text-md font-semibold uppercase"
        style={{ color: currentTheme.subtleText }}
      >
        {title}
      </Text>
      <View
        className="rounded-2xl p-2 shadow-lg"
        style={{
          // Apply a subtle glass effect to the group box using theme colors
          backgroundColor: isDark
            ? `${glassBgColor}0A` // Very subtle in Dark Mode
            : `${glassBgColor}B3`, // More visible in Light Mode
          borderColor: isDark ? `${glassBgColor}0F` : `${glassBgColor}99`,
          borderWidth: isDark ? 0.5 : 0,
        }}
      >
        {children}
      </View>
    </View>
  );
};
