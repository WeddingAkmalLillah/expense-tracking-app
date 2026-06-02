'use client'

import { formatCurrency } from '@/lib/utils'
import { AlertCircle } from 'lucide-react'

interface BudgetItem {
  budget: {
    id: number
    limitAmount: string
    alertThreshold: number
  }
  category: {
    name: string
    color: string
  } | null
  spent: string
}

interface BudgetOverviewProps {
  budgets: BudgetItem[]
}

export function BudgetOverview({ budgets }: BudgetOverviewProps) {
  if (budgets.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 shadow-md">
        <h2 className="text-xl font-bold mb-4">Budget Bulan Ini</h2>
        <p className="text-gray-500 text-center py-8">Belum ada budget yang ditetapkan</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-6 shadow-md max-h-96 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Budget Bulan Ini</h2>
      <div className="space-y-4">
        {budgets.map((budget) => {
          const spent = parseFloat(budget.spent || '0')
          const limit = parseFloat(budget.budget.limitAmount)
          const percentage = (spent / limit) * 100
          const isExceeded = percentage > budget.budget.alertThreshold

          return (
            <div key={budget.budget.id} className="border-b pb-4 last:border-b-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: budget.category?.color || '#6b7280' }}
                  />
                  <span className="font-medium text-sm">{budget.category?.name || 'Lainnya'}</span>
                </div>
                {isExceeded && (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
              </div>
              <div className="flex justify-between text-xs text-gray-600 mb-2">
                <span>{formatCurrency(spent)}</span>
                <span>{formatCurrency(limit)}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    isExceeded ? 'bg-red-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {Math.round(percentage)}% terperggunakan
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
