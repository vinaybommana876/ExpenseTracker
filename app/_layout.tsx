import React, { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { ThemeProvider } from "../theme/ThemeProvider";
 
// FIX: Assuming useAuth returns a property named 'isLoading' for session loading
// If your useAuth returns 'user' and 'profile', you might need to adjust the hook implementation 
// in useAuth.ts to include an 'isLoading' flag for the initial check.
import { AuthProvider, useAuth } from "../hooks/useAuth"; 
import { View, ActivityIndicator } from "react-native";
import { Colors } from "../theme/colors";
import "./globals.css";

// Try to import TailwindProvider safely (works across nativewind versions).
let TailwindProvider: React.ComponentType<any> | null = null;
try {
  // require so bundlers don't crash at compile-time if shapes differ
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const nativewind = require("nativewind");
  TailwindProvider =
    nativewind?.TailwindProvider ??
    nativewind?.default?.TailwindProvider ??
    nativewind?.default ??
    null;
} catch {
  TailwindProvider = null;
}

function NoopProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

const MaybeTailwindProvider = TailwindProvider ?? NoopProvider;

function RootStackContent(): React.ReactElement {
  // FIX: Assuming the property should be named 'isLoading' instead of 'isLoadingSession'
  // If 'isLoading' also fails, you must check your AuthContextType definition.
  const { isLoading } = useAuth(); 

  const [isAppReady, setIsAppReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function prepare() {
      try {
        await SplashScreen.preventAutoHideAsync();
        await new Promise((r) => setTimeout(r, 600));
      } catch (e) {
         
        console.warn("App prepare error:", e);
      } finally {
        if (!mounted) return;
        setIsAppReady(true);
      }
    }
    prepare();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    // FIX: Use 'isLoading' instead of 'isLoadingSession'
    if (isAppReady && !isLoading) { 
      SplashScreen.hideAsync().catch((e) => console.warn("Splash hide error:", e));
    }
  }, [isAppReady, isLoading]);

  // FIX: Use 'isLoading' instead of 'isLoadingSession'
  if (!isAppReady || isLoading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: Colors.light.screenBackground }}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: "fade",
        animationDuration: 1000,
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="Pages/SettingsScreen" />
      <Stack.Screen name="Pages/ProfileScreen" />
      <Stack.Screen name="Pages/LoginScreen" />
      <Stack.Screen name="Pages/SignupScreen" />
    </Stack>
  );
}

export default function RootLayout(): React.ReactElement {
  return (
    <MaybeTailwindProvider>
      <ThemeProvider>
        <AuthProvider>
          <RootStackContent />
        </AuthProvider>
      </ThemeProvider>
    </MaybeTailwindProvider>
  );
}