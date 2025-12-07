// lib/expensesApi.ts
import { supabase } from "../supabaseClient";

export type Group = {
  id: string;
  user_id: string;
  name: string | null;
  daily_limit: number | null;
  monthly_limit: number | null;
  total_group_expense: number | null;
  created_at: string;
  updated_at: string;
};

export type Expense = {
  id: string;
  group_id: string;
  user_id: string;
  amount: number;
  category: string | null;
  note?: string | null; // 👈 optional, if you have a 'note' column
  created_at: string;
  updated_at: string;
};

export type MonthlySummary = {
  groupId: string;
  monthSpent: number;
  monthlyLimit: number;
  remaining: number;
};

/**
 * Get the "personal" group for a user (we assume exactly one group per user now)
 */
export const getPersonalGroupByUserId = async (userId: string) => {
  const { data, error } = await supabase
    .from("groups")
    .select("*")
    .eq("user_id", userId)
    .eq("is_personal", true) // ⬅️ use the flag
    .maybeSingle<Group>();

  if (error) throw error;
  return data;
};

/**
 * Get this month's spending vs limit for the user's personal group
 */
export const getMonthlySummaryForUser = async (
  userId: string
): Promise<MonthlySummary | null> => {
  const group = await getPersonalGroupByUserId(userId);
  if (!group) return null;

  const monthlyLimit = Number(group.monthly_limit ?? 0);

  // current month range
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const { data: expenses, error } = await supabase
    .from("expenses")
    .select("amount")
    .eq("group_id", group.id)
    .gte("created_at", firstDay.toISOString())
    .lt("created_at", nextMonth.toISOString());

  if (error) throw error;

  const monthSpent = (expenses ?? []).reduce(
    (sum, row: any) => sum + Number(row.amount || 0),
    0
  );
  const remaining = monthlyLimit - monthSpent;

  return {
    groupId: group.id,
    monthSpent,
    monthlyLimit,
    remaining,
  };
};

/**
 * Add a new expense
 */
export const addExpense = async (params: {
  userId: string;
  groupId: string;
  amount: number;
  category?: string;
  note?: string;
}) => {
  const { userId, groupId, amount, category, note } = params;

  const { data, error } = await supabase
    .from("expenses")
    .insert({
      group_id: groupId,
      user_id: userId,
      amount,
      category: category ?? null,
      note: note ?? null,
    })
    .select()
    .single<Expense>();

  if (error) throw error;

  // Optionally: update total_group_expense in groups table
  try {
    const { error: groupError } = await supabase.rpc("increment_group_total", {
      p_group_id: groupId,
      p_amount: amount,
    });

    if (groupError)
      console.warn("increment_group_total error:", groupError.message);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err) {
    // Fallback: manually read + update group's total_group_expense
    try {
      const { data: group, error: fetchError } = await supabase
        .from("groups")
        .select("total_group_expense")
        .eq("id", groupId)
        .single<{ total_group_expense: number | null }>();

      if (fetchError) {
        console.warn(
          "Failed to fetch group for total_group_expense:",
          fetchError.message
        );
        return data;
      }

      const currentTotal = Number(group?.total_group_expense ?? 0);
      const newTotal = currentTotal + Number(amount);

      const { error: updateError } = await supabase
        .from("groups")
        .update({ total_group_expense: newTotal })
        .eq("id", groupId);

      if (updateError) {
        console.warn(
          "Failed to update total_group_expense:",
          updateError.message
        );
      }
    } catch (innerErr: any) {
      console.warn("Fallback total_group_expense update failed:", innerErr);
    }
  }

  return data;
};


/**
 * Fetch all expenses for a group (for the Activity screen)
 */
export const fetchExpensesForGroup = async (groupId: string) => {
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Expense[];
};

/**
 * Fetch a single expense by id (for edit screen)
 */
export const fetchExpenseById = async (expenseId: string) => {
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .eq("id", expenseId)
    .maybeSingle<Expense>();

  if (error) throw error;
  return data;
};

/**
 * Update an existing expense
 */
export const updateExpense = async (params: {
  expenseId: string;
  amount: number;
  category?: string;
  note?: string;
}) => {
  const { expenseId, amount, category, note } = params;

  // Get existing expense to compute difference for group total
  const { data: oldExpense, error: fetchError } = await supabase
    .from("expenses")
    .select("*")
    .eq("id", expenseId)
    .single<Expense>();

  if (fetchError) throw fetchError;
  if (!oldExpense) throw new Error("Expense not found");

  const oldAmount = Number(oldExpense.amount || 0);
  const diff = amount - oldAmount;

  const { data, error } = await supabase
    .from("expenses")
    .update({
      amount,
      category: category ?? null,
      note: note ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", expenseId)
    .select()
    .single<Expense>();

  if (error) throw error;

  // Update group total by the difference
  try {
    const { error: groupError } = await supabase.rpc("increment_group_total", {
      p_group_id: oldExpense.group_id,
      p_amount: diff,
    });
    if (groupError)
      console.warn("increment_group_total (update) error:", groupError.message);
  } catch (err) {
    console.warn("Failed to call increment_group_total on update:", err);
  }

  return data;
};

/**
 * Delete an expense
 */
export const deleteExpense = async (expenseId: string) => {
  // Fetch first to know amount & group_id
  const { data: expense, error: fetchError } = await supabase
    .from("expenses")
    .select("*")
    .eq("id", expenseId)
    .single<Expense>();

  if (fetchError) throw fetchError;
  if (!expense) throw new Error("Expense not found");

  const amount = Number(expense.amount || 0);

  const { error } = await supabase
    .from("expenses")
    .delete()
    .eq("id", expenseId);

  if (error) throw error;

  // Decrement group total
  try {
    const { error: groupError } = await supabase.rpc("increment_group_total", {
      p_group_id: expense.group_id,
      p_amount: -amount,
    });
    if (groupError)
      console.warn("increment_group_total (delete) error:", groupError.message);
  } catch (err) {
    console.warn("Failed to call increment_group_total on delete:", err);
  }

  return true;
};

/**
 * Update daily & monthly limits for the user's personal group
 */
export const updatePersonalGroupLimits = async (params: {
  userId: string;
  dailyLimit: number;
  monthlyLimit: number;
}) => {
  const { userId, dailyLimit, monthlyLimit } = params;

  // 1. Find the personal group
  const group = await getPersonalGroupByUserId(userId);
  if (!group) {
    throw new Error("Personal group not found for this user");
  }

  // 2. Update limits
  const { error } = await supabase
    .from("groups")
    .update({
      daily_limit: dailyLimit,
      monthly_limit: monthlyLimit,
      updated_at: new Date().toISOString(),
    })
    .eq("id", group.id);

  if (error) throw error;

  return {
    groupId: group.id,
    dailyLimit,
    monthlyLimit,
  };
};

/**
 * Fetch expenses for a group with optional filters
 * - categories: multi-select
 * - startDate / endDate: inclusive by day (00:00 → 23:59:59.999)
 */
export const fetchExpensesForGroupWithFilters = async (params: {
  groupId: string;
  categories?: string[];
  startDate?: Date;
  endDate?: Date;
}) => {
  const { groupId, categories, startDate, endDate } = params;

  let query = supabase
    .from("expenses")
    .select("*")
    .eq("group_id", groupId);

  if (categories && categories.length > 0) {
    query = query.in("category", categories);
  }

  if (startDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0); // start of day
    query = query.gte("created_at", start.toISOString());
  }

  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999); // end of day
    query = query.lte("created_at", end.toISOString());
  }

  query = query.order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) throw error;
  return data as Expense[];
};



