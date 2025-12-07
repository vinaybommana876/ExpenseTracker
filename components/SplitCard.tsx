// components/SplitCard.tsx
import React from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  GestureResponderEvent,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Colors } from "../theme/colors";

type ThemeType = typeof Colors.light;

interface SplitCardProps {
  currentTheme: ThemeType;
  isDark: boolean;
  isLoggedIn?: boolean;
  user?: { name?: string; email?: string } | null;

  // coordination props
  carouselId?: string;
  onChildTouchStart?: () => void;
  onChildTouchEnd?: () => void;
  isActiveCarousel?: boolean; // when false, disable scrolling

  // optional callback (still supported) — parent may intercept add if provided
  onAddPress?: (event?: GestureResponderEvent) => void;
}

interface SplitGroup {
  groupID: string;
  groupName: string;
  createdBy: string;
  groupExpenses: number;
}

const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

/**
 * Tailwind-friendly SplitCard component.
 *
 * Navigation behaviour:
 * - tapping a group -> navigates to /groups/<groupID>
 * - tapping add button -> navigates to /addGroup
 *
 * If parent passes onAddPress, it will be called instead of internal navigation.
 */

function SplitGroupCard({
  data,
  currentTheme,
  isDark,
  onPress,
}: {
  data: SplitGroup;
  currentTheme: ThemeType;
  isDark: boolean;
  onPress: () => void;
}) {
  const { groupName, createdBy, groupExpenses } = data;
  const glassBgColor = (currentTheme as any).glassCard?.baseBg ?? "#FFFFFF";

  const cardStyle = {
    backgroundColor: isDark ? `${glassBgColor}0A` : `${glassBgColor}B3`,
    borderColor: isDark ? `${glassBgColor}0F` : `${glassBgColor}99`,
    borderWidth: 1,
    minWidth: 192,
  };

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      className="mr-3 rounded-xl p-3"
      style={cardStyle}
      accessibilityRole="button"
      accessibilityLabel={`Open ${groupName}`}
    >
      <Text
        numberOfLines={1}
        className="text-lg font-semibold"
        style={{ color: currentTheme.text }}
      >
        🧑‍🤝‍🧑 {groupName}
      </Text>

      <View className="my-2">
        <Text className="text-sm font-medium" style={{ color: currentTheme.subtleText }}>
          Created by: {createdBy}
        </Text>
      </View>

      <View className="mt-1">
        <Text className="text-xl font-bold" style={{ color: currentTheme.primary }}>
          {formatCurrency(groupExpenses)}
        </Text>
      </View>
    </Pressable>
  );
}

export default function SplitCard({
  currentTheme,
  isDark,
  carouselId,
  onChildTouchStart,
  onChildTouchEnd,
  isActiveCarousel = true,
  onAddPress,
}: SplitCardProps) {
  const router = useRouter();

  const glassBgColor = (currentTheme as any).glassCard?.baseBg ?? "#FFFFFF";

  const glassStyle = {
    backgroundColor: isDark ? `${glassBgColor}0A` : `${glassBgColor}B3`,
    borderColor: isDark ? `${glassBgColor}0F` : `${glassBgColor}99`,
    borderWidth: isDark ? 0.5 : 0,
  };

  const gradientStart =
    (currentTheme as any).gradientStart ??
    currentTheme.buttonBackground ??
    currentTheme.danger;
  const gradientEnd =
    (currentTheme as any).gradientEnd ??
    (currentTheme as any).buttonBackgroundSecondary ??
    currentTheme.success;

  const splitGroups: SplitGroup[] = [
    {
      groupID: "g-001",
      groupName: "Europe Trip 2024",
      createdBy: "Alok",
      groupExpenses: 145000.5,
    },
    {
      groupID: "g-002",
      groupName: "Housemates Rent & Bills",
      createdBy: "Priya",
      groupExpenses: 45000.0,
    },
    {
      groupID: "g-003",
      groupName: "Weekend Party Supplies",
      createdBy: "Rajat",
      groupExpenses: 3200.75,
    },
    {
      groupID: "g-004",
      groupName: "Office Lunch Club",
      createdBy: "Meera",
      groupExpenses: 1200.0,
    },
    {
      groupID: "g-005",
      groupName: "Himalayan Trekking",
      createdBy: "Vikram",
      groupExpenses: 65000.0,
    },
  ];

  const handleAddInternal = (e?: GestureResponderEvent) => {
    // if parent intercepted, call it; else navigate
    if (onAddPress) {
      onAddPress(e);
      return;
    }
    // navigate to add page
    // router.push("/addGroup" as any);
    router.push("/Pages/ComingSoonScreen" as any);
  };

  const handleGroupPress = (groupId: string) => {
    // navigate to /groups/<groupID>
    // if you prefer query param: router.push(`/groups?groupId=${groupId}`)
    
    // router.push(`/groups/${groupId}` as any);
     router.push("/Pages/ComingSoonScreen" as any);
  };

  return (
    <View className="px-5">
      <View className="relative mb-4 rounded-3xl p-4" style={glassStyle} pointerEvents="box-none">
        <Text className="mb-4 text-2xl font-bold" style={{ color: currentTheme.text }}>
          Split Expenses 🤝
        </Text>

        <ScrollView
          horizontal
          nestedScrollEnabled={true}
          scrollEnabled={isActiveCarousel}
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          contentContainerStyle={{ paddingRight: 10, alignItems: "center" }}
          style={{ paddingVertical: 6 }}
          onTouchStart={() => onChildTouchStart && onChildTouchStart()}
          onTouchEnd={() => onChildTouchEnd && onChildTouchEnd()}
        >
          {splitGroups.map((group) => (
            <SplitGroupCard
              key={group.groupID}
              data={group}
              currentTheme={currentTheme}
              isDark={isDark}
              onPress={() => handleGroupPress(group.groupID)}
            />
          ))}
        </ScrollView>

        <Pressable
          onPress={handleAddInternal}
          hitSlop={16}
          accessibilityRole="button"
          accessibilityLabel="Add new split group"
          className="absolute bottom-4 right-4 h-14 w-14 overflow-hidden rounded-full shadow-lg"
          style={{ zIndex: 50 }}
        >
          <LinearGradient
            colors={[gradientStart ?? currentTheme.buttonBackground, gradientEnd ?? currentTheme.success]}
            start={[0, 0]}
            end={[1, 1]}
            className="flex-1 items-center justify-center rounded-full"
          >
            <Text className="text-2xl font-extrabold text-white">＋</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}


