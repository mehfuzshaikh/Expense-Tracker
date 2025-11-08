'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { Transaction, TransactionAction, TransactionState } from '@/types';
import { getTransactions, saveTransactions } from '@/lib/storage';

const initialState: TransactionState = {
  transactions: [],
};

function transactionReducer(
  state: TransactionState,
  action: TransactionAction
): TransactionState {
  switch (action.type) {
    case 'LOAD_TRANSACTIONS':
      return { transactions: action.payload };
    case 'ADD_TRANSACTION':
      const newTransactions = [...state.transactions, action.payload];
      saveTransactions(newTransactions);
      return { transactions: newTransactions };
    case 'UPDATE_TRANSACTION':
      const updatedTransactions = state.transactions.map((t) =>
        t.id === action.payload.id ? action.payload : t
      );
      saveTransactions(updatedTransactions);
      return { transactions: updatedTransactions };
    case 'DELETE_TRANSACTION':
      const filteredTransactions = state.transactions.filter(
        (t) => t.id !== action.payload
      );
      saveTransactions(filteredTransactions);
      return { transactions: filteredTransactions };
    default:
      return state;
  }
}

interface TransactionContextType {
  state: TransactionState;
  dispatch: React.Dispatch<TransactionAction>;
}

const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(transactionReducer, initialState);

  useEffect(() => {
    const transactions = getTransactions();
    dispatch({ type: 'LOAD_TRANSACTIONS', payload: transactions });
  }, []);

  return (
    <TransactionContext.Provider value={{ state, dispatch }}>
      {children}
    </TransactionContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionContext);
  if (context === undefined) {
    throw new Error('useTransactions must be used within a TransactionProvider');
  }
  return context;
}

