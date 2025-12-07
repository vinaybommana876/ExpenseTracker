import React, { useRef, useCallback, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Pressable,
  ScrollView,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";

import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import { useAuth } from "../../hooks/useAuth";
import Overview from "../../components/Overview";
import { useRefreshableScreen } from "../../hooks/useRefreshableScreen";
import BalanceCard from "../../components/BalanceCard";
import SplitCard from "../../components/SplitCard";

type ThemeType = typeof Colors.light;

/**
 * Defines the structure for user data passed to components like HomeHeader and Overview.
 * Note: This type must align with what the 'profile' object from useAuth returns,
 * typically allowing 'null' for optional fields like name/email.
 */
interface UserDisplayData {
  name?: string | null;
  email?: string | null;
  photo?: string;
}

interface HomeHeaderProps {
  currentTheme: ThemeType;
  isDark: boolean;
  // FIX 2: Use the new liberal type for user data
  user?: UserDisplayData | null;

  // RETAIN these props as they are expected by the component logic
  isLoggedIn: boolean;
  onLoginPress: () => void;
  onProfilePress?: () => void;
  onNotificationPress?: () => void;
  onLogoutPress: () => void;
  showTopToggle?: boolean;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({
  currentTheme,
  isDark,
  isLoggedIn,
  user,
  onLoginPress,
  onProfilePress,
  onNotificationPress,
  onLogoutPress,
  showTopToggle = false,
}) => {
  // Use 'name' from the passed 'user' (which will be the profile data)
  const name = user?.name ?? user?.email?.split?.("@")?.[0] ?? "User 👋";
  const greeting = isLoggedIn ? `Hi ${name} 👋` : `Hello ${name}`;
  const textColor = currentTheme.text;

  const initials = name
    .split(" ")
    .filter((s) => s) // Filter out empty strings from multiple spaces
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  return (
    <View className="flex-row items-center justify-between px-6 pb-4 pt-16">
      {/* Left */}
      <View className="flex-row items-center">
        <Pressable
          onPress={() => isLoggedIn && onProfilePress?.()}
          style={{ borderRadius: 999 }}
        >
          <View
            className="mr-3 items-center justify-center rounded-full"
            style={{ width: 52, height: 52 }}
          >
            {user?.photo ? (
              <Image
                source={{ uri: user.photo }}
                className="h-12 w-12 rounded-full"
                style={{ width: 48, height: 48, borderRadius: 999 }}
              />
            ) : (
              <View
                className="h-12 w-12 items-center justify-center rounded-full"
                style={{
                  backgroundColor: currentTheme.buttonBackground ?? "#E6E6E6",
                }}
              >
                <Text className="text-base font-bold" style={{ color: "#fff" }}>
                  {initials}
                </Text>
              </View>
            )}
          </View>
        </Pressable>

        <Pressable
          onPress={() => isLoggedIn && onProfilePress?.()}
          style={{ borderRadius: 999 }}
        >
          <View
            className="rounded-full px-4 py-2"
            style={{
              backgroundColor: currentTheme.glassCard.baseBg + "80",
              borderColor: currentTheme.glassCard.baseBg + "40",
              borderWidth: 1,
            }}
          >
            <Text
              className="text-xl font-semibold"
              style={{ color: textColor }}
            >
              {greeting} {/* Name Displayed Here */}
            </Text>
          </View>
        </Pressable>
      </View>

      {/* Right */}
      <View className="flex-row items-center space-x-3">
        {isLoggedIn ? (
          <>
            <TouchableOpacity
              onPress={onNotificationPress}
              className="h-12 w-12 items-center justify-center"
            >
              <Ionicons
                name="notifications-outline"
                size={30}
                color={textColor}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onLogoutPress}
              className="h-12 w-12 items-center justify-center"
            >
              <Ionicons
                name="log-out-outline"
                size={30}
                color={currentTheme.danger}
              />
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            onPress={onLoginPress}
            className="items-center justify-center rounded-full px-4 py-2"
            style={{
              backgroundColor: currentTheme.glassCard.baseBg + "80",
              borderColor: currentTheme.glassCard.baseBg + "40",
              borderWidth: 1,
            }}
          >
            <Text
              className="text-xl font-semibold"
              style={{ color: currentTheme.primary }}
            >
              🛠️ Login
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

// ---------------------- MAIN HOME SCREEN ----------------------
export default function Home() {
  const router = useRouter();
  const { isDark } = useTheme();
  // FIX 1: Destructure 'user' (for login status) and 'profile' (for display data)
  const { user, profile, logout } = useAuth();

  // Calculate isLoggedIn status based on the existence of the authenticated user object
  const isLoggedIn = !!user;

  const [balanceRefreshKey, setBalanceRefreshKey] = useState(0);

  const { refreshing, onRefresh } = useRefreshableScreen(async () => {
    setBalanceRefreshKey((prev) => prev + 1);
  });

  // ⭐️ LOG THE PROFILE DATA TO CONSOLE ⭐️
  if (isLoggedIn && profile) {
    console.log("✅ User Profile Details on Home Screen:", profile);
  }

  // Use ReturnType<typeof setTimeout> to be compatible with both RN and Node TS libs
  const attemptsRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentTheme = isDark ? Colors.dark : Colors.light;

  // AUTO REDIRECT LOGIC (3 attempts, 4 seconds each)
  useFocusEffect(
    useCallback(() => {
      if (isLoggedIn) return;
      if (attemptsRef.current >= 3) return;

      timerRef.current = setTimeout(() => {
        router.push("/Pages/LoginScreen" as any);
        attemptsRef.current += 1;
      }, 4000);

      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current as ReturnType<typeof setTimeout>);
          timerRef.current = null;
        }
      };
    }, [isLoggedIn, router]),
  );

  const handleLogout = () => {
    try {
      logout();
    } catch (err) {
      console.warn("Logout failed:", err);
    }
  };

  return (
    <View className="flex-grow">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={currentTheme.text}
          />
        }
      >
        <HomeHeader
          currentTheme={currentTheme}
          isDark={isDark}
          isLoggedIn={isLoggedIn}
          user={profile}
          onLoginPress={() => router.push("/Pages/LoginScreen" as any)}
          onProfilePress={() => router.push("/Pages/ProfileScreen" as any)}
          onNotificationPress={() => router.push("/Pages/ComingSoonScreen" as any)}
          onLogoutPress={handleLogout}
          showTopToggle={false}
        />

        <Overview
          currentTheme={currentTheme}
          isDark={isDark}
          isLoggedIn={isLoggedIn}
          user={profile as any}
        />

        <BalanceCard
          currentTheme={currentTheme}
          isDark={isDark}
          isLoggedIn={isLoggedIn}
          user={profile as any}
          refreshKey={balanceRefreshKey} // 👈 only this will refresh
        />

        <SplitCard
          currentTheme={currentTheme}
          isDark={isDark}
          isLoggedIn={isLoggedIn}
          user={profile as any}
        />
      </ScrollView>
    </View>
  );
}
