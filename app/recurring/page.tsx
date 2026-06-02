import { Suspense } from 'react'
import { getRecurringExpenses, createRecurringExpense, updateRecurringExpense, deleteRecurringExpense } from '@/app/actions/recurring'
import { getCategories } from '@/app/actions/categories'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Plus, Trash2, Edit2 } from 'lucide-react'
import { revalidatePath } from 'next/cache'

async function RecurringExpensesContent() {
  const [recurring, categories] = await Promise.all([
    getRecurringExpenses().catch((error) => {
      console.error('[v0] Error fetching recurring expenses:', error)
      return []
    }),
    getCategories().catch((error) => {
      console.error('[v0] Error fetching categories:', error)
      return []
    }),
  ])

  const handleCreateRecurring = async (formData: FormData) => {
    'use server'
    const description = formData.get('description') as string
    const amount = parseFloat(formData.get('amount') as string)
    const categoryId = parseInt(formData.get('categoryId') as string)
    const frequency = formData.get('frequency') as string
    const dayOfMonth = formData.get('dayOfMonth') ? parseInt(formData.get('dayOfMonth') as string) : undefined
    const dayOfWeek = (formData.get('dayOfWeek') as string) || undefined
    const startDate = new Date(formData.get('startDate') as string)
    const endDate = formData.get('endDate') ? new Date(formData.get('endDate') as string) : undefined

    await createRecurringExpense({
      description,
      amount,
      categoryId,
      frequency: frequency as any,
      dayOfMonth,
      dayOfWeek,
      startDate,
      endDate,
    })

    revalidatePath('/recurring')
  }

  const handleDeleteRecurring = async (id: number) => {
    'use server'
    await deleteRecurringExpense(id)
    revalidatePath('/recurring')
  }

  const handleToggleActive = async (id: number, isActive: boolean) => {
    'use server'
    await updateRecurringExpense(id, { isActive: !isActive })
    revalidatePath('/recurring')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Recurring Expenses</h1>
          <p className="text-muted-foreground mt-1">Manage your automated expenses</p>
        </div>
      </div>

      {/* Current Recurring Expenses */}
      {recurring && recurring.length > 0 ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Active Templates</h2>
          <div className="grid gap-4">
            {recurring.map((item) => (
              <Card key={item.recurring.id} className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold">{item.recurring.description}</h3>
                      <button
                        onClick={async () => {
                          'use server'
                          await handleToggleActive(item.recurring.id, item.recurring.isActive)
                        }}
                        className={`px-2 py-1 text-xs rounded-full font-medium ${
                          item.recurring.isActive
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {item.recurring.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Amount</p>
                        <p className="font-semibold">${parseFloat(item.recurring.amount || '0').toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Category</p>
                        <p className="font-semibold">{item.category?.name || 'Uncategorized'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Frequency</p>
                        <p className="font-semibold capitalize">{item.recurring.frequency}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Start Date</p>
                        <p className="font-semibold">
                          {new Date(item.recurring.startDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <form
                    action={async () => {
                      'use server'
                      await handleDeleteRecurring(item.recurring.id)
                    }}
                  >
                    <Button variant="ghost" size="icon" type="submit">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </form>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">No recurring expenses yet.</p>
        </Card>
      )}

      {/* Add New Recurring Expense */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-6">Create Recurring Expense</h2>
        <form action={handleCreateRecurring} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Input
                type="text"
                name="description"
                placeholder="e.g., Gym Membership"
                required
              />
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium mb-2">Amount ($)</label>
              <Input
                type="number"
                name="amount"
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <select
                name="categoryId"
                defaultValue={categories[0]?.id || ''}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Frequency */}
            <div>
              <label className="block text-sm font-medium mb-2">Frequency</label>
              <select
                name="frequency"
                defaultValue="monthly"
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            {/* Day of Month */}
            <div>
              <label className="block text-sm font-medium mb-2">Day of Month (for monthly)</label>
              <Input
                type="number"
                name="dayOfMonth"
                placeholder="1-31"
                min="1"
                max="31"
              />
            </div>

            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium mb-2">Start Date</label>
              <Input
                type="date"
                name="startDate"
                defaultValue={new Date().toISOString().split('T')[0]}
                required
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium mb-2">End Date (Optional)</label>
              <Input type="date" name="endDate" />
            </div>

            {/* Day of Week */}
            <div>
              <label className="block text-sm font-medium mb-2">Day of Week (for weekly)</label>
              <select
                name="dayOfWeek"
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select...</option>
                <option value="monday">Monday</option>
                <option value="tuesday">Tuesday</option>
                <option value="wednesday">Wednesday</option>
                <option value="thursday">Thursday</option>
                <option value="friday">Friday</option>
                <option value="saturday">Saturday</option>
                <option value="sunday">Sunday</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          </div>
        </form>
      </Card>

      {/* Info */}
      <Card className="p-6 bg-blue-50">
        <h3 className="font-semibold text-blue-900 mb-2">How It Works</h3>
        <ul className="space-y-1 text-sm text-blue-800">
          <li>• Templates are checked daily to create matching expenses automatically</li>
          <li>• Weekly expenses are created on the specified day of the week</li>
          <li>• Monthly expenses are created on the specified day of the month</li>
          <li>• You can deactivate templates without deleting them</li>
        </ul>
      </Card>
    </div>
  )
}

export default function RecurringExpensesPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<div className="text-center py-12">Loading recurring expenses...</div>}>
        <RecurringExpensesContent />
      </Suspense>
    </div>
  )
}
