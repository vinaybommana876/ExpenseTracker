// app/Pages/ActivityScreen.tsx
import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";

import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import BottomNav from "../../components/BottomNav";
import {
  fetchExpensesForGroupWithFilters,
  deleteExpense,
  type Expense,
} from "../../lib/expensesApi";
import { CustomHeader } from "../../components/CustomHeader";
import { useRefreshableScreen } from "../../hooks/useRefreshableScreen";

type ThemeType = typeof Colors.light;

const categoriesFilter = [
  "All",
  "Food",
  "Travel",
  "Shopping",
  "Entertainment",
  "Bills",
  "Groceries",
  "Other",
];

const ActivityScreen: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ groupId?: string }>();
  const groupId = params.groupId as string | undefined;

  const { isDark, toggleTheme } = useTheme();
  const currentTheme: ThemeType = isDark ? Colors.dark : Colors.light;

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState<string | null>(null);

  // 🔽 Filter states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // 🔁 Load expenses with filters
  const loadExpenses = useCallback(async () => {
    if (!groupId) return;
    try {
      setError(null);

      const data = await fetchExpensesForGroupWithFilters({
        groupId,
        categories:
          selectedCategories.length > 0 ? selectedCategories : undefined,
        startDate: startDate ?? undefined,
        endDate: endDate ?? undefined,
      });

      setExpenses(data);
    } catch (err: any) {
      console.warn("Failed to fetch expenses:", err?.message ?? err);
      setError("Could not load expenses");
    }
  }, [groupId, selectedCategories, startDate, endDate]);

  const { refreshing, onRefresh, initialLoading } =
    useRefreshableScreen(loadExpenses);

  const handleEdit = (expense: Expense) => {
    if (!groupId) return;
    router.push({
      pathname: "/Pages/AddExpenseScreen",
      params: { groupId, expenseId: expense.id },
    } as any);
  };

  const handleDelete = (expense: Expense) => {
    Alert.alert(
      "Delete expense",
      "Are you sure you want to delete this expense?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteExpense(expense.id);
              setExpenses((prev) =>
                prev.filter((item) => item.id !== expense.id),
              );
            } catch (err: any) {
              console.warn("Failed to delete expense:", err?.message ?? err);
              Alert.alert(
                "Error",
                "Could not delete expense. Please try again.",
              );
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: Expense }) => {
    const date = new Date(item.created_at);
    const formattedDate = date.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    return (
      <View
        style={{
          marginBottom: 12,
          borderRadius: 16,
          paddingHorizontal: 14,
          paddingVertical: 12,
          backgroundColor: isDark
            ? `${currentTheme.glassCard.baseBg}1A`
            : `${currentTheme.glassCard.baseBg}CC`,
          borderColor: isDark
            ? `${currentTheme.glassCard.baseBg}2F`
            : `${currentTheme.glassCard.baseBg}99`,
          borderWidth: 1,
        }}
      >
        {/* Main row */}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View>
            <Text
              style={{
                color: currentTheme.text,
                fontSize: 18,
                fontWeight: "600",
              }}
            >
              ₹{Number(item.amount).toFixed(0)}
            </Text>
            <Text
              style={{
                color: currentTheme.subtleText,
                fontSize: 12,
                marginTop: 4,
              }}
            >
              {item.category || "Uncategorized"}
            </Text>
            {item.note ? (
              <Text
                style={{
                  color: currentTheme.subtleText,
                  fontSize: 11,
                  marginTop: 4,
                }}
                numberOfLines={1}
              >
                {item.note}
              </Text>
            ) : null}
          </View>
          <Text
            style={{
              color: currentTheme.subtleText,
              fontSize: 12,
              alignSelf: "flex-start",
            }}
          >
            {formattedDate}
          </Text>
        </View>

        {/* Action buttons */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "flex-end",
            marginTop: 10,
          }}
        >
          <TouchableOpacity
            onPress={() => handleEdit(item)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 999,
              backgroundColor: isDark
                ? `${currentTheme.glassCard.baseBg}33`
                : `${currentTheme.glassCard.baseBg}EE`,
              marginRight: 8,
            }}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={currentTheme.primary}
              style={{ marginRight: 4 }}
            />
            <Text
              style={{
                color: currentTheme.primary,
                fontSize: 12,
                fontWeight: "500",
              }}
            >
              Edit
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleDelete(item)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 999,
              backgroundColor: isDark
                ? `${currentTheme.glassCard.baseBg}33`
                : `${currentTheme.glassCard.baseBg}EE`,
            }}
          >
            <Ionicons
              name="trash-outline"
              size={16}
              color={currentTheme.danger}
              style={{ marginRight: 4 }}
            />
            <Text
              style={{
                color: currentTheme.danger,
                fontSize: 12,
                fontWeight: "500",
              }}
            >
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const handleAddInternal = () => {
    if (!groupId) return;
    router.push({
      pathname: "/Pages/AddExpenseScreen",
      params: { groupId },
    } as any);
  };

  const gradientStart =
    (currentTheme as any).gradientStart ??
    currentTheme.buttonBackground ??
    currentTheme.danger;
  const gradientEnd =
    (currentTheme as any).gradientEnd ??
    (currentTheme as any).buttonBackgroundSecondary ??
    currentTheme.success;

  // 💰 Total of currently loaded (filtered-by-API) expenses
  const totalAmount = useMemo(
    () =>
      expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses],
  );

  const formatDateShort = (d: Date | null) =>
    d
      ? d.toLocaleDateString(undefined, {
          day: "2-digit",
          month: "short",
          year: "2-digit",
        })
      : "--";

  const isAllActive = selectedCategories.length === 0;

  const handleToggleCategory = (cat: string) => {
    if (cat === "All") {
      setSelectedCategories([]);
      return;
    }

    setSelectedCategories((prev) => {
      if (prev.includes(cat)) {
        // Remove
        return prev.filter((c) => c !== cat);
      }
      // Add
      return [...prev, cat];
    });
  };

  const handleClearFilters = () => {
    setSelectedCategories([]);
    setStartDate(null);
    setEndDate(null);
  };

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={[currentTheme.gradient.start, currentTheme.gradient.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Content */}
      <View
        style={{
          flex: 1,
          paddingBottom: 120,
        }}
      >
        <CustomHeader
          currentTheme={currentTheme}
          router={router}
          title="Activity"
          showBackButton
          rightIconName="time"
          onRightPress={() => console.log("More Options Pressed")}
        />

        {/* 🔍 Filters */}
        <View
          style={{
            paddingHorizontal: 24,
            paddingTop: 8,
            paddingBottom: 8,
          }}
        >
          <Text
            style={{
              color: currentTheme.subtleText,
              fontSize: 12,
              marginBottom: 6,
            }}
          >
            Filters
          </Text>

          {/* Category filter */}
          <View
            style={{
              flexDirection: "row",
              marginBottom: 8,
              flexWrap: "wrap",
            }}
          >
            {categoriesFilter.map((cat) => {
              const active =
                cat === "All"
                  ? isAllActive
                  : selectedCategories.includes(cat);

              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => handleToggleCategory(cat)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                    marginRight: 8,
                    marginBottom: 6,
                    borderWidth: 1,
                    borderColor: active
                      ? currentTheme.primary
                      : `${currentTheme.glassCard.baseBg}66`,
                    backgroundColor: active
                      ? `${currentTheme.primary}33`
                      : isDark
                      ? `${currentTheme.glassCard.baseBg}33`
                      : `${currentTheme.glassCard.baseBg}AA`,
                  }}
                >
                  <Text
                    style={{
                      color: active ? currentTheme.primary : currentTheme.text,
                      fontSize: 12,
                      fontWeight: active ? "600" : "400",
                    }}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Date range filter */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
              width: "75%",
            }}
          >
            <TouchableOpacity
              onPress={() => setShowStartPicker(true)}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: `${currentTheme.glassCard.baseBg}99`,
                marginRight: 8,
                backgroundColor: isDark
                  ? `${currentTheme.glassCard.baseBg}33`
                  : `${currentTheme.glassCard.baseBg}B3`,
              }}
            >
              <Ionicons
                name="calendar-outline"
                size={16}
                color={currentTheme.subtleText}
                style={{ marginRight: 6 }}
              />
              <Text
                style={{
                  color: currentTheme.text,
                  fontSize: 12,
                }}
              >
                From: {formatDateShort(startDate)}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowEndPicker(true)}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: `${currentTheme.glassCard.baseBg}99`,
                backgroundColor: isDark
                  ? `${currentTheme.glassCard.baseBg}33`
                  : `${currentTheme.glassCard.baseBg}B3`,
              }}
            >
              <Ionicons
                name="calendar-outline"
                size={16}
                color={currentTheme.subtleText}
                style={{ marginRight: 6 }}
              />
              <Text
                style={{
                  color: currentTheme.text,
                  fontSize: 12,
                }}
              >
                To: {formatDateShort(endDate)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Clear filters + total */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity onPress={handleClearFilters}>
              <Text
                style={{
                  color: currentTheme.subtleText,
                  fontSize: 11,
                  textDecorationLine: "underline",
                }}
              >
                Clear filters
              </Text>
            </TouchableOpacity>

            {/* 💰 Total display */}
            <Text
              style={{
                color: currentTheme.text,
                fontSize: 13,
                fontWeight: "600",
              }}
            >
              Total: ₹{totalAmount.toFixed(0)}
            </Text>
          </View>
        </View>

        {/* Date pickers (native) */}
        {showStartPicker && (
          <DateTimePicker
            value={startDate ?? new Date()}
            mode="date"
            display="default"
            onChange={(_, selected) => {
              setShowStartPicker(false);
              if (selected) setStartDate(selected);
            }}
          />
        )}
        {showEndPicker && (
          <DateTimePicker
            value={endDate ?? new Date()}
            mode="date"
            display="default"
            onChange={(_, selected) => {
              setShowEndPicker(false);
              if (selected) setEndDate(selected);
            }}
          />
        )}

        {initialLoading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingTop: 40,
            }}
          >
            <ActivityIndicator size="large" color={currentTheme.primary} />
            <Text
              style={{
                color: currentTheme.text,
                marginTop: 8,
                fontSize: 14,
              }}
            >
              Loading expenses...
            </Text>
          </View>
        ) : (
          <FlatList
            data={expenses}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              paddingHorizontal: 24,
              paddingBottom: 80,
              paddingTop: 10,
            }}
            ListEmptyComponent={
              <Text
                style={{
                  marginTop: 16,
                  textAlign: "center",
                  color: currentTheme.text,
                  fontSize: 14,
                }}
              >
                {error ??
                  "No expenses for this filter. Try changing category or dates."}
              </Text>
            }
            renderItem={renderItem}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={currentTheme.text}
              />
            }
          />
        )}
      </View>

      {/* Floating Add button */}
      <TouchableOpacity
        onPress={handleAddInternal}
        hitSlop={16}
        accessibilityRole="button"
        accessibilityLabel="Add new expense"
        style={{
          position: "absolute",
          bottom: 150,
          right: 30,
          width: 56,
          height: 56,
          borderRadius: 999,
          overflow: "hidden",
          elevation: 6,
          shadowColor: "#000",
          shadowOpacity: 0.3,
          shadowOffset: { width: 0, height: 4 },
          shadowRadius: 6,
          zIndex: 50,
        }}
      >
        <LinearGradient
          colors={[gradientStart, gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            flex: 1,
            borderRadius: 999,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: currentTheme.text,
              fontSize: 28,
              fontWeight: "900",
              marginTop: -2,
            }}
          >
            ＋
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* Bottom nav */}
      <View style={{ position: "absolute", bottom: 0, width: "100%" }}>
        <SafeAreaProvider>
          <BottomNav isDark={isDark} toggleTheme={toggleTheme} />
        </SafeAreaProvider>
      </View>
    </View>
  );
};

export default ActivityScreen;
