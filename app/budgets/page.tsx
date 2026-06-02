import { Suspense } from 'react'
import { getBudgetsForMonth, setBudget, deleteBudget } from '@/app/actions/budgets'
import { getCategories } from '@/app/actions/categories'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { Plus, Trash2 } from 'lucide-react'
import { revalidatePath } from 'next/cache'

async function BudgetsContent() {
  const today = new Date()
  const categories = await getCategories()
  const budgets = await getBudgetsForMonth(today.getMonth() + 1, today.getFullYear())

  const handleSetBudget = async (formData: FormData) => {
    'use server'
    const categoryId = parseInt(formData.get('categoryId') as string)
    const limitAmount = parseFloat(formData.get('limitAmount') as string)
    const alertThreshold = parseInt(formData.get('alertThreshold') as string) || 80

    await setBudget({
      categoryId,
      limitAmount,
      alertThreshold,
      month: today.getMonth() + 1,
      year: today.getFullYear(),
    })

    revalidatePath('/budgets')
  }

  const handleDeleteBudget = async (id: number) => {
    'use server'
    await deleteBudget(id)
    revalidatePath('/budgets')
  }

  // Categories without budgets
  const categoriesWithoutBudgets = categories.filter(
    (cat) => !budgets.some((b) => b.budget.categoryId === cat.id)
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Budget Planning</h1>
        <p className="text-muted-foreground mt-1">
          {today.toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Current Budgets */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Budgets</h2>
        {budgets && budgets.length > 0 ? (
          <div className="grid gap-4">
            {budgets.map((budget) => {
              const spent = parseFloat(budget.spent || '0')
              const limit = parseFloat(budget.budget.limitAmount || '0')
              const percentage = (spent / limit) * 100
              const remaining = limit - spent
              const isOverBudget = percentage > 100
              const isNearLimit = percentage > budget.budget.alertThreshold

              return (
                <Card key={budget.budget.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{budget.category?.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Limit: ${limit.toFixed(2)}
                      </p>
                    </div>
                    <form
                      action={async () => {
                        'use server'
                        await handleDeleteBudget(budget.budget.id)
                      }}
                    >
                      <Button variant="ghost" size="icon" type="submit">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </form>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Spent: ${spent.toFixed(2)}</span>
                      <span className={isOverBudget ? 'text-red-500 font-semibold' : isNearLimit ? 'text-yellow-600' : 'text-green-600'}>
                        {isOverBudget
                          ? `Over by $${Math.abs(remaining).toFixed(2)}`
                          : `$${remaining.toFixed(2)} remaining`}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all ${
                          isOverBudget
                            ? 'bg-red-500'
                            : isNearLimit
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                    <div className="text-xs text-muted-foreground">{Math.round(percentage)}% of budget used</div>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">No budgets set yet. Create one to get started!</p>
          </Card>
        )}
      </div>

      {/* Add New Budget */}
      {categoriesWithoutBudgets.length > 0 && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold mb-4">Create New Budget</h2>
          <form action={handleSetBudget} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Category Select */}
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  name="categoryId"
                  defaultValue={categoriesWithoutBudgets[0]?.id || ''}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a category</option>
                  {categoriesWithoutBudgets.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget Limit */}
              <div>
                <label className="block text-sm font-medium mb-2">Budget Limit ($)</label>
                <Input
                  type="number"
                  name="limitAmount"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>

              {/* Alert Threshold */}
              <div>
                <label className="block text-sm font-medium mb-2">Alert at (%)</label>
                <Input
                  type="number"
                  name="alertThreshold"
                  placeholder="80"
                  min="0"
                  max="100"
                  defaultValue="80"
                />
              </div>

              {/* Submit */}
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Budget
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* Budget Tips */}
      <Card className="p-6 bg-blue-50">
        <h3 className="font-semibold text-blue-900 mb-2">Budget Tips</h3>
        <ul className="space-y-1 text-sm text-blue-800">
          <li>• Set realistic budgets based on your spending habits</li>
          <li>• Adjust alert thresholds to get notified before overspending</li>
          <li>• Review and update budgets monthly as your needs change</li>
          <li>• Categories with budgets will show progress on your dashboard</li>
        </ul>
      </Card>
    </div>
  )
}

export default function BudgetsPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<div className="text-center py-12">Loading budgets...</div>}>
        <BudgetsContent />
      </Suspense>
    </div>
  )
}
