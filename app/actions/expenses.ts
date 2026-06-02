'use server'

import { db } from '@/lib/db'
import {
  expenses,
  categories,
  tags,
  expenseTags,
  budgets,
  recurringExpenses,
  expenseLogs,
} from '@/lib/db/schema'
import { and, eq, desc, gte, lte, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

// Mock userId - in production would come from session
const getMockUserId = () => 'user-single'

// Create Expense
export async function createExpense(data: {
  description: string
  amount: number
  categoryId: number
  date: Date
  tagIds?: number[]
}) {
  const userId = getMockUserId()

  try {
    // Validate input
    if (!data.description || !data.amount || !data.categoryId || !data.date) {
      throw new Error('Missing required fields')
    }

    if (data.amount <= 0) {
      throw new Error('Amount must be greater than 0')
    }

    const [expense] = await db
      .insert(expenses)
      .values({
        userId,
        description: data.description,
        amount: data.amount.toString(),
        categoryId: data.categoryId,
        date: data.date,
      })
      .returning()

    if (data.tagIds && data.tagIds.length > 0) {
      await db.insert(expenseTags).values(
        data.tagIds.map((tagId) => ({
          expenseId: expense.id,
          tagId,
        }))
      )
    }

    revalidatePath('/')
    return expense
  } catch (error) {
    console.error('[v0] Error creating expense:', error)
    throw error
  }
}

// Get All Expenses
export async function getExpenses(filters?: {
  startDate?: Date
  endDate?: Date
  categoryId?: number
  tagId?: number
}) {
  const userId = getMockUserId()

  let query = db
    .select({
      expense: expenses,
      category: categories,
    })
    .from(expenses)
    .leftJoin(categories, eq(expenses.categoryId, categories.id))
    .where(eq(expenses.userId, userId))

  if (filters?.startDate) {
    query = query.where(gte(expenses.date, filters.startDate))
  }
  if (filters?.endDate) {
    query = query.where(lte(expenses.date, filters.endDate))
  }
  if (filters?.categoryId) {
    query = query.where(eq(expenses.categoryId, filters.categoryId))
  }

  return query.orderBy(desc(expenses.date))
}

// Get Expense by ID
export async function getExpenseById(id: number) {
  const userId = getMockUserId()

  return db
    .select()
    .from(expenses)
    .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
    .limit(1)
}

// Update Expense
export async function updateExpense(
  id: number,
  data: {
    description?: string
    amount?: number
    categoryId?: number
    date?: Date
    tagIds?: number[]
  }
) {
  const userId = getMockUserId()

  try {
    // Verify expense exists and belongs to user
    const expense = await db
      .select()
      .from(expenses)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
      .limit(1)

    if (!expense || expense.length === 0) {
      throw new Error('Expense not found')
    }

    // Build update object - only include provided fields
    const updateObj: Record<string, any> = {
      updatedAt: new Date(),
    }

    if (data.description !== undefined) updateObj.description = data.description
    if (data.amount !== undefined) updateObj.amount = data.amount.toString()
    if (data.categoryId !== undefined) updateObj.categoryId = data.categoryId
    if (data.date !== undefined) updateObj.date = data.date

    await db
      .update(expenses)
      .set(updateObj)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))

    if (data.tagIds !== undefined) {
      await db.delete(expenseTags).where(eq(expenseTags.expenseId, id))
      if (data.tagIds.length > 0) {
        await db.insert(expenseTags).values(
          data.tagIds.map((tagId) => ({
            expenseId: id,
            tagId,
          }))
        )
      }
    }

    revalidatePath('/')
  } catch (error) {
    console.error('[v0] Error updating expense:', error)
    throw error
  }
}

// Delete Expense
export async function deleteExpense(id: number) {
  const userId = getMockUserId()

  try {
    // Verify expense exists and belongs to user
    const expense = await db
      .select()
      .from(expenses)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))
      .limit(1)

    if (!expense || expense.length === 0) {
      throw new Error('Expense not found')
    }

    await db
      .delete(expenses)
      .where(and(eq(expenses.id, id), eq(expenses.userId, userId)))

    revalidatePath('/')
  } catch (error) {
    console.error('[v0] Error deleting expense:', error)
    throw error
  }
}

// Get Total Spent
export async function getTotalSpent(startDate?: Date, endDate?: Date) {
  try {
    const userId = getMockUserId()

    let query = db
      .select({
        total: sql<string>`SUM(${expenses.amount})`,
      })
      .from(expenses)
      .where(eq(expenses.userId, userId))

    if (startDate) {
      query = query.where(gte(expenses.date, startDate))
    }
    if (endDate) {
      query = query.where(lte(expenses.date, endDate))
    }

    const result = await query

    return result[0]?.total ? parseFloat(result[0].total) : 0
  } catch (error) {
    console.error('[v0] Error getting total spent:', error)
    return 0
  }
}

// Get Spending by Category
export async function getSpendingByCategory(startDate?: Date, endDate?: Date) {
  try {
    const userId = getMockUserId()

    let query = db
      .select({
        category: categories,
        total: sql<string>`SUM(${expenses.amount})`,
        count: sql<string>`COUNT(${expenses.id})`,
      })
      .from(expenses)
      .leftJoin(categories, eq(expenses.categoryId, categories.id))
      .where(eq(expenses.userId, userId))
      .groupBy(categories.id)
      .orderBy(desc(sql`SUM(${expenses.amount})`))

    if (startDate) {
      query = query.where(gte(expenses.date, startDate))
    }
    if (endDate) {
      query = query.where(lte(expenses.date, endDate))
    }

    return await query
  } catch (error) {
    console.error('[v0] Error getting spending by category:', error)
    return []
  }
}

// Get Daily Spending
export async function getDailySpending(startDate: Date, endDate: Date) {
  try {
    const userId = getMockUserId()

    return await db
      .select({
        date: expenses.date,
        total: sql<string>`SUM(${expenses.amount})`,
      })
      .from(expenses)
      .where(
        and(
          eq(expenses.userId, userId),
          gte(expenses.date, startDate),
          lte(expenses.date, endDate)
        )
      )
      .groupBy(expenses.date)
      .orderBy(expenses.date)
  } catch (error) {
    console.error('[v0] Error getting daily spending:', error)
    return []
  }
}
