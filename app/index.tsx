import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import BottomNav from "../components/BottomNav";
import { Colors } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";
import Home from "./Pages/Home"; // 💡 This import was added
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function Index() {
  const { isDark, toggleTheme } = useTheme();

  // 🎯 Get the current theme object for easy access to all colors
  const currentTheme = isDark ? Colors.dark : Colors.light;

  return (
    <View style={{ flex: 1, backgroundColor: currentTheme.screenBackground }}>
      <LinearGradient
        // 🚀 Use the gradient colors defined in your Colors.ts file
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Home screen content is now rendered here */}
      <Home />

      {/* Bottom Navigation is part of the overall layout */}
       <View style={{ position: "absolute", bottom: 0, width: "100%" }}>
          <SafeAreaProvider>
      <BottomNav isDark={isDark} toggleTheme={toggleTheme} />
    </SafeAreaProvider>
       </View>

    </View>
  );
}
