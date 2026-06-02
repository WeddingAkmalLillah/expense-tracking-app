import 'dotenv/config'

import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from '../lib/db/schema'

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

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  })

  const db = drizzle(pool, { schema })
  const userId = 'user-single'

  console.log('Seeding database...')

  try {
    // Check if categories already exist
    const existing = await db.query.categories.findMany({
      where: (categories, { eq }) => eq(categories.userId, userId),
    })

    if (existing.length === 0) {
      console.log('Creating default categories...')
      await db.insert(schema.categories).values(
        DEFAULT_CATEGORIES.map((cat) => ({
          userId,
          ...cat,
        }))
      )
      console.log('✅ Default categories created')
    } else {
      console.log('✅ Categories already exist, skipping...')
    }

    console.log('✅ Seed completed successfully!')
  } catch (error) {
    console.error('❌ Seed failed:', error)
    throw error
  } finally {
    await pool.end()
  }
}

seed()
