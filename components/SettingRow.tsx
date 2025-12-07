import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Switch, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../theme/colors"; // Necessary for ThemeType definition

// --- TYPE DEFINITIONS ---
type ThemeType = typeof Colors.light;

interface SettingRowProps {
  title: string;
  value?: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  isToggle?: boolean;
  isToggled?: boolean;
  onToggleChange?: (value: boolean) => void;
  currentTheme: ThemeType; // Theme prop
}

export const SettingRow: React.FC<SettingRowProps> = ({
  title,
  value,
  icon,
  onPress,
  isToggle = false,
  isToggled,
  onToggleChange,
  currentTheme,
}) => {
  const rowColor = currentTheme.text;
  const subtleColor = currentTheme.subtleText;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isToggle}
      activeOpacity={0.7}
      className={`flex-row items-center justify-between px-2 py-4`}
    >
      <View className="flex-row items-center">
        {/* Icon using primary color */}
        <Ionicons
          name={icon}
          size={22}
          color={currentTheme.primary}
          className="mr-4"
        />
        <Text className="text-xl font-medium" style={{ color: rowColor, fontSize: 16, fontWeight: "500" }}>
          {title}
        </Text>
      </View>

      {isToggle ? (
        <Switch
          trackColor={{ false: subtleColor, true: currentTheme.primary }}
          thumbColor={
            isToggled ? currentTheme.screenBackground : currentTheme.text
          }
          ios_backgroundColor={subtleColor}
          onValueChange={onToggleChange}
          value={isToggled}
        />
      ) : (
        <View className="flex-row items-center">
          {value && (
            <Text className="mr-2 text-sm" style={{ color: subtleColor }}>
              {value}
            </Text>
          )}
          {/* Forward icon using subtle color */}
          <Ionicons name="chevron-forward" size={20} color={subtleColor} />
        </View>
      )}
    </TouchableOpacity>
  );
};
