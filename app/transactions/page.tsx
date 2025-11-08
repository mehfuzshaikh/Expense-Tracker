'use client';

import { useState, useMemo } from 'react';
import { useTransactions } from '@/context/TransactionContext';
import { Transaction } from '@/types';
import { Navbar } from '@/components/navbar';
import { TransactionForm } from '@/components/transaction-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, Search, ArrowUpCircle, ArrowDownCircle, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import { CATEGORIES } from '@/types';
import { formatCurrency } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { generateTransactionPDF } from '@/lib/pdf-generator';

interface AdvancedSearchErrors {
  dateTo?: string;
  maxAmount?: string;
}

export default function TransactionsPage() {
  const { state, dispatch } = useTransactions();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [errors, setErrors] = useState<AdvancedSearchErrors>({});
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [downloadMonth, setDownloadMonth] = useState('all');
  const [downloadYear, setDownloadYear] = useState('all');

  // Get unique years from transactions
  const availableYears = useMemo(() => {
    const years = new Set<number>();
    state.transactions.forEach(t => {
      const year = new Date(t.date).getFullYear();
      years.add(year);
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [state.transactions]);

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

  const filteredTransactions = useMemo(() => {
    let filtered = state.transactions;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.amount.toString().includes(searchQuery.toLowerCase())
      );
    }

    // Type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(t => t.type === typeFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(t => t.category === categoryFilter);
    }

    // Month filter
    if (monthFilter !== 'all') {
      filtered = filtered.filter(t => {
        const month = new Date(t.date).getMonth() + 1;
        return month === parseInt(monthFilter);
      });
    }

    // Year filter
    if (yearFilter !== 'all') {
      filtered = filtered.filter(t => {
        const year = new Date(t.date).getFullYear();
        return year === parseInt(yearFilter);
      });
    }

    // Date range filter (from advanced search) - only apply if no errors on dateTo
    if (dateFrom) {
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date);
        transactionDate.setHours(0, 0, 0, 0);
        const fromDate = new Date(dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        return transactionDate >= fromDate;
      });
    }
    if (dateTo && !errors.dateTo) {
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date);
        transactionDate.setHours(23, 59, 59, 999);
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        return transactionDate <= toDate;
      });
    }

    // Amount range filter (min) - always apply if value exists
    if (minAmount) {
      const min = parseFloat(minAmount);
      if (!isNaN(min)) {
        filtered = filtered.filter(t => t.amount >= min);
      }
    }

    // Amount range filter (max) - only apply if no errors
    if (maxAmount && !errors.maxAmount) {
      const max = parseFloat(maxAmount);
      if (!isNaN(max)) {
        filtered = filtered.filter(t => t.amount <= max);
      }
    }

    // Sort by date (newest first)
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [state.transactions, searchQuery, typeFilter, categoryFilter, monthFilter, yearFilter, dateFrom, dateTo, minAmount, maxAmount, errors]);

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this transaction?')) {
      dispatch({ type: 'DELETE_TRANSACTION', payload: id });
    }
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingTransaction(null);
  };

  const validateDateRange = (from: string, to: string): { dateTo?: string } => {
    const newErrors: { dateTo?: string } = {};
    
    if (from && to) {
      const fromDate = new Date(from);
      const toDate = new Date(to);
      
      if (fromDate > toDate) {
        newErrors.dateTo = 'End date must be after start date';
      }
    }
    
    return newErrors;
  };

  const validateAmountRange = (min: string, max: string): { maxAmount?: string } => {
    const newErrors: { maxAmount?: string } = {};
    
    if (min && max) {
      const minVal = parseFloat(min);
      const maxVal = parseFloat(max);
      
      // Only validate if both values are valid numbers
      if (!isNaN(minVal) && !isNaN(maxVal)) {
        if (minVal > maxVal) {
          newErrors.maxAmount = 'Maximum amount must be greater than minimum amount';
        }
      }
      // If max is not a valid number yet (user is still typing), don't show error
      // This allows user to type "1", "12", "120" without errors until final value
    }
    
    return newErrors;
  };

  const handleDateFromChange = (value: string) => {
    setDateFrom(value);
    // Validate dateTo when dateFrom changes
    if (dateTo) {
      const dateErrors = validateDateRange(value, dateTo);
      // Only set error if validation returns an error, otherwise clear it
      setErrors(prev => {
        if (dateErrors.dateTo) {
          return { ...prev, dateTo: dateErrors.dateTo };
        } else {
          return { ...prev, dateTo: undefined };
        }
      });
    } else {
      setErrors(prev => ({ ...prev, dateTo: undefined }));
    }
  };

  const handleDateToChange = (value: string) => {
    setDateTo(value);
    if (!value) {
      setErrors(prev => ({ ...prev, dateTo: undefined }));
    } else {
      // Validate on every keystroke
      const dateErrors = validateDateRange(dateFrom, value);
      // Only set error if validation returns an error, otherwise clear it
      setErrors(prev => {
        if (dateErrors.dateTo) {
          return { ...prev, dateTo: dateErrors.dateTo };
        } else {
          return { ...prev, dateTo: undefined };
        }
      });
    }
  };

  const handleMinAmountChange = (value: string) => {
    setMinAmount(value);
    // Validate maxAmount when minAmount changes
    if (maxAmount) {
      const amountErrors = validateAmountRange(value, maxAmount);
      // Only set error if validation returns an error, otherwise clear it
      setErrors(prev => {
        if (amountErrors.maxAmount) {
          return { ...prev, maxAmount: amountErrors.maxAmount };
        } else {
          return { ...prev, maxAmount: undefined };
        }
      });
    } else {
      setErrors(prev => ({ ...prev, maxAmount: undefined }));
    }
  };

  const handleMaxAmountChange = (value: string) => {
    setMaxAmount(value);
    if (!value) {
      setErrors(prev => ({ ...prev, maxAmount: undefined }));
    } else {
      // Validate on every keystroke
      const amountErrors = validateAmountRange(minAmount, value);
      // Only set error if validation returns an error, otherwise clear it
      setErrors(prev => {
        if (amountErrors.maxAmount) {
          return { ...prev, maxAmount: amountErrors.maxAmount };
        } else {
          return { ...prev, maxAmount: undefined };
        }
      });
    }
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setMonthFilter('all');
    setYearFilter('all');
    setDateFrom('');
    setDateTo('');
    setMinAmount('');
    setMaxAmount('');
    setErrors({});
  };

  const allCategories = [...CATEGORIES.income, ...CATEGORIES.expense];

  // Filter transactions for PDF based on selected month and year
  const getFilteredTransactionsForPDF = () => {
    let filtered = [...state.transactions];

    if (downloadYear !== 'all') {
      filtered = filtered.filter(t => {
        const year = new Date(t.date).getFullYear();
        return year === parseInt(downloadYear);
      });
    }

    if (downloadMonth !== 'all') {
      filtered = filtered.filter(t => {
        const month = new Date(t.date).getMonth() + 1;
        return month === parseInt(downloadMonth);
      });
    }

    // Sort by date (newest first)
    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const generatePDF = () => {
    const filteredTransactions = getFilteredTransactionsForPDF();
    
    generateTransactionPDF({
      transactions: filteredTransactions,
      downloadMonth,
      downloadYear,
      months,
    });
    
    setIsDownloadModalOpen(false);
  };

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
            <h1 className="text-2xl sm:text-3xl font-bold">Transactions</h1>
            <p className="text-muted-foreground mt-1 text-sm sm:text-base">Manage all your transactions</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex gap-2"
          >
            <Button 
              onClick={() => setIsDownloadModalOpen(true)} 
              variant="outline"
              className="gap-2 w-full sm:w-auto"
            >
              <Download className="h-4 w-4" />
              Download PDF
            </Button>
            <Button onClick={() => setIsFormOpen(true)} className="gap-2 w-full sm:w-auto">
              <Plus className="h-4 w-4" />
              Add Transaction
            </Button>
          </motion.div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Filters</CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAllFilters}
                className="text-sm"
              >
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as 'all' | 'income' | 'expense');
                }}
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </Select>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
              <Select
                value={monthFilter}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setMonthFilter(e.target.value)}
              >
                <option value="all">All Months</option>
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </Select>
              <Select
                value={yearFilter}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setYearFilter(e.target.value)}
              >
                <option value="all">All Years</option>
                {availableYears.map((year) => (
                  <option key={year} value={year.toString()}>
                    {year}
                  </option>
                ))}
              </Select>
            </div>

            {/* Advanced Search */}
            <div className="mt-4 pt-4 border-t">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                className="w-full justify-between"
              >
                <span className="font-medium">Advanced Search</span>
                {showAdvancedSearch ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
              
              <AnimatePresence>
                {showAdvancedSearch && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="grid gap-4 md:grid-cols-2 mt-4 pb-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Date From
                        </label>
                        <Input
                          type="date"
                          placeholder="From"
                          value={dateFrom}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleDateFromChange(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Date To
                        </label>
                        <Input
                          type="date"
                          placeholder="To"
                          value={dateTo}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleDateToChange(e.target.value)}
                          className={cn(
                            errors.dateTo && "border-destructive focus-visible:ring-destructive"
                          )}
                        />
                        {errors.dateTo && (
                          <p className="text-sm text-destructive mt-1">{errors.dateTo}</p>
                        )}
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Minimum Amount (₹)
                        </label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={minAmount}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleMinAmountChange(e.target.value)}
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Maximum Amount (₹)
                        </label>
                        <Input
                          type="number"
                          placeholder="0"
                          value={maxAmount}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleMaxAmountChange(e.target.value)}
                          min="0"
                          className={cn(
                            errors.maxAmount && "border-destructive focus-visible:ring-destructive"
                          )}
                        />
                        {errors.maxAmount && (
                          <p className="text-sm text-destructive mt-1">{errors.maxAmount}</p>
                        )}
                      </div>
                    </div>
                    {(minAmount || maxAmount) && !errors.maxAmount && (
                      <div className="mt-2 mb-4 text-sm text-muted-foreground">
                        {minAmount && maxAmount
                          ? `Showing transactions between ${formatCurrency(parseFloat(minAmount) || 0)} and ${formatCurrency(parseFloat(maxAmount) || 0)}`
                          : minAmount
                          ? `Showing transactions with minimum ${formatCurrency(parseFloat(minAmount) || 0)}`
                          : `Showing transactions with maximum ${formatCurrency(parseFloat(maxAmount) || 0)}`}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CardContent>
        </Card>

        {/* Transactions List */}
        <div className="space-y-4">
          <AnimatePresence>
            {filteredTransactions.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card>
                  <CardContent className="py-12">
                    <p className="text-center text-muted-foreground">
                      {state.transactions.length === 0
                        ? 'No transactions yet. Add your first transaction!'
                        : 'No transactions match your filters.'}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              [...filteredTransactions].reverse().map((transaction, index) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                >
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4 flex-1 w-full sm:w-auto">
                          {transaction.type === 'income' ? (
                            <ArrowUpCircle className="h-5 w-5 sm:h-6 sm:w-6 text-green-500 flex-shrink-0" />
                          ) : (
                            <ArrowDownCircle className="h-5 w-5 sm:h-6 sm:w-6 text-red-500 flex-shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-base sm:text-lg truncate">{transaction.title}</h3>
                            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-1 text-xs sm:text-sm text-muted-foreground">
                              <span>{transaction.category}</span>
                              <span className="hidden sm:inline">•</span>
                              <span>{format(new Date(transaction.date), 'MMM dd, yyyy')}</span>
                              {transaction.note && (
                                <>
                                  <span className="hidden sm:inline">•</span>
                                  <span className="italic truncate">{transaction.note}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p className={`text-base sm:text-lg font-bold ${transaction.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                              {transaction.type === 'income' ? '+' : '-'}
                              {formatCurrency(transaction.amount)}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(transaction)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(transaction.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {filteredTransactions.length > 0 && (
          <div className="mt-6 text-center text-sm text-muted-foreground">
            Showing {filteredTransactions.length} of {state.transactions.length} transactions
          </div>
        )}
      </main>

      <TransactionForm
        open={isFormOpen}
        onOpenChange={handleFormClose}
        transaction={editingTransaction}
      />

      {/* Download PDF Modal */}
      <Dialog open={isDownloadModalOpen} onOpenChange={setIsDownloadModalOpen}>
        <DialogContent onClose={() => setIsDownloadModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>Download Transactions as PDF</DialogTitle>
            <DialogDescription>
              Select month and year to filter transactions for download
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Month
              </label>
              <Select
                value={downloadMonth}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setDownloadMonth(e.target.value)}
              >
                <option value="all">All Months</option>
                {months.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">
                Year
              </label>
              <Select
                value={downloadYear}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setDownloadYear(e.target.value)}
              >
                <option value="all">All Years</option>
                {availableYears.map((year) => (
                  <option key={year} value={year.toString()}>
                    {year}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex gap-2 justify-end pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsDownloadModalOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={generatePDF} className="gap-2">
                <Download className="h-4 w-4" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
