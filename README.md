# ExpenseTracker - Advanced Expense Management Application

A modern, full-featured expense tracking application built with Next.js, Drizzle ORM, and Neon PostgreSQL.

## Features

### Core Features
- **Expense Management**: Add, edit, delete, and view all your expenses with real-time updates
- **Categories**: Pre-configured categories (Food & Dining, Transportation, Entertainment, etc.) with custom colors
- **Tags**: Create and manage custom tags for better expense organization
- **Search & Filter**: Powerful filtering by date range, category, and tags

### Analytics & Insights
- **Dashboard Analytics**: Real-time visualization of spending patterns
- **Monthly/Yearly Reports**: Comprehensive analysis of your spending over time
- **Category Breakdown**: Pie charts showing spending distribution by category
- **Daily Spending Trends**: Line charts visualizing spending patterns over time
- **Top Category Insights**: Automatically identifies your highest spending categories

### Budget Management
- **Budget Planning**: Set monthly budgets for each category
- **Budget Tracking**: Visual progress bars showing spending vs. budget limits
- **Alert Thresholds**: Customizable alerts when spending exceeds budget thresholds
- **Budget Health Score**: Overall budget compliance percentage

### Recurring Expenses
- **Recurring Templates**: Create templates for regular expenses (rent, subscriptions, etc.)
- **Multiple Frequencies**: Support for daily, weekly, monthly, and yearly recurring expenses
- **Auto-Generation**: Automatically generates expense records based on templates
- **Active/Inactive Toggle**: Easy enable/disable of recurring expenses

### Advanced Features
- **Export/Import**: 
  - Export data to CSV, Excel, or PDF formats
  - Import expense data from CSV files
  - Full backup and restore capabilities
- **Multi-user Support**: Separate data isolation for each user
- **Real-time Calculations**: Automatic total calculations and aggregations
- **Dark Mode Support**: Responsive design that works on all screen sizes

## Tech Stack

### Frontend
- **Next.js 16**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: High-quality React components
- **Recharts**: Beautiful data visualizations
- **Lucide Icons**: Clean, consistent icon library

### Backend
- **Node.js**: JavaScript runtime
- **Drizzle ORM**: Type-safe SQL query builder
- **PostgreSQL (Neon)**: Serverless PostgreSQL database

### Infrastructure
- **Vercel**: Deployment platform with automatic scaling

## Database Schema

### Tables
- **categories**: User-defined expense categories with colors
- **expenses**: Individual expense records
- **tags**: Custom tags for organizing expenses
- **expense_tags**: Junction table linking expenses to tags
- **budgets**: Monthly budget limits per category
- **recurring_expenses**: Templates for recurring expenses
- **expense_logs**: Tracking log for auto-generated recurring expenses

## Getting Started

### Installation

1. Clone the repository
2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
DATABASE_URL="your_neon_database_url"
```

4. Run database migrations:
```bash
npm run migrate
```

5. Seed default categories:
```bash
npm run seed
```

6. Start the development server:
```bash
pnpm dev
```

7. Open http://localhost:3000 in your browser

## Usage

### Adding an Expense
1. Click the "Add Expense" button on the dashboard
2. Fill in the expense details (description, amount, category, date)
3. Optionally add tags for better organization
4. Click "Add Expense" to save

### Setting Budgets
1. Navigate to the "Budgets" page
2. Select a category and set a monthly limit
3. Configure alert threshold percentage
4. Click save

### Creating Recurring Expenses
1. Go to "Recurring" page
2. Set up the recurring expense template
3. Choose frequency (daily, weekly, monthly, yearly)
4. Specify start and optional end date
5. Toggle active to enable/disable

### Viewing Analytics
- **Dashboard**: Quick overview with key metrics
- **Pie Chart**: Category-based spending distribution
- **Line Chart**: Daily spending trends

### Export & Import
- **Export**: Choose format (CSV, Excel, PDF) and download
- **Import**: Upload CSV file with historical data

## Project Structure

```
/app
  /actions           - Server actions for database operations
  /dashboard        - Dashboard page and components
  /expenses         - Expense management pages
  /budgets          - Budget management pages
  /recurring        - Recurring expenses pages
  /export           - Export/import functionality
  /settings         - Settings page for categories

/components
  - UI components (cards, charts, forms)
  - dashboard-header.tsx
  - expense-form.tsx
  - spending-chart.tsx
  - category-chart.tsx
  - budget-overview.tsx
  - recent-expenses.tsx

/lib
  /db
    - index.ts      - Drizzle ORM client
    - schema.ts     - Database schema definitions
  - utils.ts        - Utility functions
```

## Features Overview

### 1. Dashboard
- Total spent this month
- Monthly average spending
- Top spending category
- Budget health percentage
- Recent expenses list
- Visual spending charts

### 2. Expenses
- List all expenses with infinite scroll
- Quick edit/delete functionality
- Advanced filtering options
- Category and tag-based organization
- Real-time search

### 3. Budgets
- Monthly budget management
- Visual progress tracking
- Alert configuration
- Budget comparison charts

### 4. Recurring Expenses
- Template management
- Frequency configuration
- Auto-generation scheduling
- Active/inactive toggling

### 5. Analytics
- Monthly spending breakdown
- Category distribution
- Spending trends over time
- Top merchants/categories

### 6. Settings
- Category management
- Custom color assignment
- Category icons
- Tag management

## API Routes

All API operations are handled through Next.js server actions:
- `GET /api/expenses` - Fetch expenses
- `POST /api/expenses` - Create expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

## Performance Optimizations

- Server-side rendering for faster initial load
- Efficient database queries with proper indexing
- Real-time calculation caching
- Optimized image loading
- Code splitting for faster page transitions

## Security

- Input validation on all forms
- SQL injection prevention via Drizzle ORM
- CSRF protection with Next.js built-in support
- User data isolation (userId-based filtering)
- Secure session handling

## Future Enhancements

- [ ] Multi-currency support
- [ ] Receipt image uploads
- [ ] Bill splitting functionality
- [ ] Expense forecasting
- [ ] Mobile app
- [ ] Real-time notifications
- [ ] Collaborative budgeting
- [ ] Advanced reporting

## License

MIT

## Support

For issues or questions, please create an issue in the repository.

---

Built with ❤️ using Next.js and modern web technologies
