import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  date,
  index,
  primaryKey,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

// Categories Table
export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    name: varchar('name', { length: 100 }).notNull(),
    color: varchar('color', { length: 7 }).default('#3b82f6'),
    icon: varchar('icon', { length: 50 }).default('tag'),
    createdAt: timestamp('createdAt').defaultNow(),
  },
  (table) => [
    uniqueIndex('categories_userId_name').on(table.userId, table.name),
    index('idx_categories_userId').on(table.userId),
  ]
)

// Expenses Table
export const expenses = pgTable(
  'expenses',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    description: varchar('description', { length: 255 }).notNull(),
    amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
    categoryId: integer('categoryId')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
    date: date('date', { mode: 'date' }).notNull(),
    createdAt: timestamp('createdAt').defaultNow(),
    updatedAt: timestamp('updatedAt').defaultNow(),
  },
  (table) => [
    index('idx_expenses_userId').on(table.userId),
    index('idx_expenses_date').on(table.date),
    index('idx_expenses_categoryId').on(table.categoryId),
  ]
)

// Tags Table
export const tags = pgTable(
  'tags',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    name: varchar('name', { length: 50 }).notNull(),
    createdAt: timestamp('createdAt').defaultNow(),
  },
  (table) => [
    uniqueIndex('tags_userId_name').on(table.userId, table.name),
    index('idx_tags_userId').on(table.userId),
  ]
)

// Expense Tags (Junction Table)
export const expenseTags = pgTable(
  'expense_tags',
  {
    expenseId: integer('expenseId')
      .notNull()
      .references(() => expenses.id, { onDelete: 'cascade' }),
    tagId: integer('tagId')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.expenseId, table.tagId] })]
)

// Budgets Table
export const budgets = pgTable(
  'budgets',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    categoryId: integer('categoryId')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
    limitAmount: decimal('limitAmount', { precision: 12, scale: 2 }).notNull(),
    alertThreshold: integer('alertThreshold').default(80),
    month: integer('month').notNull(),
    year: integer('year').notNull(),
    createdAt: timestamp('createdAt').defaultNow(),
  },
  (table) => [
    uniqueIndex('budgets_userId_categoryId_month_year').on(
      table.userId,
      table.categoryId,
      table.month,
      table.year
    ),
    index('idx_budgets_userId').on(table.userId),
  ]
)

// Recurring Expenses Table
export const recurringExpenses = pgTable(
  'recurring_expenses',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    description: varchar('description', { length: 255 }).notNull(),
    amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
    categoryId: integer('categoryId')
      .notNull()
      .references(() => categories.id, { onDelete: 'cascade' }),
    frequency: varchar('frequency', { length: 20 }).notNull().default('monthly'),
    dayOfMonth: integer('dayOfMonth'),
    dayOfWeek: varchar('dayOfWeek', { length: 10 }),
    startDate: date('startDate', { mode: 'date' }).notNull(),
    endDate: date('endDate', { mode: 'date' }),
    isActive: boolean('isActive').default(true),
    createdAt: timestamp('createdAt').defaultNow(),
    updatedAt: timestamp('updatedAt').defaultNow(),
  },
  (table) => [
    index('idx_recurring_userId').on(table.userId),
  ]
)

// Expense Logs Table (Track which expenses were created from recurring templates)
export const expenseLogs = pgTable(
  'expense_logs',
  {
    id: serial('id').primaryKey(),
    userId: text('userId').notNull(),
    recurringExpenseId: integer('recurringExpenseId')
      .notNull()
      .references(() => recurringExpenses.id, { onDelete: 'cascade' }),
    expenseId: integer('expenseId')
      .notNull()
      .references(() => expenses.id, { onDelete: 'cascade' }),
    createdAt: timestamp('createdAt').defaultNow(),
  }
)
