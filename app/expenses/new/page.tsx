import { Suspense } from 'react'
import { getCategories } from '@/app/actions/categories'
import { getTags } from '@/app/actions/tags'
import { ExpenseForm } from '@/components/expense-form'

async function AddExpenseContent() {
  const [categories, tags] = await Promise.all([getCategories(), getTags()])

  return <ExpenseForm categories={categories} tags={tags} />
}

export default function AddExpensePage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<div className="text-center py-12">Loading form...</div>}>
        <AddExpenseContent />
      </Suspense>
    </div>
  )
}
