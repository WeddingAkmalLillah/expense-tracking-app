import 'dotenv/config'

import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from '../lib/db/schema'
import { sql } from 'drizzle-orm'

async function migrate() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  })

  const db = drizzle(pool, { schema })

  try {
    await db.execute(sql`
      CREATE TABLE categories (
        id SERIAL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        name VARCHAR(100) NOT NULL,
        color VARCHAR(7) DEFAULT '#3b82f6',
        icon VARCHAR(50) DEFAULT 'tag',
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("userId", name)
      )
    `)

    await db.execute(sql`
      CREATE INDEX idx_categories_userId
      ON categories("userId")
    `)

    await db.execute(sql`
      CREATE TABLE expenses (
        id SERIAL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        "categoryId" INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await db.execute(sql`
      CREATE INDEX idx_expenses_userId
      ON expenses("userId")
    `)

    await db.execute(sql`
      CREATE INDEX idx_expenses_date
      ON expenses(date)
    `)

    await db.execute(sql`
      CREATE INDEX idx_expenses_categoryId
      ON expenses("categoryId")
    `)

    await db.execute(sql`
      CREATE TABLE tags (
        id SERIAL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        name VARCHAR(50) NOT NULL,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("userId", name)
      )
    `)

    await db.execute(sql`
      CREATE INDEX idx_tags_userId
      ON tags("userId")
    `)

    await db.execute(sql`
      CREATE TABLE expense_tags (
        "expenseId" INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
        "tagId" INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY ("expenseId", "tagId")
      )
    `)

    await db.execute(sql`
      CREATE TABLE budgets (
        id SERIAL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "categoryId" INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        "limitAmount" DECIMAL(12,2) NOT NULL,
        "alertThreshold" INTEGER DEFAULT 80,
        month INTEGER NOT NULL,
        year INTEGER NOT NULL,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE("userId", "categoryId", month, year)
      )
    `)

    await db.execute(sql`
      CREATE INDEX idx_budgets_userId
      ON budgets("userId")
    `)

    await db.execute(sql`
      CREATE TABLE recurring_expenses (
        id SERIAL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        description VARCHAR(255) NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        "categoryId" INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        frequency VARCHAR(20) NOT NULL,
        "dayOfMonth" INTEGER,
        "dayOfWeek" VARCHAR(20),
        "startDate" DATE NOT NULL,
        "endDate" DATE,
        "isActive" BOOLEAN DEFAULT TRUE,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await db.execute(sql`
      CREATE INDEX idx_recurring_userId
      ON recurring_expenses("userId")
    `)

    await db.execute(sql`
      CREATE TABLE expense_logs (
        id SERIAL PRIMARY KEY,
        "userId" TEXT NOT NULL,
        "recurringExpenseId" INTEGER NOT NULL REFERENCES recurring_expenses(id) ON DELETE CASCADE,
        "expenseId" INTEGER NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
        "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    console.log('✅ Migration completed successfully!')
  } finally {
    await pool.end()
  }
}

migrate()