import React from "react";
import { Text, TouchableOpacity, View, ViewStyle, StyleProp } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Colors } from "../theme/colors"; // Necessary for ThemeType definition

// --- TYPE DEFINITIONS ---
type ThemeType = typeof Colors.light;

interface CustomHeaderProps {
  currentTheme: ThemeType;

  /** Center title text */
  title?: string;

  /** Router (optional). If not passed, back button won't work automatically */
  router?: ReturnType<typeof useRouter>;

  /** Show a back button on the left (defaults to false) */
  showBackButton?: boolean;

  /** Custom left icon name (overrides back icon if provided) */
  leftIconName?: keyof typeof Ionicons.glyphMap;

  /** Custom handler for left button (defaults to router.back() if router + showBackButton) */
  onLeftPress?: () => void;

  /** Optional right icon */
  rightIconName?: keyof typeof Ionicons.glyphMap;

  /** Right icon handler */
  onRightPress?: () => void;

  /** If you want a completely custom right-side element (e.g., avatar, toggle, etc.) */
  RightComponent?: React.ReactNode;

  /** Optional container style override */
  containerStyle?: StyleProp<ViewStyle>;
}

export const CustomHeader: React.FC<CustomHeaderProps> = ({
  currentTheme,
  title = "",
  router,
  showBackButton = false,
  leftIconName,
  onLeftPress,
  rightIconName,
  onRightPress,
  RightComponent,
  containerStyle,
}) => {
  // Decide final left icon
  const finalLeftIconName: keyof typeof Ionicons.glyphMap | undefined =
    leftIconName ?? (showBackButton ? "arrow-back" : undefined);

  // Default left press = go back (if router + showBackButton)
  const handleLeftPress = () => {
    if (onLeftPress) {
      onLeftPress();
      return;
    }
    if (showBackButton && router) {
      router.back();
    }
  };

  // If no left icon, render an empty spacer so title stays centered
  const renderLeft = () => {
    if (!finalLeftIconName) {
      return <View style={{ width: 28, height: 28 }} />;
    }

    return (
      <TouchableOpacity onPress={handleLeftPress} activeOpacity={0.6}>
        <Ionicons name={finalLeftIconName} size={28} color={currentTheme.text} />
      </TouchableOpacity>
    );
  };

  // Right side: either custom component, or icon, or spacer
  const renderRight = () => {
    if (RightComponent) return <>{RightComponent}</>;

    if (rightIconName) {
      return (
        <TouchableOpacity
          onPress={onRightPress}
          activeOpacity={0.6}
        >
          <Ionicons name={rightIconName} size={28} color={currentTheme.text} />
        </TouchableOpacity>
      );
    }

    return <View style={{ width: 28, height: 28 }} />; // spacer
  };

  return (
    <View
      className="flex-row items-center justify-between px-6 pb-4 pt-16"
      style={containerStyle}
    >
      {renderLeft()}

      <Text className="text-xl font-bold" style={{ color: currentTheme.text }}>
        {title}
      </Text>

      {renderRight()}
    </View>
  );
};
