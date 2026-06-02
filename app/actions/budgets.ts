'use server'

import { db } from '@/lib/db'
import { budgets, expenses, categories } from '@/lib/db/schema'
import { and, eq, gte, lte, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

const getMockUserId = () => 'user-single'

// Create or Update Budget
export async function setBudget(data: {
  categoryId: number
  limitAmount: number
  alertThreshold: number
  month: number
  year: number
}) {
  const userId = getMockUserId()

  const existing = await db
    .select()
    .from(budgets)
    .where(
      and(
        eq(budgets.userId, userId),
        eq(budgets.categoryId, data.categoryId),
        eq(budgets.month, data.month),
        eq(budgets.year, data.year)
      )
    )
    .limit(1)

  if (existing.length > 0) {
    await db
      .update(budgets)
      .set({
        limitAmount: data.limitAmount.toString(),
        alertThreshold: data.alertThreshold,
      })
      .where(eq(budgets.id, existing[0].id))
  } else {
    await db.insert(budgets).values({
      userId,
      ...data,
      limitAmount: data.limitAmount.toString(),
    })
  }

  revalidatePath('/')
}

// Get Budgets for Month
export async function getBudgetsForMonth(month: number, year: number) {
  try {
    const userId = getMockUserId()

    return await db
      .select({
        budget: budgets,
        category: categories,
        spent: sql<string>`COALESCE(SUM(${expenses.amount}), 0)`,
      })
      .from(budgets)
      .leftJoin(categories, eq(budgets.categoryId, categories.id))
      .leftJoin(
        expenses,
        and(
          eq(budgets.categoryId, expenses.categoryId),
          gte(
            expenses.date,
            new Date(year, month - 1, 1)
          ),
          lte(
            expenses.date,
            new Date(year, month, 0)
          )
        )
      )
      .where(
        and(
          eq(budgets.userId, userId),
          eq(budgets.month, month),
          eq(budgets.year, year)
        )
      )
      .groupBy(budgets.id, categories.id)
  } catch (error) {
    console.error('[v0] Error getting budgets for month:', error)
    return []
  }
}

// Delete Budget
export async function deleteBudget(id: number) {
  const userId = getMockUserId()

  await db.delete(budgets).where(eq(budgets.id, id))

  revalidatePath('/')
}
