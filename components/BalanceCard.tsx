// components/BalanceCard.tsx
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Colors } from "../theme/colors";
import { supabase } from "../supabaseClient";
import {
  getMonthlySummaryForUser,
  getPersonalGroupByUserId,
} from "../lib/expensesApi";

type ThemeType = typeof Colors.light;

interface BalanceCardProps {
  currentTheme: ThemeType;
  isDark: boolean;
  isLoggedIn?: boolean;
  user?: { id?: string; name?: string | null; email?: string | null } | null;
  refreshKey?: number;
}

interface SpendGoal {
  title: string;
  icon: string;
  amount: number;
  limit: number;
  type: "spend" | "savings";
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

function SpendGoalCard({
  data,
  currentTheme,
  isDark,
}: {
  data: SpendGoal;
  currentTheme: ThemeType;
  isDark: boolean;
}) {
  const { title, icon, amount, limit, type } = data;
  const glassBgColor = currentTheme.glassCard.baseBg;

  const progressRatio = limit > 0 ? amount / limit : 0;
  const isOverLimit = type === "spend" ? amount > limit : amount < 0;

  let progressColor = currentTheme.success;
  if (type === "spend") {
    if (progressRatio >= 1) {
      progressColor = currentTheme.danger;
    } else if (progressRatio >= 0.75) {
      progressColor = currentTheme.warning;
    } else {
      progressColor = currentTheme.success;
    }
  } else if (type === "savings") {
    progressColor = amount < 0 ? currentTheme.danger : currentTheme.success;
  }

  let displayPercentage = Math.min(progressRatio * 100, 100);
  displayPercentage = Math.max(displayPercentage, 0);

  const cardStyle = {
    backgroundColor: isDark ? `${glassBgColor}0A` : `${glassBgColor}B3`,
    borderColor: isDark ? `${glassBgColor}0F` : `${glassBgColor}99`,
    borderWidth: 1,
  };

  const amountDisplay = formatCurrency(amount);

  const statusMessage = isOverLimit
    ? type === "spend"
      ? "Limit Exceeded!"
      : "Negative Balance!"
    : type === "spend"
      ? "Remaining: " + formatCurrency(limit - amount)
      : "Goal Status";

  const statusColor = isOverLimit ? currentTheme.danger : currentTheme.text;

  return (
    <View className="relative mr-3 w-40 rounded-xl p-3" style={cardStyle}>
      <Text
        className="text-lg font-semibold"
        style={{ color: currentTheme.text }}
      >
        {icon} {title}
      </Text>

      <View className="my-2">
        <Text
          className="text-2xl font-bold"
          style={{
            color:
              isOverLimit && type === "spend"
                ? currentTheme.danger
                : amount < 0 && type === "savings"
                  ? currentTheme.danger
                  : currentTheme.text,
          }}
        >
          {amountDisplay}
        </Text>
      </View>

      <View className="h-2 w-full overflow-hidden rounded-full bg-gray-300">
        <View
          className="h-full rounded-full"
          style={{
            width: `${displayPercentage}%`,
            backgroundColor: progressColor,
          }}
        />
      </View>

      <Text className="mt-1 text-xs font-medium" style={{ color: statusColor }}>
        {statusMessage}
      </Text>
    </View>
  );
}

export default function BalanceCard({
  currentTheme,
  isDark,
  isLoggedIn,
  user,
  refreshKey,
}: BalanceCardProps) {
  const router = useRouter();

  const glassBgColor = currentTheme.glassCard.baseBg;
  const glassStyle = {
    backgroundColor: isDark ? `${glassBgColor}0A` : `${glassBgColor}B3`,
    borderColor: isDark ? `${glassBgColor}0F` : `${glassBgColor}99`,
    borderWidth: isDark ? 0.5 : 0,
  };

  const [spendGoals, setSpendGoals] = useState<SpendGoal[]>([]);
  const [groupId, setGroupId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ✅ Hooks must always run – handle "no user" inside the effect
  useEffect(() => {
    const loadData = async () => {
      if (!isLoggedIn || !user?.id) {
        setSpendGoals([]);
        setGroupId(null);
        setError(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // 1. Get personal group
        const group = await getPersonalGroupByUserId(user.id as string);
        if (!group) {
          setSpendGoals([]);
          setGroupId(null);
          return;
        }
        setGroupId(group.id);

        const dailyLimit = Number(group.daily_limit ?? 0);

        // 2. Monthly summary
        const monthlySummary = await getMonthlySummaryForUser(
          user.id as string,
        );
        const monthSpent = monthlySummary?.monthSpent ?? 0;
        const monthlyLimit =
          monthlySummary?.monthlyLimit ?? Number(group.monthly_limit ?? 0);
        const savings = monthlyLimit - monthSpent;

        // 3. Today's spend
        const now = new Date();
        const startOfDay = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          0,
          0,
          0,
          0,
        );
        const startOfNextDay = new Date(startOfDay);
        startOfNextDay.setDate(startOfNextDay.getDate() + 1);

        const { data: todayRows, error: todayError } = await supabase
          .from("expenses")
          .select("amount")
          .eq("group_id", group.id)
          .gte("created_at", startOfDay.toISOString())
          .lt("created_at", startOfNextDay.toISOString());

        if (todayError) throw todayError;

        const todaySpent = (todayRows ?? []).reduce(
          (sum, row: any) => sum + Number(row.amount || 0),
          0,
        );

        const goals: SpendGoal[] = [
          {
            title: "Today's",
            icon: "☀️",
            amount: todaySpent,
            limit: dailyLimit,
            type: "spend",
          },
          {
            title: "This Month",
            icon: "💸",
            amount: monthSpent,
            limit: monthlyLimit,
            type: "spend",
          },
          {
            title: "Savings",
            icon: "🏦",
            amount: savings,
            limit: monthlyLimit,
            type: "savings",
          },
        ];

        setSpendGoals(goals);
      } catch (err: any) {
        console.warn("BalanceCard loadData error:", err?.message ?? err);
        setError("Could not load spend analysis");
        setSpendGoals([]);
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, [isLoggedIn, user?.id, refreshKey]);

  // ✅ Early return AFTER hooks
  if (!isLoggedIn || !user?.id) {
    return null;
  }

  const handleActivityPress = () => {
    if (!groupId) return;
    router.push({
      pathname: "/Pages/ActivityScreen",
      params: { groupId },
    } as any);
  };

  return (
    <View className="px-5">
      <View className="mb-4 rounded-3xl p-4" style={glassStyle}>
        <View className="mb-4 flex-row items-center justify-between">
          <Text
            className="text-2xl font-bold"
            style={{ color: currentTheme.text }}
          >
            Spend Analysis 📊
          </Text>

          {groupId && (
            <Pressable
              onPress={handleActivityPress}
              style={{
                alignSelf: "flex-start",
                paddingVertical: 6,
                paddingHorizontal: 14,
                borderRadius: 999,

                // Glass background (same as Save button)
                backgroundColor: isDark
                  ? `${currentTheme.glassCard.baseBg}1A`
                  : `${currentTheme.glassCard.baseBg}CC`,
                borderColor: isDark
                  ? `${currentTheme.glassCard.baseBg}2F`
                  : `${currentTheme.glassCard.baseBg}99`,
                borderWidth: 1,
              }}
            >
              <Text
                className="text-xs"
                style={{ color: currentTheme.subtleText ?? "#aaa" }}
              >
                View activity 🔔
              </Text>
            </Pressable>
          )}
        </View>

        {loading ? (
          <Text style={{ color: currentTheme.text, fontSize: 14 }}>
            Loading...
          </Text>
        ) : error ? (
          <Text style={{ color: currentTheme.danger, fontSize: 14 }}>
            {error}
          </Text>
        ) : spendGoals.length === 0 ? (
          <Text style={{ color: currentTheme.text, fontSize: 14 }}>
            No data yet. Add your first expense!
          </Text>
        ) : (
          <Pressable onPress={handleActivityPress}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              directionalLockEnabled
              className="flex-row"
              contentContainerStyle={{
                flexDirection: "row",
                paddingRight: 0,
              }}
            >
              {spendGoals.map((goal, index) => (
                <SpendGoalCard
                  key={index}
                  data={goal}
                  currentTheme={currentTheme}
                  isDark={isDark}
                />
              ))}
            </ScrollView>
          </Pressable>
        )}
      </View>
    </View>
  );
}
