// app/Pages/LimitSettingsScreen.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import { useAuth } from "../../hooks/useAuth";
import {
  getPersonalGroupByUserId,
  updatePersonalGroupLimits,
} from "../../lib/expensesApi";
import { CustomHeader } from "../../components/CustomHeader";
import BottomNav from "../../components/BottomNav";
import { SafeAreaView } from "react-native-safe-area-context";

type ThemeType = typeof Colors.light;

const LimitSettingsScreen: React.FC = () => {
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();

  const currentTheme: ThemeType = isDark ? Colors.dark : Colors.light;
  const { user } = useAuth();

  const [dailyLimit, setDailyLimit] = useState<string>("");
  const [monthlyLimit, setMonthlyLimit] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const textColor = currentTheme.text;
  const glassBgColor = currentTheme.glassCard.baseBg;

  // ✅ Shared loader (used for initial & refresh & focus)
  const loadLimits = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      setDailyLimit("");
      setMonthlyLimit("");
      return;
    }

    try {
      // for first time show big loader, for refresh we use `refreshing`
      if (!refreshing) setLoading(true);

      const group = await getPersonalGroupByUserId(user.id);
      if (group) {
        setDailyLimit(
          group.daily_limit != null ? String(Number(group.daily_limit)) : "",
        );
        setMonthlyLimit(
          group.monthly_limit != null
            ? String(Number(group.monthly_limit))
            : "",
        );
      } else {
        setDailyLimit("");
        setMonthlyLimit("");
      }
    } catch (err: any) {
      console.warn("Failed to load group limits:", err?.message ?? err);
      Alert.alert("Error", "Could not load your limits. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [user?.id, refreshing]);

  // ✅ Initial load
  useEffect(() => {
    void loadLimits();
  }, [loadLimits]);

  // ✅ Reload when screen comes back into focus
  useFocusEffect(
    useCallback(() => {
      void loadLimits();
    }, [loadLimits]),
  );

  // ✅ Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await loadLimits();
    setRefreshing(false);
  };

  const handleSave = async () => {
    if (!user?.id) {
      Alert.alert("Not logged in", "Please log in to update limits.");
      return;
    }

    const daily = Number(dailyLimit);
    const monthly = Number(monthlyLimit);

    if (isNaN(daily) || daily < 0) {
      Alert.alert(
        "Invalid daily limit",
        "Please enter a valid non-negative amount.",
      );
      return;
    }
    if (isNaN(monthly) || monthly < 0) {
      Alert.alert(
        "Invalid monthly limit",
        "Please enter a valid non-negative amount.",
      );
      return;
    }

    try {
      setSaving(true);
      await updatePersonalGroupLimits({
        userId: user.id,
        dailyLimit: daily,
        monthlyLimit: monthly,
      });
      Alert.alert("Saved", "Your limits have been updated.");
      router.back();
    } catch (err: any) {
      console.warn("Failed to update limits:", err?.message ?? err);
      Alert.alert("Error", "Could not update limits. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cardStyle = {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: isDark ? `${glassBgColor}1A` : `${glassBgColor}B3`,
    borderColor: isDark ? `${glassBgColor}2F` : `${glassBgColor}99`,
    borderWidth: 1,
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Gradient background */}
      <LinearGradient
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Main content that moves with keyboard */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0} // tweak if header overlaps
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 80, // leave space above bottom nav
          }}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={textColor}
            />
          }
        >
          {/* Reusable header */}
          <CustomHeader
            currentTheme={currentTheme}
            router={router}
            title="Manage Limits"
            showBackButton
            rightIconName="wallet-outline"
            onRightPress={() => console.log("More Options Pressed")}
          />

          <View style={{ paddingHorizontal: 24, marginTop: 8, paddingTop: 16 }}>
            <Text
              style={{
                color: currentTheme.subtleText,
                fontSize: 13,
                marginBottom: 16,
              }}
            >
              Set your daily and monthly limits for your personal expenses
              group.
            </Text>

            {loading ? (
              <View
                style={{
                  marginTop: 40,
                  alignItems: "center",
                }}
              >
                <ActivityIndicator size="large" color={currentTheme.primary} />
                <Text
                  style={{
                    color: textColor,
                    marginTop: 8,
                    fontSize: 14,
                  }}
                >
                  Loading current limits...
                </Text>
              </View>
            ) : (
              <>
                {/* Daily limit */}
                <View style={[cardStyle, { marginBottom: 16 }]}>
                  <Text
                    style={{
                      color: currentTheme.subtleText,
                      fontSize: 13,
                      marginBottom: 6,
                    }}
                  >
                    Daily Limit (₹)
                  </Text>
                  <TextInput
                    value={dailyLimit}
                    onChangeText={setDailyLimit}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={currentTheme.subtleText}
                    style={{
                      color: textColor,
                      fontSize: 20,
                      fontWeight: "600",
                    }}
                  />
                </View>

                {/* Monthly limit */}
                <View style={[cardStyle, { marginBottom: 24 }]}>
                  <Text
                    style={{
                      color: currentTheme.subtleText,
                      fontSize: 13,
                      marginBottom: 6,
                    }}
                  >
                    Monthly Limit (₹)
                  </Text>
                  <TextInput
                    value={monthlyLimit}
                    onChangeText={setMonthlyLimit}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={currentTheme.subtleText}
                    style={{
                      color: textColor,
                      fontSize: 20,
                      fontWeight: "600",
                    }}
                  />
                </View>

                {/* Save button */}
                <TouchableOpacity
                  onPress={handleSave}
                  disabled={saving}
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
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  <Text
                    style={{
                      color: currentTheme.text,
                      fontSize: 16,
                      fontWeight: "600",
                    }}
                  >
                    {saving ? "Saving..." : "Save Limits"}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Fixed Bottom Navbar */}
      <SafeAreaView
        edges={["bottom"]}
        style={{ position: "absolute", bottom: 0, width: "100%" }}
      >
        <BottomNav isDark={isDark} toggleTheme={toggleTheme} />
      </SafeAreaView>
    </View>
  );
};

export default LimitSettingsScreen;
