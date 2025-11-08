'use client';

import { useState, useMemo } from 'react';
import { Transaction } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select } from './ui/select';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/currency';

interface ExpenseChartsProps {
  transactions: Transaction[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658', '#ff7300'];

export function ExpenseCharts({ transactions }: ExpenseChartsProps) {

  const currentMonth = (new Date().getMonth() + 1).toString();
  const currentYear = new Date().getFullYear().toString();

  const [categoryMonth, setCategoryMonth] = useState<string>(currentMonth);
  const [categoryYear, setCategoryYear] = useState<string>(currentYear);
  const [trendYear, setTrendYear] = useState<string>(currentYear);

  // Get unique years from transactions
  const availableYears = useMemo(() => {
    const years = new Set<number>();
    transactions.forEach(t => {
      const year = new Date(t.date).getFullYear();
      years.add(year);
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [transactions]);

  // Get unique months (1-12)
  const months = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Filter expenses for category chart based on month and year
  const filteredExpensesForCategory = useMemo(() => {
    let filtered = transactions.filter(t => t.type === 'expense');
    
    if (categoryYear !== 'all') {
      filtered = filtered.filter(t => {
        const year = new Date(t.date).getFullYear();
        return year === parseInt(categoryYear);
      });
    }
    
    if (categoryMonth !== 'all') {
      filtered = filtered.filter(t => {
        const month = new Date(t.date).getMonth() + 1;
        return month === parseInt(categoryMonth);
      });
    }
    
    return filtered;
  }, [transactions, categoryMonth, categoryYear]);

  // Category-wise expenses for donut chart
  const categoryData = useMemo(() => {
    return filteredExpensesForCategory.reduce((acc, transaction) => {
      const existing = acc.find(item => item.name === transaction.category);
      if (existing) {
        existing.value += transaction.amount;
      } else {
        acc.push({ name: transaction.category, value: transaction.amount });
      }
      return acc;
    }, [] as { name: string; value: number }[]);
  }, [filteredExpensesForCategory]);

  // Monthly Income vs Expenses trend (filtered by year)
  const monthlyData = useMemo(() => {
    let filtered = transactions;
    
    if (trendYear !== 'all') {
      filtered = filtered.filter(t => {
        const year = new Date(t.date).getFullYear();
        return year === parseInt(trendYear);
      });
    }
    
    const data = filtered.reduce((acc, transaction) => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      const existing = acc.find(item => item.month === monthKey);
      if (existing) {
        if (transaction.type === 'income') {
          existing.income += transaction.amount;
        } else {
          existing.expense += transaction.amount;
        }
      } else {
        acc.push({
          month: monthKey,
          monthLabel,
          income: transaction.type === 'income' ? transaction.amount : 0,
          expense: transaction.type === 'expense' ? transaction.amount : 0,
        });
      }
      return acc;
    }, [] as { month: string; monthLabel: string; income: number; expense: number }[])
    .sort((a, b) => a.month.localeCompare(b.month));
    
    return trendYear === 'all' ? data.slice(-6) : data; // Last 6 months if all years, all months if specific year
  }, [transactions, trendYear]);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Expenses by Category - Donut Chart */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <CardTitle>Expenses by Category</CardTitle>
              <div className="flex gap-2 w-full sm:w-auto">
                <Select
                  value={categoryMonth}
                  onChange={(e) => setCategoryMonth(e.target.value)}
                  className="w-full sm:w-40"
                >
                  <option value="all">All Months</option>
                  {months.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </Select>
                <Select
                  value={categoryYear}
                  onChange={(e) => setCategoryYear(e.target.value)}
                  className="w-full sm:w-40"
                >
                  <option value="all">All Years</option>
                  {availableYears.map((year) => (
                    <option key={year} value={year.toString()}>
                      {year}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={310}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    innerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={800}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[index % COLORS.length]}
                        style={{ cursor: 'pointer' }}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8">No expense data available</p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Monthly Income vs Expenses Trend */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <CardTitle>Monthly Expense Trend</CardTitle>
              <Select
                value={trendYear}
                onChange={(e) => setTrendYear(e.target.value)}
                className="w-full sm:w-40"
              >
                <option value="all">All Years</option>
                {availableYears.map((year) => (
                  <option key={year} value={year.toString()}>
                    {year}
                  </option>
                ))}
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={310}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="monthLabel" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '8px' }}
                  />
                  <Legend />
                  <Bar dataKey="income" fill="#00C49F" name="Income" />
                  <Bar dataKey="expense" fill="#8884d8" name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8">No data available</p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
