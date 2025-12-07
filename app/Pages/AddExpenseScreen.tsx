// app/Pages/AddExpenseScreen.tsx
import React, { useState, useEffect } from "react";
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
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Picker } from "@react-native-picker/picker";

import { useTheme } from "../../theme/ThemeProvider";
import { Colors } from "../../theme/colors";
import { useAuth } from "../../hooks/useAuth";
import {
  addExpense,
  fetchExpenseById,
  updateExpense,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  type Expense,
} from "../../lib/expensesApi";
import { CustomHeader } from "../../components/CustomHeader";
import BottomNav from "../../components/BottomNav";
import { SafeAreaView } from "react-native-safe-area-context";

type ThemeType = typeof Colors.light;

const categories = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Groceries",
  "Other",
];

const AddExpenseScreen: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{
    groupId?: string;
    expenseId?: string;
  }>();
  const groupId = params.groupId as string | undefined;
  const expenseId = params.expenseId as string | undefined;

  const { isDark, toggleTheme } = useTheme();
  const currentTheme: ThemeType = isDark ? Colors.dark : Colors.light;
  const { user } = useAuth();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("Food");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const [initialLoaded, setInitialLoaded] = useState(false);

  const textColor = currentTheme.text;
  const isEditMode = !!expenseId;

  // Load existing expense if editing
  useEffect(() => {
    const loadExpense = async () => {
      if (!expenseId) {
        setInitialLoaded(true);
        return;
      }
      try {
        const expense = await fetchExpenseById(expenseId);
        if (!expense) {
          Alert.alert("Error", "Expense not found.");
          router.back();
          return;
        }
        setAmount(String(expense.amount));
        if (expense.category) setCategory(expense.category);
        if (expense.note) setNote(expense.note);
      } catch (err: any) {
        console.warn("Failed to load expense:", err?.message ?? err);
        Alert.alert("Error", "Could not load expense.");
        router.back();
      } finally {
        setInitialLoaded(true);
      }
    };

    loadExpense();
  }, [expenseId, router]);

  const handleSave = async () => {
    const numericAmount = Number(amount);
    if (!groupId && !isEditMode) {
      Alert.alert("Error", "Missing group. Please try again.");
      return;
    }
    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert("Invalid amount", "Enter a valid positive amount.");
      return;
    }

    try {
      setLoading(true);

      if (isEditMode && expenseId) {
        await updateExpense({
          expenseId,
          amount: numericAmount,
          category,
          note,
        });
      } else {
        if (!user?.id) {
          Alert.alert("Error", "Missing user. Please try again.");
          return;
        }
        await addExpense({
          userId: user.id,
          groupId: groupId!,
          amount: numericAmount,
          category,
          note,
        });
      }

      router.back();
    } catch (err: any) {
      console.warn(
        isEditMode ? "Failed to update expense:" : "Failed to add expense:",
        err?.message ?? err,
      );
      Alert.alert(
        "Error",
        isEditMode
          ? "Could not update expense. Please try again."
          : "Could not add expense. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!initialLoaded && isEditMode) {
    // Simple loading state while fetching existing expense
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: currentTheme.text }}>Loading expense...</Text>
      </View>
    );
  }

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
        keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0} // adjust if header overlaps
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: 40,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <CustomHeader
            currentTheme={currentTheme}
            router={router}
            title={isEditMode ? "Edit Expense" : "Add Expense"}
            showBackButton
            rightIconName={isEditMode ? "create" : "add-circle"}
            onRightPress={() => console.log("More Options Pressed")}
          />

          {/* Form body */}
          <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
            {/* Amount card */}
            <View
              style={{
                marginBottom: 16,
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
              <Text
                style={{
                  color: currentTheme.subtleText,
                  fontSize: 13,
                  marginBottom: 6,
                }}
              >
                Amount (₹)
              </Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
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

            {/* Category card */}
            <View
              style={{
                marginBottom: 16,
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
              <Text
                style={{
                  color: currentTheme.subtleText,
                  fontSize: 13,
                }}
              >
                Category
              </Text>
              <View
                style={{
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <Picker
                  selectedValue={category}
                  onValueChange={(value) => setCategory(value)}
                  dropdownIconColor={textColor}
                  style={{
                    color: textColor,
                    backgroundColor: "transparent",
                    height: 60,
                  }}
                >
                  {categories.map((cat) => (
                    <Picker.Item key={cat} label={cat} value={cat} />
                  ))}
                </Picker>
              </View>
            </View>

            {/* Optional note card */}
            <View
              style={{
                marginBottom: 24,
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
              <Text
                style={{
                  color: currentTheme.subtleText,
                  fontSize: 13,
                  marginBottom: 6,
                }}
              >
                Note (optional)
              </Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="Eg. Dinner with friends"
                placeholderTextColor={currentTheme.subtleText}
                style={{
                  color: textColor,
                  fontSize: 14,
                }}
              />
            </View>

            {/* Save button */}
            <TouchableOpacity
              onPress={handleSave}
              disabled={loading}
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

                opacity: loading ? 0.7 : 1,
              }}
            >
              <Text
                style={{
                  color: currentTheme.text,
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                {loading
                  ? isEditMode
                    ? "Saving..."
                    : "Adding..."
                  : isEditMode
                    ? "Save Changes"
                    : "Add Expense"}
              </Text>
            </TouchableOpacity>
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

export default AddExpenseScreen;
