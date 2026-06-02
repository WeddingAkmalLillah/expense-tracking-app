'use server'

import { db } from '@/lib/db'
import { expenses, categories, tags, expenseTags } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

const getMockUserId = () => 'user-single'

// Get expenses with details for export
export async function getExpensesForExport(startDate?: Date, endDate?: Date) {
  const userId = getMockUserId()

  let query = db
    .select({
      id: expenses.id,
      description: expenses.description,
      amount: expenses.amount,
      categoryName: categories.name,
      date: expenses.date,
      createdAt: expenses.createdAt,
    })
    .from(expenses)
    .leftJoin(categories, eq(expenses.categoryId, categories.id))
    .where(eq(expenses.userId, userId))

  if (startDate) {
    query = query.where(eq(expenses.date, startDate))
  }
  if (endDate) {
    query = query.where(eq(expenses.date, endDate))
  }

  return query.orderBy(expenses.date)
}

// Export to CSV
export async function exportToCSV(startDate?: Date, endDate?: Date) {
  const expenseList = await getExpensesForExport(startDate, endDate)

  const headers = ['ID', 'Date', 'Description', 'Category', 'Amount']
  const rows = expenseList.map((exp) => [
    exp.id,
    exp.date?.toISOString().split('T')[0] || '',
    exp.description,
    exp.categoryName || 'Uncategorized',
    exp.amount || '0',
  ])

  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          const str = String(cell)
          if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            return `"${str.replace(/"/g, '""')}"`
          }
          return str
        })
        .join(',')
    ),
  ].join('\n')

  return csv
}

// Export to JSON
export async function exportToJSON(startDate?: Date, endDate?: Date) {
  const expenseList = await getExpensesForExport(startDate, endDate)

  const data = {
    exportDate: new Date().toISOString(),
    expenses: expenseList.map((exp) => ({
      id: exp.id,
      date: exp.date?.toISOString().split('T')[0],
      description: exp.description,
      category: exp.categoryName || 'Uncategorized',
      amount: parseFloat(exp.amount || '0'),
    })),
    summary: {
      totalExpenses: expenseList.length,
      totalAmount: expenseList.reduce((sum, exp) => sum + parseFloat(exp.amount || '0'), 0),
    },
  }

  return JSON.stringify(data, null, 2)
}

// Import from JSON
export async function importFromJSON(jsonContent: string) {
  try {
    const data = JSON.parse(jsonContent)
    const userId = getMockUserId()

    if (!data.expenses || !Array.isArray(data.expenses)) {
      throw new Error('Invalid JSON format: expenses array not found')
    }

    let imported = 0

    for (const exp of data.expenses) {
      if (!exp.description || !exp.amount || !exp.date || !exp.category) {
        continue
      }

      // Find or create category
      let category = await db
        .select()
        .from(categories)
        .where(eq(categories.name, exp.category))
        .limit(1)

      let categoryId = category[0]?.id

      if (!categoryId) {
        const [newCat] = await db
          .insert(categories)
          .values({
            userId,
            name: exp.category,
            color: '#3b82f6',
            icon: 'tag',
          })
          .returning()
        categoryId = newCat.id
      }

      await db.insert(expenses).values({
        userId,
        description: exp.description,
        amount: exp.amount.toString(),
        categoryId,
        date: new Date(exp.date),
      })

      imported++
    }

    return { success: true, imported }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
