// ProfileScreen.tsx (fixed header area)
import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Ionicons, MaterialIcons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import BottomNav from "../../components/BottomNav";
import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import { useAuth } from "../../hooks/useAuth";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CustomHeader } from "../../components/CustomHeader";
import { useRouter } from "expo-router";

type ThemeType = typeof Colors.light;

const ProfileItem: React.FC<{
  iconName: string;
  label: string;
  onPress: () => void;
  color: string;
}> = ({ iconName, label, onPress, color }) => (
  <TouchableOpacity
    onPress={onPress}
    style={{
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 8,
      paddingVertical: 12,
      borderBottomColor: `${color}10`,
    }}
  >
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <View
        style={{
          padding: 8,
          borderRadius: 8,
        }}
      >
        <Feather name={iconName as any} size={20} color={color} />
      </View>
      <Text style={{ color, fontSize: 16, fontWeight: "500" }}>{label}</Text>
    </View>
    <MaterialIcons name="keyboard-arrow-right" size={24} color={color} />
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const { isDark, toggleTheme } = useTheme();
  const { profile, user, logout, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const goLimits = () => router.push("/Pages/LimitSettingsScreen" as any);

  const currentTheme: ThemeType = isDark ? Colors.dark : Colors.light;
  const glassBgColor = currentTheme.glassCard.baseBg;
  const primaryColor = currentTheme.primary;
  const textColor = currentTheme.text;

  const nameToDisplay =
    profile?.name ?? profile?.email?.split("@")[0] ?? "User Profile";
  const emailToDisplay = profile?.email ?? user?.email ?? "Email not set";
  const dateJoined = "January 2023";

  // Avatar initial (first letter)
  const avatarInitial = (nameToDisplay || "U").charAt(0).toUpperCase();

  // Unified navigation helpers
  const goSettings = () => router.push("/Pages/SettingsScreen" as any);
  // const goPrivacyPolicy = () => router.push("/privacy-policy" as any);
  // const goTerms = () => router.push("/terms" as any);
    const goPrivacyPolicy = () => router.push("/Pages/ComingSoonScreen" as any);
  const goTerms = () => router.push("/Pages/ComingSoonScreen" as any);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            // call your auth logout (may be async)
            await logout();
            // After logout, send user to login (adjust route if different)
            router.replace("/LoginScreen" as any);
          } catch (err) {
            console.error("Logout failed:", err);
            Alert.alert("Error", "Unable to log out. Please try again.");
          }
        },
      },
    ]);
  };

  if (authLoading) {
    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: currentTheme.screenBackground,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color={primaryColor} />
        <Text style={{ color: textColor, marginTop: 10 }}>
          Loading profile...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 100,
        }}
      >
        {/* Header: Title and Back Button */}

        <CustomHeader
          currentTheme={currentTheme}
          router={router}
          title="Profile"
          showBackButton
          rightIconName="person"
          onRightPress={() => console.log("More Options Pressed")}
        />

        {/* Avatar & Details */}
        <View style={{ alignItems: "center", marginBottom: 40, paddingTop: 40 }}>
          {/* Circle initial avatar with border */}
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 100,
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 12,
              backgroundColor: `${primaryColor}10`,
              borderWidth: 0.5,
              borderColor: `${currentTheme.subtleText}10`,
            }}
          >
            <Text
              style={{ fontSize: 36, fontWeight: "700", color: primaryColor }}
            >
              {avatarInitial}
            </Text>
          </View>

          <Text style={{ color: textColor, fontSize: 22, fontWeight: "700" }}>
            {nameToDisplay}
          </Text>
          <Text style={{ color: currentTheme.subtleText, fontSize: 14 }}>
            {emailToDisplay}
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              padding: 6,
              paddingHorizontal: 12,
              borderRadius: 999,
            }}
          >
            <Ionicons
              name="calendar-outline"
              size={14}
              color={currentTheme.subtleText}
            />
            <Text
              style={{
                color: currentTheme.subtleText,
                marginLeft: 8,
                fontSize: 12,
              }}
            >
              Joined: {dateJoined}
            </Text>
          </View>
        </View>

        {/* Action List */}
        <View
          style={{
            marginHorizontal: 24,
            marginBottom: 32,
            borderRadius: 15,
            padding: 8,
            backgroundColor: isDark ? `${glassBgColor}1A` : `${glassBgColor}B3`,
            borderColor: isDark ? `${glassBgColor}2F` : `${glassBgColor}99`,
            borderWidth: 1,
          }}
        >
          <ProfileItem
            iconName="target"
            label="Manage Limits"
            onPress={goLimits}
            color={currentTheme.text}
          />
          <ProfileItem
            iconName="file-plus"
            label="Terms & Conditions"
            onPress={goTerms}
            color={currentTheme.text}
          />
          <ProfileItem
            iconName="lock"
            label="Privacy Policy"
            onPress={goPrivacyPolicy}
            color={currentTheme.text}
          />
          <ProfileItem
            iconName="settings"
            label="Settings"
            onPress={goSettings}
            color={currentTheme.text}
          />
          <ProfileItem
            iconName="log-out"
            label="Log out"
            onPress={handleLogout}
            color={currentTheme.danger}
          />
        </View>
      </ScrollView>

      <View style={{ position: "absolute", bottom: 0, width: "100%" }}>
        <SafeAreaProvider>
          <BottomNav isDark={isDark} toggleTheme={toggleTheme} />
        </SafeAreaProvider>
      </View>
    </KeyboardAvoidingView>
  );
}
