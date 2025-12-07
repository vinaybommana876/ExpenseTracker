// Pages/ComingSoonScreen.tsx
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import { CustomHeader } from "../../components/CustomHeader";
import BottomNav from "../../components/BottomNav";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function ComingSoonScreen() {
  const router = useRouter();
  const { isDark,toggleTheme } = useTheme();
  const currentTheme = isDark ? Colors.dark : Colors.light;

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <CustomHeader
        currentTheme={currentTheme}
        router={router}
        title="Coming Soon"
        showBackButton
        rightIconName="time"
      />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* Illustration Placeholder */}
        <View
          style={{
            width: 180,
            height: 180,
            borderRadius: 20,
            backgroundColor: `${currentTheme.primary}15`,
            justifyContent: "center",
            alignItems: "center",
            marginTop: 0,
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 42, opacity: 0.5 }}>🚧</Text>
        </View>

        {/* Title */}
        <Text
          style={{
            fontSize: 26,
            fontWeight: "700",
            color: currentTheme.text,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          We’re Working On It
        </Text>

        {/* Subtitle */}
        <Text
          style={{
            fontSize: 15,
            color: currentTheme.subtleText,
            textAlign: "center",
            paddingHorizontal: 20,
            marginBottom: 28,
          }}
        >
          This feature is under construction. We’re improving it to give you a
          better experience!
        </Text>



                    <TouchableOpacity
                     onPress={() => router.back()}
                      style={{
                        width: "50%", // half width
                        alignSelf: "center",
                        paddingVertical: 12,
                        borderRadius: 999,
                        alignItems: "center",
                        justifyContent: "center",
        
                        // Glass effect
                        backgroundColor: isDark
                          ? `${currentTheme.glassCard.baseBg}1A`
                          : `${currentTheme.glassCard.baseBg}CC`,
                        borderColor: isDark
                          ? `${currentTheme.glassCard.baseBg}2F`
                          : `${currentTheme.glassCard.baseBg}99`,
                        borderWidth: 1,
        
                        opacity: 0.7,
                      }}
                    >
                      <Text
                        style={{
                          color: currentTheme.text,
                          fontSize: 16,
                          fontWeight: "600",
                        }}
                      >
                          Go Back
                      </Text>
                    </TouchableOpacity>
      </ScrollView>
            {/* Bottom Navigation is part of the overall layout */}
             <View style={{ position: "absolute", bottom: 0, width: "100%" }}>
                <SafeAreaProvider>
            <BottomNav isDark={isDark} toggleTheme={toggleTheme} />
          </SafeAreaProvider>
             </View>
    </View>
  );
}
