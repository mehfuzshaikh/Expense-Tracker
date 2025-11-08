'use client';

import { useState, useEffect } from 'react';
import { Transaction, CATEGORIES } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Input } from './ui/input';
import { Select } from './ui/select';
import { Button } from './ui/button';
import { useTransactions } from '@/context/TransactionContext';
import { cn } from '@/lib/utils';

interface TransactionFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: Transaction | null;
}

interface FormErrors {
  title?: string;
  amount?: string;
  category?: string;
}

export function TransactionForm({ open, onOpenChange, transaction }: TransactionFormProps) {
  const { dispatch } = useTransactions();
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: 'expense' as 'income' | 'expense',
    category: '',
    date: new Date().toISOString().split('T')[0],
    note: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (transaction) {
      setFormData({
        title: transaction.title,
        amount: transaction.amount.toString(),
        type: transaction.type,
        category: transaction.category,
        date: transaction.date,
        note: transaction.note || '',
      });
    } else {
      setFormData({
        title: '',
        amount: '',
        type: 'expense',
        category: '',
        date: new Date().toISOString().split('T')[0],
        note: '',
      });
    }
    // Clear errors when form opens or transaction changes
    setErrors({});
  }, [transaction, open]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate title - not empty and not just spaces
    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      newErrors.title = 'Title is required and cannot be empty';
    }

    // Validate amount - must be greater than 0
    const amountValue = parseFloat(formData.amount);
    if (!formData.amount || isNaN(amountValue) || amountValue <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    // Validate category - must select an item
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const transactionData: Transaction = {
      id: transaction?.id || crypto.randomUUID(),
      title: formData.title.trim(),
      amount: parseFloat(formData.amount),
      type: formData.type,
      category: formData.category,
      date: formData.date,
      note: formData.note.trim(),
    };

    if (transaction) {
      dispatch({ type: 'UPDATE_TRANSACTION', payload: transactionData });
    } else {
      dispatch({ type: 'ADD_TRANSACTION', payload: transactionData });
    }

    onOpenChange(false);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, title: e.target.value });
    // Clear error when user starts typing
    if (errors.title) {
      setErrors({ ...errors, title: undefined });
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, amount: e.target.value });
    // Clear error when user starts typing
    if (errors.amount) {
      setErrors({ ...errors, amount: undefined });
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({ ...formData, category: e.target.value });
    // Clear error when user selects
    if (errors.category) {
      setErrors({ ...errors, category: undefined });
    }
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({ ...formData, type: e.target.value as 'income' | 'expense', category: '' });
    // Clear category error when type changes
    if (errors.category) {
      setErrors({ ...errors, category: undefined });
    }
  };

  const categories = formData.type === 'income' ? CATEGORIES.income : CATEGORIES.expense;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>{transaction ? 'Edit Transaction' : 'Add Transaction'}</DialogTitle>
          <DialogDescription>
            {transaction ? 'Update your transaction details' : 'Add a new income or expense'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Type</label>
            <Select
              value={formData.type}
              onChange={handleTypeChange}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Title <span className="text-destructive">*</span>
            </label>
            <Input
              value={formData.title}
              onChange={handleTitleChange}
              placeholder="Enter title"
              className={cn(
                errors.title && "border-destructive focus-visible:ring-destructive"
              )}
            />
            {errors.title && (
              <p className="text-sm text-destructive mt-1">{errors.title}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Amount <span className="text-destructive">*</span>
            </label>
            <Input
              type="number"
              value={formData.amount}
              onChange={handleAmountChange}
              placeholder="0"
              min="0"
              className={cn(
                errors.amount && "border-destructive focus-visible:ring-destructive"
              )}
            />
            {errors.amount && (
              <p className="text-sm text-destructive mt-1">{errors.amount}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Category <span className="text-destructive">*</span>
            </label>
            <Select
              value={formData.category}
              onChange={handleCategoryChange}
              className={cn(
                errors.category && "border-destructive focus-visible:ring-destructive"
              )}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </Select>
            {errors.category && (
              <p className="text-sm text-destructive mt-1">{errors.category}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Date</label>
            <Input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Note (Optional)</label>
            <Input
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              placeholder="Add a note"
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {transaction ? 'Update' : 'Add'} Transaction
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
