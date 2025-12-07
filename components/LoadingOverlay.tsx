import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, View } from "react-native";
import { Colors } from "../theme/colors"; // 🎨 Import the central color configuration
import { useTheme } from "../theme/ThemeProvider";

// Defines a nice, simple, custom loading component
export default function LoadingOverlay() {
  const { isDark } = useTheme();

  // 🎯 Get the current theme object for easy access to all colors
  const currentTheme = isDark ? Colors.dark : Colors.light;

  // Animated value for the rotating icon
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start the continuous rotation animation
    Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1200, // Speed of rotation (1.2 seconds per rotation)
        useNativeDriver: true,
      }),
    ).start();
  }, [rotation]);

  // Interpolate the value (0 to 1) into degrees (0deg to 360deg)
  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View className="flex-1 items-center justify-center">
      {/* Animated spinning icon */}
      <Animated.View
        style={{
          transform: [{ rotate }], // Apply the rotation animation
        }}
        className="mb-4"
      >
        <Ionicons
          name="reload-circle"
          size={50}
          color={currentTheme.primary} // Uses the app's primary color
        />
      </Animated.View>

      {/* Standard indicator below the icon for a richer effect */}
      <ActivityIndicator size="small" color={currentTheme.text} />

      {/* Optional loading text */}
      <View className="mt-2">
        <Animated.Text
          className="text-sm font-medium"
          style={{ color: currentTheme.text }}
        >
          Loading...
        </Animated.Text>
      </View>
    </View>
  );
}
