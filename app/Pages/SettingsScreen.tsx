import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import BottomNav from "../../components/BottomNav";
import { CustomHeader } from "../../components/CustomHeader";
import { SettingRow } from "../../components/SettingRow";
import { SettingsGroup } from "../../components/SettingsGroup";
import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";

export default function SettingsScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();

  // Use Colors from colors.ts
  const currentTheme = isDark ? Colors.dark : Colors.light;

  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);
  const [language] = useState("English (US)");

  return (
    <View
      className="flex-1"
      // Minimal inline style only for dynamic background color from colors.ts
      style={{ backgroundColor: currentTheme.screenBackground }}
    >
      {/* Background gradient using theme colors (nativewind should allow className on LinearGradient) */}
      <LinearGradient
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="absolute inset-0"
      />
      <CustomHeader
        currentTheme={currentTheme}
        router={router}
        title="Settings"
        showBackButton
        rightIconName="settings"
        onRightPress={() => console.log("More Options Pressed")}
      />

      <ScrollView contentContainerStyle={undefined} className="flex-1 p-5 pt-8">
        {/* --- GROUP 1: ACCOUNT RELATED --- */}
        <SettingsGroup
          title="Account Related"
          currentTheme={currentTheme}
          isDark={isDark}
        >
          <SettingRow
            title="Transaction History"
            icon="receipt"
            onPress={() => console.log("Go to Transaction History")}
            currentTheme={currentTheme}
          />
          <SettingRow
            title="Edit Your Profile"
            icon="person-circle-outline"
            onPress={() => router.push("/Pages/ProfileScreen" as any)}
            currentTheme={currentTheme}
          />
          <SettingRow
            title="Account"
            icon="wallet-outline"
            onPress={() => console.log("Go to Account Details")}
            currentTheme={currentTheme}
          />
        </SettingsGroup>

        {/* --- GROUP 2: GENERAL SETTINGS --- */}
        <SettingsGroup
          title="General Settings"
          currentTheme={currentTheme}
          isDark={isDark}
        >
          <SettingRow
            title="Language"
            icon="language-outline"
            value={language}
            onPress={() => console.log("Open Language Picker")}
            currentTheme={currentTheme}
          />

          <SettingRow
            title="Notifications"
            icon="notifications-outline"
            isToggle={true}
            isToggled={isNotificationsEnabled}
            onToggleChange={setIsNotificationsEnabled}
            currentTheme={currentTheme}
          />

          <SettingRow
            title="Dark Mode Toggle"
            icon={isDark ? "moon" : "sunny"}
            isToggle={true}
            isToggled={isDark}
            onToggleChange={toggleTheme}
            currentTheme={currentTheme}
          />

          <SettingRow
            title="Downloads"
            icon="download-outline"
            onPress={() => console.log("Go to Downloads")}
            currentTheme={currentTheme}
          />
        </SettingsGroup>

        {/* --- GROUP 3: FEEDBACK --- */}
        <SettingsGroup
          title="Support & Feedback"
          currentTheme={currentTheme}
          isDark={isDark}
        >
          <SettingRow
            title="Give Your Feedback"
            icon="chatbubble-ellipses-outline"
            onPress={() => console.log("Open Feedback Form")}
            currentTheme={currentTheme}
          />
        </SettingsGroup>

        <View className="h-20" />
      </ScrollView>

      <BottomNav isDark={isDark} toggleTheme={toggleTheme} />
    </View>
  );
}
