'use server'

import { db } from '@/lib/db'
import { categories } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

const getMockUserId = () => 'user-single'

// Default categories for new users
const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining', color: '#f97316', icon: 'utensils' },
  { name: 'Transportation', color: '#06b6d4', icon: 'car' },
  { name: 'Entertainment', color: '#a855f7', icon: 'film' },
  { name: 'Shopping', color: '#ec4899', icon: 'shopping-bag' },
  { name: 'Bills & Utilities', color: '#3b82f6', icon: 'zap' },
  { name: 'Health & Fitness', color: '#10b981', icon: 'heart' },
  { name: 'Education', color: '#f59e0b', icon: 'book' },
  { name: 'Other', color: '#6b7280', icon: 'tag' },
]

// Initialize default categories
export async function initializeCategories() {
  const userId = getMockUserId()

  try {
    const existing = await db
      .select()
      .from(categories)
      .where(eq(categories.userId, userId))

    if (existing.length === 0) {
      await db.insert(categories).values(
        DEFAULT_CATEGORIES.map((cat) => ({
          userId,
          ...cat,
        }))
      )
    }

    return getCategories()
  } catch (error) {
    console.error('[v0] Error initializing categories:', error)
    // Return empty array if initialization fails
    return []
  }
}

// Get All Categories
export async function getCategories() {
  const userId = getMockUserId()

  try {
    const result = await db
      .select()
      .from(categories)
      .where(eq(categories.userId, userId))
      .orderBy(categories.name)
    return result || []
  } catch (error) {
    console.error('[v0] Error fetching categories:', error)
    return []
  }
}

// Create Category
export async function createCategory(data: {
  name: string
  color: string
  icon: string
}) {
  const userId = getMockUserId()

  try {
    // Check if category already exists
    const existing = await db
      .select()
      .from(categories)
      .where(eq(categories.userId, userId))

    if (existing.some(cat => cat.name === data.name)) {
      throw new Error(`Category "${data.name}" already exists`)
    }

    const [category] = await db
      .insert(categories)
      .values({
        userId,
        ...data,
      })
      .returning()

    revalidatePath('/')
    return category
  } catch (error) {
    console.error('[v0] Error creating category:', error)
    throw error
  }
}

// Update Category
export async function updateCategory(
  id: number,
  data: {
    name?: string
    color?: string
    icon?: string
  }
) {
  const userId = getMockUserId()

  try {
    // Verify category belongs to user before updating
    const category = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))

    if (!category || category.length === 0) {
      throw new Error('Category not found')
    }

    if (category[0].userId !== userId) {
      throw new Error('Unauthorized')
    }

    await db
      .update(categories)
      .set(data)
      .where(eq(categories.id, id))

    revalidatePath('/')
  } catch (error) {
    console.error('[v0] Error updating category:', error)
    throw error
  }
}

// Delete Category
export async function deleteCategory(id: number) {
  const userId = getMockUserId()

  try {
    // Verify category belongs to user before deleting
    const category = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))

    if (!category || category.length === 0) {
      throw new Error('Category not found')
    }

    if (category[0].userId !== userId) {
      throw new Error('Unauthorized')
    }

    await db.delete(categories).where(eq(categories.id, id))

    revalidatePath('/')
  } catch (error) {
    console.error('[v0] Error deleting category:', error)
    throw error
  }
}
