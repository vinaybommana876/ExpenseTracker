// Overview.tsx
import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "../theme/colors";

type ThemeType = typeof Colors.light;

interface OverviewProps {
  currentTheme: ThemeType;
  isDark: boolean;
  isLoggedIn?: boolean;
  user?: { name?: string; email?: string } | null;
}

/** Generate N days with auto-detect today's index */
const generateDays = (count = 7) => {
  const today = new Date();
  const days = [];
  const centerIndex = Math.floor(count / 2);

  for (let i = 0; i < count; i++) {
    const offset = i - centerIndex;
    const d = new Date(today);
    d.setDate(today.getDate() + offset);

    days.push({
      key: d.toISOString(),
      num: d.getDate(),
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      isToday: d.toDateString() === today.toDateString(),
      dateObj: d,
    });
  }

  return days;
};

export default function Overview({
  currentTheme,
  isDark,
  isLoggedIn,
  user,
}: OverviewProps) {
  const days = useMemo(() => generateDays(7), []);
  const todayIndex = days.findIndex((d) => d.isToday);
  const [selected, setSelected] = useState<number>(todayIndex);

  /** Glass background colors */
  const glassBgColor = currentTheme.glassCard.baseBg;

  const glassStyle = {
    backgroundColor: isDark ? `${glassBgColor}0A` : `${glassBgColor}B3`,
    borderColor: isDark ? `${glassBgColor}0F` : `${glassBgColor}99`,
    borderWidth: isDark ? 0.5 : 0,
  };

  // Gradient colors for selected pill (fallbacks included)
  const gradientStart =
    (currentTheme as any).gradientStart ??
    currentTheme.buttonBackground ??
    currentTheme.danger;
  const gradientEnd =
    (currentTheme as any).gradientEnd ??
    ((currentTheme as any).buttonBackgroundSecondary ?? currentTheme.success);

  return (
    <View className="px-5 pt-8">
      {/* Glass Wrapper */}
      <View className="rounded-3xl p-4 mb-4" style={glassStyle}>
        <Text
          className="text-2xl font-bold mb-4"
          style={{ color: currentTheme.text }}
        >
          This Week 📆
        </Text>

        {/* Horizontal Calendar */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row"
          contentContainerStyle={{ paddingRight: 20 }}
        >
          {days.map((d, index) => {
            const isSelected = index === selected;

            // handler logs the selected day and sets selection (only one selected)
            const onPress = () => {
              console.log(
                "Selected date:",
                d.dateObj.toDateString(),
                "| day:",
                d.day,
                "| num:",
                d.num
              );
              setSelected(index);
            };

            // Selected pill: render gradient wrapper
            if (isSelected) {
              return (
                <TouchableOpacity
                  key={d.key}
                  onPress={onPress}
                  activeOpacity={0.9}
                  className="w-20 h-24 rounded-3xl mr-3 items-center justify-center relative"
                >
                  <LinearGradient
                    // top-to-bottom vertical gradient: start at top, end at bottom
                    colors={[String(gradientStart), String(gradientEnd)]}
                    start={{ x: 0.5, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 999,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {/* Top dot (white) */}
                    <View className="absolute top-2 w-2 h-2 rounded-full" style={{backgroundColor: currentTheme.success }} />

                    <Text className="text-xl font-extrabold" style={{ color: "#fff" }}>
                      {d.num}
                    </Text>

                    <Text className="text-sm font-semibold mt-1" style={{ color: "#fff" }}>
                      {d.day}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              );
            }

            // Non-selected pill: normal translucent background
            return (
              <TouchableOpacity
                key={d.key}
                onPress={onPress}
                activeOpacity={0.85}
                className="w-20 h-24 rounded-3xl mr-3 items-center justify-center relative border"
                style={{
                  backgroundColor: `${glassBgColor}OA`,
                  borderColor: isDark ? `${glassBgColor}0F` : `${glassBgColor}99`,
                  borderWidth: 1,
                }}
              >
                <Text
                  className="text-xl font-extrabold"
                  style={{ color: currentTheme.text }}
                >
                  {d.num}
                </Text>

                <Text
                  className="text-sm font-semibold mt-1"
                  style={{ color: currentTheme.text }}
                >
                  {d.day}
                </Text>

                {!isSelected && d.isToday && (
                  <Text className="absolute bottom-2 text-[10px] font-bold text-blue-500">
                    Today
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}
