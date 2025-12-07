import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../theme/colors"; // Necessary for ThemeType definition

// --- TYPE DEFINITIONS ---
type ThemeType = typeof Colors.light;

interface CustomProfileScreenHeaderProps {
  currentTheme: ThemeType;
  router: ReturnType<typeof useRouter>;
}

export const CustomProfileScreenHeader: React.FC<CustomProfileScreenHeaderProps> = ({
  currentTheme,
  router,
}) => (
  <View
    className="flex-row items-center justify-between px-6 pb-4 pb-16"
  >
    {/* Back Icon */}
    <TouchableOpacity onPress={() => router.back()} activeOpacity={0.6}>
      <Ionicons name="arrow-back" size={28} color={currentTheme.text} />
    </TouchableOpacity>

    <Text className="text-xl font-bold" style={{ color: currentTheme.text }}>
      Profile
    </Text>

    {/* Settings Icon (Right Most) */}
    <TouchableOpacity
      onPress={() => console.log("More Options Pressed")}
      activeOpacity={0.6}
    >
      <Ionicons name="person" size={28} color={currentTheme.text} />
    </TouchableOpacity>
  </View>
);
