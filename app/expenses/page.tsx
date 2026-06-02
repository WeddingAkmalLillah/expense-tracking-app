import { Suspense } from 'react'
import { getExpenses, deleteExpense, getTotalSpent } from '@/app/actions/expenses'
import { getCategories } from '@/app/actions/categories'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { revalidatePath } from 'next/cache'

async function ExpensesContent() {
  const expenses = await getExpenses().catch((error) => {
    console.error('[v0] Error fetching expenses:', error)
    return []
  })
  const categories = await getCategories().catch((error) => {
    console.error('[v0] Error fetching categories:', error)
    return []
  })
  const total = await getTotalSpent().catch((error) => {
    console.error('[v0] Error calculating total:', error)
    return 0
  })

  const handleDelete = async (id: number) => {
    'use server'
    await deleteExpense(id)
    revalidatePath('/expenses')
  }

  const getCategoryColor = (categoryId: number) => {
    const cat = categories.find((c) => c.id === categoryId)
    return cat?.color || '#gray'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Expenses</h1>
          <p className="text-muted-foreground mt-1">Total: ${typeof total === 'number' ? total.toFixed(2) : '0.00'}</p>
        </div>
        <Link href="/expenses/new">
          <Button size="lg">
            <Plus className="w-4 h-4 mr-2" />
            Add Expense
          </Button>
        </Link>
      </div>

      {/* Expenses Table */}
      {expenses && expenses.length > 0 ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted">
                  <th className="px-6 py-4 text-left text-sm font-medium">Date</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Description</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Category</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp: any) => (
                  <tr key={exp.expense.id} className="border-b hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm">
                      {new Date(exp.expense.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-medium">{exp.expense.description}</div>
                      {exp.tags && exp.tags.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {exp.tags.map((tag: string) => (
                            <span
                              key={tag}
                              className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div
                        className="inline-block px-3 py-1 rounded-full text-white text-xs font-medium"
                        style={{ backgroundColor: getCategoryColor(exp.expense.categoryId) }}
                      >
                        {exp.category?.name || 'Uncategorized'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold">
                      ${parseFloat(exp.expense.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <Link href={`/expenses/${exp.expense.id}/edit`}>
                          <Button variant="ghost" size="icon">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                        </Link>
                        <form
                          action={async () => {
                            'use server'
                            await deleteExpense(exp.expense.id)
                            revalidatePath('/expenses')
                          }}
                        >
                          <Button variant="ghost" size="icon" type="submit">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground mb-4">No expenses yet. Start by adding one!</p>
          <Link href="/expenses/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Expense
            </Button>
          </Link>
        </Card>
      )}
    </div>
  )
}

export default function ExpensesPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<div className="text-center py-12">Loading expenses...</div>}>
        <ExpensesContent />
      </Suspense>
    </div>
  )
}
