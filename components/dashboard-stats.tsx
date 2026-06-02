'use client'

import { Card } from '@/components/ui/card'
import { TrendingDown, TrendingUp, DollarSign, Target } from 'lucide-react'

interface DashboardStatsProps {
  totalSpent: number
  monthlyAverage: number
  topCategory: { name: string; amount: number } | null
  budgetHealth: number
}

export function DashboardStats({
  totalSpent,
  monthlyAverage,
  topCategory,
  budgetHealth,
}: DashboardStatsProps) {
  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
      {/* Total Spent */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total Spent</p>
            <p className="text-3xl font-bold mt-2">${totalSpent.toFixed(2)}</p>
          </div>
          <div className="bg-red-100 p-3 rounded-lg">
            <DollarSign className="text-red-600 w-6 h-6" />
          </div>
        </div>
      </Card>

      {/* Monthly Average */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Monthly Avg</p>
            <p className="text-3xl font-bold mt-2">${monthlyAverage.toFixed(2)}</p>
          </div>
          <div className="bg-blue-100 p-3 rounded-lg">
            <TrendingDown className="text-blue-600 w-6 h-6" />
          </div>
        </div>
      </Card>

      {/* Top Category */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Top Category</p>
            <p className="text-2xl font-bold mt-2">{topCategory?.name || 'N/A'}</p>
            {topCategory && <p className="text-sm text-muted-foreground mt-1">${topCategory.amount.toFixed(2)}</p>}
          </div>
          <div className="bg-purple-100 p-3 rounded-lg">
            <TrendingUp className="text-purple-600 w-6 h-6" />
          </div>
        </div>
      </Card>

      {/* Budget Health */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Budget Health</p>
            <p className="text-3xl font-bold mt-2">{budgetHealth}%</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
              <div
                className={`h-2 rounded-full ${
                  budgetHealth > 80 ? 'bg-red-500' : budgetHealth > 50 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(budgetHealth, 100)}%` }}
              />
            </div>
          </div>
          <div className="bg-green-100 p-3 rounded-lg">
            <Target className="text-green-600 w-6 h-6" />
          </div>
        </div>
      </Card>
    </div>
  )
}
