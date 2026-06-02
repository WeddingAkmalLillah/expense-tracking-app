'use client'

import { useEffect, useState } from 'react'
import { getExpenses } from '@/app/actions/expenses'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Expense {
  id: number
  description: string
  amount: string
  categoryName: string | null
  categoryColor: string | null
  date: string
  createdAt: string
}

export function RecentExpenses() {
  const [expenses, setExpenses] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadExpenses() {
      try {
        const data = await getExpenses()
        setExpenses(
          data.slice(0, 10).map((e: any) => ({
            id: e.expense?.id,
            description: e.expense?.description,
            amount: e.expense?.amount,
            categoryName: e.category?.name,
            categoryColor: e.category?.color,
            date: e.expense?.date,
          }))
        )
      } catch (error) {
        console.error('Error loading expenses:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadExpenses()
  }, [])

  if (isLoading) {
    return <div className="text-center py-8">Memuat...</div>
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-md">
        <h2 className="text-xl font-bold mb-4">Pengeluaran Terbaru</h2>
        <p className="text-gray-500 text-center py-8">Tidak ada pengeluaran</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-md">
      <h2 className="text-xl font-bold mb-4">Pengeluaran Terbaru</h2>
      <div className="space-y-3">
        {expenses.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: expense.categoryColor || '#6b7280' }}
              />
              <div className="flex-1">
                <p className="font-medium text-sm">{expense.description}</p>
                <p className="text-xs text-gray-500">
                  {expense.categoryName} • {formatDate(expense.date)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatCurrency(expense.amount)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
