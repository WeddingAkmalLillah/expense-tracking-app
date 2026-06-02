import { Suspense } from 'react'
import { getTotalSpent, getSpendingByCategory, getDailySpending, getExpenses } from '@/app/actions/expenses'
import { getBudgetsForMonth } from '@/app/actions/budgets'
import { initializeCategories } from '@/app/actions/categories'
import { DashboardStats } from '@/components/dashboard-stats'
import { ExpenseCharts } from '@/components/expense-charts'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Plus, Settings } from 'lucide-react'

async function DashboardContent() {
  // Initialize default categories on first load
  try {
    await initializeCategories()
  } catch (error) {
    console.error('[v0] Failed to initialize categories:', error)
  }

  const today = new Date()
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
  const firstDayOfYear = new Date(today.getFullYear(), 0, 1)

  // Get data for current month and year
  const [totalMonth, categoryData, dailyData, budgets] = await Promise.all([
    getTotalSpent(firstDayOfMonth, lastDayOfMonth).catch(() => 0),
    getSpendingByCategory(firstDayOfMonth, lastDayOfMonth).catch(() => []),
    getDailySpending(firstDayOfMonth, lastDayOfMonth).catch(() => []),
    getBudgetsForMonth(today.getMonth() + 1, today.getFullYear()).catch(() => []),
  ])

  // Calculate year-to-date total
  const totalYear = await getTotalSpent(firstDayOfYear, today)

  // Get top category
  const topCategory =
    categoryData.length > 0
      ? {
          name: categoryData[0].category?.name || 'Uncategorized',
          amount: parseFloat(categoryData[0].total || '0'),
        }
      : null

  // Calculate average monthly spending
  const monthNumber = today.getMonth() + 1
  const monthlyAverage = totalYear / monthNumber

  // Calculate budget health
  const budgetedAmount = budgets.reduce((sum, b) => sum + parseFloat(b.budget.limitAmount || '0'), 0)
  const budgetHealth = budgetedAmount > 0 ? (totalMonth / budgetedAmount) * 100 : 0

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            {today.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/expenses/new">
            <Button size="lg">
              <Plus className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </Link>
          <Link href="/settings">
            <Button variant="outline" size="lg">
              <Settings className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <DashboardStats
        totalSpent={totalMonth}
        monthlyAverage={monthlyAverage}
        topCategory={topCategory}
        budgetHealth={Math.min(budgetHealth, 100)}
      />

      {/* Charts */}
      {categoryData.length > 0 && <ExpenseCharts categoryData={categoryData} dailyData={dailyData} />}

      {/* Budget Overview */}
      {budgets.length > 0 && (
        <div className="grid gap-4">
          <h3 className="text-lg font-semibold">Budget Overview</h3>
          <div className="grid gap-3">
            {budgets.map((budget) => {
              const spent = parseFloat(budget.spent || '0')
              const limit = parseFloat(budget.budget.limitAmount || '0')
              const percentage = (spent / limit) * 100

              return (
                <div key={budget.budget.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{budget.category?.name || 'Uncategorized'}</span>
                    <span className="text-sm text-muted-foreground">
                      ${spent.toFixed(2)} / ${limit.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        percentage > budget.budget.alertThreshold ? 'bg-red-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<div className="text-center py-12">Loading dashboard...</div>}>
        <DashboardContent />
      </Suspense>
    </div>
  )
}
