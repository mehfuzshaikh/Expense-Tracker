# Expense Tracker Dashboard

A beautiful and feature-rich expense tracking application built with Next.js, TypeScript, and modern UI components.

## Features

- ✅ **Transaction Management (CRUD)**
  - Add, edit, and delete transactions
  - Support for both income and expenses
  - Category-based organization
  - Date tracking and optional notes

- 📊 **Dashboard**
  - Summary cards showing Total Income, Total Expense, and Balance
  - Recent transactions list (last 5)
  - Pie chart for category-wise expenses
  - Bar chart for monthly expense trends

- 📝 **Transactions Page**
  - Complete list of all transactions
  - Advanced filtering (category, type, date range)
  - Search functionality
  - Responsive card-based layout

- 🎨 **UI/UX**
  - Dark/Light mode toggle
  - Smooth animations with Framer Motion
  - Fully responsive design (mobile, tablet, desktop)
  - Clean and modern interface using Shadcn/UI

- 💾 **Data Persistence**
  - All data stored in localStorage
  - Automatic persistence on every change
  - No backend required

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: React Context + useReducer

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

2. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx           # Dashboard page
│   ├── transactions/      # Transactions page
│   ├── providers.tsx      # Context providers wrapper
│   └── globals.css        # Global styles
├── components/
│   ├── ui/                # Shadcn/UI components
│   ├── navbar.tsx         # Navigation bar
│   ├── transaction-form.tsx # Add/Edit transaction form
│   ├── summary-card.tsx   # Summary card component
│   ├── recent-transactions.tsx # Recent transactions list
│   ├── expense-charts.tsx # Chart components
│   └── theme-toggle.tsx   # Dark/Light mode toggle
├── context/
│   └── TransactionContext.tsx # State management context
├── lib/
│   ├── storage.ts         # localStorage helpers
│   └── utils.ts           # Utility functions
└── types/
    └── index.ts           # TypeScript type definitions
```

## Usage

1. **Add a Transaction**: Click the "Add Transaction" button on the Dashboard or Transactions page
2. **Edit a Transaction**: Click the edit icon on any transaction card
3. **Delete a Transaction**: Click the delete icon on any transaction card
4. **Filter Transactions**: Use the filters on the Transactions page to find specific transactions
5. **Toggle Theme**: Click the theme toggle button in the navbar to switch between light and dark modes

## Data Storage

All transaction data is stored in the browser's localStorage under the key `expense-tracker-transactions`. The data persists across browser sessions and is automatically saved on every add, edit, or delete operation.

## License

MIT

