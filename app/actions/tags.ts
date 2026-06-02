'use server'

import { db } from '@/lib/db'
import { tags } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'

const getMockUserId = () => 'user-single'

// Get All Tags
export async function getTags() {
  try {
    const userId = getMockUserId()

    return await db
      .select()
      .from(tags)
      .where(eq(tags.userId, userId))
      .orderBy(tags.name)
  } catch (error) {
    console.error('[v0] Error fetching tags:', error)
    return []
  }
}

// Create Tag
export async function createTag(name: string) {
  const userId = getMockUserId()

  try {
    if (!name || name.trim() === '') {
      throw new Error('Tag name cannot be empty')
    }

    // Check if tag already exists
    const existing = await db
      .select()
      .from(tags)
      .where(eq(tags.userId, userId))

    if (existing.some(tag => tag.name === name)) {
      throw new Error(`Tag "${name}" already exists`)
    }

    const [tag] = await db
      .insert(tags)
      .values({
        userId,
        name,
      })
      .returning()

    revalidatePath('/')
    return tag
  } catch (error) {
    console.error('[v0] Error creating tag:', error)
    throw error
  }
}

// Delete Tag
export async function deleteTag(id: number) {
  const userId = getMockUserId()

  try {
    // Verify tag belongs to user before deleting
    const tag = await db
      .select()
      .from(tags)
      .where(eq(tags.id, id))

    if (!tag || tag.length === 0) {
      throw new Error('Tag not found')
    }

    if (tag[0].userId !== userId) {
      throw new Error('Unauthorized')
    }

    await db.delete(tags).where(eq(tags.id, id))

    revalidatePath('/')
  } catch (error) {
    console.error('[v0] Error deleting tag:', error)
    throw error
  }
}
