import { Suspense } from 'react'
import { getCategories, createCategory, deleteCategory, updateCategory } from '@/app/actions/categories'
import { getTags, createTag, deleteTag } from '@/app/actions/tags'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Trash2, Plus } from 'lucide-react'
import { revalidatePath } from 'next/cache'

async function SettingsContent() {
  const [categories, tags] = await Promise.all([getCategories(), getTags()])

  const handleAddCategory = async (formData: FormData) => {
    'use server'
    const name = formData.get('categoryName') as string
    const color = formData.get('categoryColor') as string
    const icon = formData.get('categoryIcon') as string

    try {
      if (!name || !color || !icon) {
        throw new Error('Please fill in all fields')
      }
      await createCategory({ name, color, icon })
      revalidatePath('/settings')
    } catch (error) {
      console.error('[v0] Error adding category:', error)
      throw error
    }
  }

  const handleDeleteCategory = async (id: number) => {
    'use server'
    try {
      await deleteCategory(id)
      revalidatePath('/settings')
    } catch (error) {
      console.error('[v0] Error deleting category:', error)
      throw error
    }
  }

  const handleAddTag = async (formData: FormData) => {
    'use server'
    const name = formData.get('tagName') as string
    if (name.trim()) {
      await createTag(name)
      revalidatePath('/settings')
    }
  }

  const handleDeleteTag = async (id: number) => {
    'use server'
    await deleteTag(id)
    revalidatePath('/settings')
  }

  const COLORS = [
    '#ef4444',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#06b6d4',
    '#3b82f6',
    '#8b5cf6',
    '#ec4899',
  ]

  const ICONS = ['tag', 'utensils', 'car', 'film', 'shopping-bag', 'zap', 'heart', 'book']

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your categories and tags</p>
      </div>

      {/* Categories Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Categories</h2>

        {/* Categories List */}
        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <Card key={cat.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <div>
                  <p className="font-medium">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{cat.icon}</p>
                </div>
              </div>
              <form
                action={async () => {
                  'use server'
                  await handleDeleteCategory(cat.id)
                }}
              >
                <Button variant="ghost" size="icon" type="submit">
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </form>
            </Card>
          ))}
        </div>

        {/* Add Category Form */}
        <Card className="p-6 mt-4">
          <h3 className="font-semibold mb-4">Add New Category</h3>
          <form action={handleAddCategory} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium mb-2">Category Name</label>
                <Input
                  type="text"
                  name="categoryName"
                  placeholder="e.g., Groceries"
                  required
                />
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium mb-2">Color</label>
                <select
                  name="categoryColor"
                  defaultValue={COLORS[0]}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {COLORS.map((color) => (
                    <option key={color} value={color}>
                      {color}
                    </option>
                  ))}
                </select>
              </div>

              {/* Icon */}
              <div>
                <label className="block text-sm font-medium mb-2">Icon</label>
                <select
                  name="categoryIcon"
                  defaultValue={ICONS[0]}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {ICONS.map((icon) => (
                    <option key={icon} value={icon}>
                      {icon}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button type="submit" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Category
            </Button>
          </form>
        </Card>
      </div>

      {/* Tags Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Tags</h2>

        {/* Tags List */}
        {tags && tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="inline-flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-full"
              >
                <span className="text-sm">{tag.name}</span>
                <form
                  action={async () => {
                    'use server'
                    await handleDeleteTag(tag.id)
                  }}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    type="submit"
                    className="h-auto p-0 hover:bg-transparent"
                  >
                    <Trash2 className="w-3 h-3 text-red-500" />
                  </Button>
                </form>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No tags yet</p>
        )}

        {/* Add Tag Form */}
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Add New Tag</h3>
          <form action={handleAddTag} className="flex gap-2">
            <Input
              type="text"
              name="tagName"
              placeholder="e.g., Work, Personal, Project"
              required
            />
            <Button type="submit">
              <Plus className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      </div>

      {/* Tips */}
      <Card className="p-6 bg-blue-50">
        <h3 className="font-semibold text-blue-900 mb-3">Tips</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>• Categories help you organize and analyze your spending</li>
          <li>• Tags provide additional ways to organize and search expenses</li>
          <li>• You can assign multiple tags to a single expense</li>
          <li>• Deleting a category will not delete associated expenses</li>
        </ul>
      </Card>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <Suspense fallback={<div className="text-center py-12">Loading settings...</div>}>
        <SettingsContent />
      </Suspense>
    </div>
  )
}
