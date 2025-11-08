# Expense Tracker Dashboard

A beautiful and feature-rich expense tracking application built with Next.js, TypeScript, and modern UI components. Track your income and expenses with ease, visualize your spending patterns, and export reports as PDF.

![Expense Tracker](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8?style=for-the-badge&logo=tailwind-css)

## 📋 Table of Contents

- [Features](#-features)
- [Technologies Used](#-technologies-used)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Functionalities](#-functionalities)
- [Usage Guide](#-usage-guide)
- [Data Storage](#-data-storage)
- [Development](#-development)
- [License](#-license)

## ✨ Features

### Transaction Management
- ✅ **Full CRUD Operations**
  - Add new income and expense transactions
  - Edit existing transactions
  - Delete transactions with confirmation
  - Support for multiple categories
  - Date tracking and optional notes

### Dashboard
- 📊 **Financial Overview**
  - Summary cards showing Total Income, Total Expense, and Balance
  - Real-time calculations
  - Color-coded balance (green for positive, red for negative)
  - Recent transactions list (last 5 transactions)
  - Interactive pie chart for category-wise expense distribution
  - Bar chart for monthly expense trends

### Transactions Page
- 📝 **Advanced Transaction Management**
  - Complete list of all transactions
  - Multiple filtering options:
    - Search by title or amount
    - Filter by transaction type (Income/Expense)
    - Filter by category
    - Filter by month and year
    - Advanced search with date range
    - Amount range filtering (min/max)
  - Responsive card-based layout
  - Sort by date (newest first)

### PDF Export
- 📄 **Transaction Reports**
  - Download transactions as PDF
  - Filter by month and year
  - Color-coded amounts (green for income, red for expenses)
  - Professional formatting with summary
  - Custom filename based on filters

### UI/UX Features
- 🎨 **Modern Design**
  - Dark/Light mode toggle with system preference detection
  - Smooth animations with Framer Motion
  - Fully responsive design (mobile, tablet, desktop)
  - Clean and modern interface using Shadcn/UI components
  - Accessible components with proper ARIA labels

### Data Management
- 💾 **Local Storage**
  - All data stored in browser's localStorage
  - Automatic persistence on every change
  - No backend required
  - Data persists across browser sessions

## 🛠 Technologies Used

### Core Framework & Language
- **Next.js 14** - React framework with App Router
- **TypeScript 5.4** - Type-safe JavaScript
- **React 18.3** - UI library

### Styling & UI
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Shadcn/UI** - High-quality component library
- **Tailwind CSS Animate** - Animation utilities
- **class-variance-authority** - Component variant management
- **clsx & tailwind-merge** - Conditional class utilities

### Data Visualization
- **Recharts 2.12** - Composable charting library
  - Pie charts for category distribution
  - Bar charts for monthly trends

### Animations & Icons
- **Framer Motion 11** - Production-ready motion library
- **Lucide React** - Beautiful icon library

### PDF Generation
- **jsPDF 3.0** - PDF document generation
- **jspdf-autotable 5.0** - Table generation for PDFs

### Utilities
- **date-fns 3.0** - Date utility library
- **Autoprefixer** - CSS vendor prefixing

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **TypeScript** - Type checking

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (version 18 or higher)
- **npm**, **yarn**, or **pnpm** package manager

### Installation

1. **Clone the repository** (if applicable) or navigate to the project directory:
```bash
cd ExpenseTracker
```

2. **Install dependencies**:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. **Run the development server**:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. **Open your browser** and navigate to:
```
http://localhost:3000
```

### Build for Production

To create an optimized production build:

```bash
npm run build
npm start
```

The production build will be available at `http://localhost:3000`.

### Linting

To check for code quality issues:

```bash
npm run lint
```

## 📁 Project Structure

```
ExpenseTracker/
├── app/                          # Next.js App Router directory
│   ├── layout.tsx                # Root layout with providers and metadata
│   ├── page.tsx                  # Dashboard page (home)
│   ├── providers.tsx             # Context providers wrapper
│   ├── globals.css               # Global styles and CSS variables
│   └── transactions/
│       └── page.tsx              # Transactions management page
│
├── components/                    # React components
│   ├── ui/                       # Shadcn/UI base components
│   │   ├── button.tsx           # Button component
│   │   ├── card.tsx             # Card component
│   │   ├── dialog.tsx           # Dialog/Modal component
│   │   ├── input.tsx            # Input field component
│   │   └── select.tsx           # Select dropdown component
│   ├── navbar.tsx               # Navigation bar component
│   ├── transaction-form.tsx     # Add/Edit transaction form
│   ├── summary-card.tsx          # Summary card component (Income/Expense/Balance)
│   ├── recent-transactions.tsx   # Recent transactions list component
│   ├── expense-charts.tsx        # Chart components (Pie & Bar charts)
│   ├── theme-provider.tsx        # Theme context provider
│   └── theme-toggle.tsx          # Dark/Light mode toggle button
│
├── context/                      # React Context API
│   └── TransactionContext.tsx    # Transaction state management (Context + useReducer)
│
├── lib/                          # Utility libraries
│   ├── currency.ts               # Currency formatting utilities
│   ├── pdf-generator.ts          # PDF generation logic
│   ├── storage.ts                # localStorage helper functions
│   └── utils.ts                  # General utility functions (cn, etc.)
│
├── types/                        # TypeScript type definitions
│   └── index.ts                  # Transaction types, interfaces, and categories
│
├── public/                       # Static assets (if any)
│
├── dummy-data.json               # Sample transaction data for testing
│
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── postcss.config.js             # PostCSS configuration
├── package.json                  # Project dependencies and scripts
└── README.md                     # This file
```

### Key Files Explained

- **`app/layout.tsx`**: Root layout that wraps all pages, includes theme provider and metadata
- **`app/page.tsx`**: Main dashboard page with summary cards, charts, and recent transactions
- **`app/transactions/page.tsx`**: Full transaction management page with filtering and PDF export
- **`context/TransactionContext.tsx`**: Centralized state management for all transactions
- **`lib/pdf-generator.ts`**: Isolated PDF generation logic for transaction reports
- **`lib/storage.ts`**: Handles localStorage operations for data persistence
- **`types/index.ts`**: TypeScript definitions for transactions and categories

## 🎯 Functionalities

### 1. Dashboard (`/`)
- **Summary Cards**: Display total income, total expenses, and current balance
- **Expense Charts**: 
  - Pie chart showing expense distribution by category
  - Bar chart showing monthly expense trends
- **Recent Transactions**: Last 5 transactions with quick view
- **Quick Actions**: Add new transaction button

### 2. Transactions Page (`/transactions`)
- **Transaction List**: View all transactions in a card-based layout
- **Basic Filters**:
  - Search by title or amount
  - Filter by type (Income/Expense/All)
  - Filter by category
  - Filter by month
  - Filter by year
- **Advanced Search**:
  - Date range filtering (from/to dates)
  - Amount range filtering (minimum/maximum)
  - Real-time validation for date and amount ranges
- **Transaction Actions**:
  - Edit transaction (click edit icon)
  - Delete transaction (click delete icon with confirmation)
- **PDF Export**:
  - Download filtered transactions as PDF
  - Select month and year for filtering
  - Professional report with summary and color-coded amounts

### 3. Transaction Form
- **Add Transaction**: Create new income or expense entries
- **Edit Transaction**: Modify existing transactions
- **Fields**:
  - Title (required)
  - Amount (required, number)
  - Type (Income/Expense)
  - Category (dropdown based on type)
  - Date (date picker)
  - Note (optional)

### 4. Theme Management
- **Dark Mode**: Toggle between light and dark themes
- **System Preference**: Automatically detects system theme preference
- **Persistent**: Theme preference saved in localStorage

### 5. Data Visualization
- **Category Pie Chart**: Visual representation of expense categories
- **Monthly Bar Chart**: Trend analysis of expenses over months
- **Interactive**: Hover effects and tooltips for better UX

## 💾 Data Storage

### LocalStorage

All transaction data is stored in the browser's **localStorage** under the key:
```
expense-tracker-transactions
```

### Data Format

Transactions are stored as a JSON array with the following structure:
```typescript
{
  id: string;           // Unique identifier
  title: string;        // Transaction title
  amount: number;       // Transaction amount
  type: 'income' | 'expense';
  category: string;     // Category name
  date: string;        // ISO date string (YYYY-MM-DD)
  note?: string;       // Optional note
}
```

### Data Persistence

- **Automatic Saving**: Data is saved automatically on every add, edit, or delete operation
- **Cross-Session**: Data persists across browser sessions
- **Browser-Specific**: Data is stored per browser and device
- **No Backend**: All data is stored locally, no server required

## 🐛 Troubleshooting

### Data Not Persisting
- Check if localStorage is enabled in your browser
- Clear browser cache and try again
- Check browser console for errors

### PDF Not Downloading
- Ensure popup blockers are disabled
- Check browser console for errors
- Verify jsPDF and jspdf-autotable are installed

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Check Node.js version (requires 18+)
- Clear `.next` folder and rebuild

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Shadcn/UI](https://ui.shadcn.com/) - Component library
- [Recharts](https://recharts.org/) - Charting library
- [Framer Motion](https://www.framer.com/motion/) - Animation library
- [jsPDF](https://github.com/parallax/jsPDF) - PDF generation

---

**Made with ❤️ using Next.js and TypeScript**
