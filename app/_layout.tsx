import React, { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { ThemeProvider } from "../theme/ThemeProvider";

import { AuthProvider, useAuth } from "../hooks/useAuth";
import {
  View,
  ActivityIndicator,
  Modal,
  Text,
  TouchableOpacity,
  Linking,
} from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { Colors } from "../theme/colors";
import "./globals.css";

// Try to import TailwindProvider safely (works across nativewind versions).
let TailwindProvider: React.ComponentType<any> | null = null;
try {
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
  const { isLoading } = useAuth();

  const [isAppReady, setIsAppReady] = useState(false);

  // 🔌 Internet state
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [checkingNet, setCheckingNet] = useState(true);

  // --- Splash + initial app prepare ---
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

  // --- Internet listener setup ---
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const hasInternet =
        !!state.isConnected && state.isInternetReachable !== false;
      setIsConnected(hasInternet);
      setCheckingNet(false);
    });

    // Initial fetch
    NetInfo.fetch().then((state) => {
      const hasInternet =
        !!state.isConnected && state.isInternetReachable !== false;
      setIsConnected(hasInternet);
      setCheckingNet(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Hide splash when app is ready & auth done
  useEffect(() => {
    if (isAppReady && !isLoading) {
      SplashScreen.hideAsync().catch((e) =>
        console.warn("Splash hide error:", e)
      );
    }
  }, [isAppReady, isLoading]);

  // While preparing app or checking auth / first net check
  if (!isAppReady || isLoading || (checkingNet && isConnected === null)) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: Colors.light.screenBackground }}
      >
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  // 🔁 Retry internet check manually
  const handleRetryNet = async () => {
    setCheckingNet(true);
    const state = await NetInfo.fetch();
    const hasInternet =
      !!state.isConnected && state.isInternetReachable !== false;
    setIsConnected(hasInternet);
    setCheckingNet(false);
  };

  // ⚙️ Open system settings for user to enable data / Wi-Fi
  const handleOpenSettings = () => {
    Linking.openSettings().catch((e) =>
      console.warn("Cannot open settings:", e)
    );
  };

  return (
    <View className="flex-1">
      {/* Main navigation stack */}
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

      {/* ❌ Internet required popup (Tailwind) */}
      <Modal
        visible={isConnected === false}
        transparent
        animationType="fade"
      >
        <View className="flex-1 bg-black/60 items-center justify-center px-6">
          <View className="w-full rounded-2xl p-5 bg-white dark:bg-zinc-900">
            <Text className="text-lg font-bold text-center text-zinc-900 dark:text-zinc-50 mb-2">
              Internet Required
            </Text>
            <Text className="text-sm text-center text-zinc-600 dark:text-zinc-300 mb-5">
              Please turn on mobile data or Wi-Fi to use this app.
            </Text>

            <View className="flex-row gap-3">
              <TouchableOpacity
                className="flex-1 py-2 rounded-full items-center justify-center bg-zinc-200 dark:bg-zinc-800"
                onPress={handleRetryNet}
                disabled={checkingNet}
              >
                <Text className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {checkingNet ? "Checking..." : "Retry"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 py-2 rounded-full items-center justify-center bg-blue-600 dark:bg-blue-500"
                onPress={handleOpenSettings}
              >
                <Text className="text-sm font-semibold text-white">
                  Open Settings
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
