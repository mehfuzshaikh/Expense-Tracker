'use client';

import { useTransactions } from '@/context/TransactionContext';
import { SummaryCard } from '@/components/summary-card';
import { RecentTransactions } from '@/components/recent-transactions';
import { ExpenseCharts } from '@/components/expense-charts';
import { Navbar } from '@/components/navbar';
import { TransactionForm } from '@/components/transaction-form';
import { Button } from '@/components/ui/button';
import { Plus, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { state } = useTransactions();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const transactions = state.transactions;
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-2xl sm:text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">Track your income and expenses</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Button onClick={() => setIsFormOpen(true)} className="gap-2 w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Add Transaction
            </Button>
          </motion.div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 mb-8">
          <SummaryCard
            title="Total Income"
            value={totalIncome}
            icon={TrendingUp}
            color="text-green-500"
            delay={0.1}
          />
          <SummaryCard
            title="Total Expense"
            value={totalExpense}
            icon={TrendingDown}
            color="text-red-500"
            delay={0.2}
          />
          <SummaryCard
            title="Balance"
            value={balance}
            icon={Wallet}
            color={balance >= 0 ? 'text-green-500' : 'text-red-500'}
            delay={0.3}
          />
        </div>
        
        <div className="mb-8">
          <ExpenseCharts transactions={transactions} />
        </div>

        <div className="mb-8">
          <RecentTransactions transactions={transactions} />
        </div>
        
      </main>

      <TransactionForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        transaction={null}
      />
    </div>
  );
}

