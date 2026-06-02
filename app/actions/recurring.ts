'use server'

import { db } from '@/lib/db'
import { recurringExpenses, expenses, expenseLogs, categories } from '@/lib/db/schema'
import { and, eq, lte, gte } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

const getMockUserId = () => 'user-single'

// Get All Recurring Expenses
export async function getRecurringExpenses() {
  try {
    const userId = getMockUserId()

    return await db
      .select({
        recurring: recurringExpenses,
        category: categories,
      })
      .from(recurringExpenses)
      .leftJoin(categories, eq(recurringExpenses.categoryId, categories.id))
      .where(eq(recurringExpenses.userId, userId))
      .orderBy(recurringExpenses.description)
  } catch (error) {
    console.error('[v0] Error fetching recurring expenses:', error)
    return []
  }
}

// Create Recurring Expense
export async function createRecurringExpense(data: {
  description: string
  amount: number
  categoryId: number
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly'
  dayOfMonth?: number
  dayOfWeek?: string
  startDate: Date
  endDate?: Date
}) {
  const userId = getMockUserId()

  const [recurring] = await db
    .insert(recurringExpenses)
    .values({
      userId,
      description: data.description,
      amount: data.amount.toString(),
      categoryId: data.categoryId,
      frequency: data.frequency,
      dayOfMonth: data.dayOfMonth,
      dayOfWeek: data.dayOfWeek,
      startDate: data.startDate,
      endDate: data.endDate,
    })
    .returning()

  revalidatePath('/')
  return recurring
}

// Update Recurring Expense
export async function updateRecurringExpense(
  id: number,
  data: Partial<{
    description: string
    amount: number
    categoryId: number
    frequency: string
    dayOfMonth: number
    dayOfWeek: string
    endDate: Date
    isActive: boolean
  }>
) {
  const userId = getMockUserId()

  const updateData: any = {}
  if (data.description) updateData.description = data.description
  if (data.amount) updateData.amount = data.amount.toString()
  if (data.categoryId) updateData.categoryId = data.categoryId
  if (data.frequency) updateData.frequency = data.frequency
  if (data.dayOfMonth) updateData.dayOfMonth = data.dayOfMonth
  if (data.dayOfWeek) updateData.dayOfWeek = data.dayOfWeek
  if (data.endDate) updateData.endDate = data.endDate
  if (data.isActive !== undefined) updateData.isActive = data.isActive
  updateData.updatedAt = new Date()

  await db
    .update(recurringExpenses)
    .set(updateData)
    .where(eq(recurringExpenses.id, id))

  revalidatePath('/')
}

// Delete Recurring Expense
export async function deleteRecurringExpense(id: number) {
  const userId = getMockUserId()

  await db.delete(recurringExpenses).where(eq(recurringExpenses.id, id))

  revalidatePath('/')
}

// Process Recurring Expenses (Create expenses from recurring templates)
export async function processRecurringExpenses() {
  const userId = getMockUserId()
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const activeRecurring = await db
    .select()
    .from(recurringExpenses)
    .where(
      and(
        eq(recurringExpenses.userId, userId),
        eq(recurringExpenses.isActive, true),
        lte(recurringExpenses.startDate, today),
        gte(recurringExpenses.endDate, today)
      )
    )

  for (const recurring of activeRecurring) {
    const shouldCreate = shouldCreateExpenseToday(recurring, today)

    if (shouldCreate) {
      const lastLog = await db
        .select()
        .from(expenseLogs)
        .where(eq(expenseLogs.recurringExpenseId, recurring.id))
        .orderBy((logs) => logs.createdAt)
        .limit(1)

      // Only create if not already created today
      if (
        !lastLog.length ||
        !isSameDay(new Date(lastLog[0].createdAt), today)
      ) {
        const [expense] = await db
          .insert(expenses)
          .values({
            userId,
            description: recurring.description,
            amount: recurring.amount,
            categoryId: recurring.categoryId,
            date: today,
          })
          .returning()

        await db.insert(expenseLogs).values({
          userId,
          recurringExpenseId: recurring.id,
          expenseId: expense.id,
        })
      }
    }
  }

  revalidatePath('/')
}

function shouldCreateExpenseToday(
  recurring: typeof recurringExpenses.$inferSelect,
  today: Date
) {
  const dayOfMonth = today.getDate()
  const dayOfWeek = today.getDay()

  switch (recurring.frequency) {
    case 'weekly':
      const targetDayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(
        recurring.dayOfWeek?.toLowerCase() || 'monday'
      )
      return dayOfWeek === targetDayOfWeek

    case 'biweekly':
      const weekNumber = Math.floor((today.getDate() - 1) / 7)
      const startWeekNumber = Math.floor((new Date(recurring.startDate).getDate() - 1) / 7)
      return weekNumber % 2 === startWeekNumber % 2

    case 'monthly':
      return dayOfMonth === (recurring.dayOfMonth || 1)

    case 'quarterly':
      const monthDiff = today.getMonth() - new Date(recurring.startDate).getMonth()
      return (
        monthDiff % 3 === 0 &&
        dayOfMonth === (recurring.dayOfMonth || 1)
      )

    case 'yearly':
      const startDate = new Date(recurring.startDate)
      return (
        today.getMonth() === startDate.getMonth() &&
        dayOfMonth === startDate.getDate()
      )

    default:
      return false
  }
}

function isSameDay(date1: Date, date2: Date) {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  )
}
