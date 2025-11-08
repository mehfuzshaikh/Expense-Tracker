import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { Transaction } from '@/types';

interface PDFOptions {
  transactions: Transaction[];
  downloadMonth: string;
  downloadYear: string;
  months: Array<{ value: string; label: string }>;
}

export function generateTransactionPDF({ transactions, downloadMonth, downloadYear, months }: PDFOptions) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Main Heading - Expense Tracker (centered)
  doc.setFontSize(24);
  doc.setTextColor(40, 40, 40);
  doc.text('Expense Tracker', pageWidth / 2, 20, { align: 'center' });

  // Subtitle - Transaction Report (left-aligned)
  doc.setFontSize(18);
  doc.setTextColor(60, 60, 60);
  doc.text('Transaction Report', 14, 30);

  // Date range info (left-aligned)
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  let dateRangeText = 'All Transactions';
  if (downloadYear !== 'all' && downloadMonth !== 'all') {
    const monthName = months.find(m => m.value === downloadMonth)?.label || '';
    dateRangeText = `${monthName} ${downloadYear}`;
  } else if (downloadYear !== 'all') {
    dateRangeText = `Year: ${downloadYear}`;
  } else if (downloadMonth !== 'all') {
    const monthName = months.find(m => m.value === downloadMonth)?.label || '';
    dateRangeText = `Month: ${monthName}`;
  }
  doc.text(dateRangeText, 14, 37);

  // Generated date (left-aligned)
  doc.setFontSize(10);
  doc.text(`Generated on: ${format(new Date(), 'MMM dd, yyyy')}`, 14, 44);

  // Calculate totals
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // Summary (left-aligned)
  doc.setFontSize(11);
  doc.setTextColor(40, 40, 40);
  doc.text('Summary:', 14, 54);
  doc.setFontSize(10);
  doc.text(`Total Income: ${totalIncome}`, 20, 61);
  doc.text(`Total Expense: ${totalExpense}`, 20, 68);
  doc.setFontSize(11);
  if (balance >= 0) {
    doc.setTextColor(34, 139, 34);
  } else {
    doc.setTextColor(220, 20, 60);
  }
  doc.text(`Balance: ${balance}`, 20, 75);

  // Table data
  const tableData = transactions.map(t => [
    format(new Date(t.date), 'MMM dd, yyyy'),
    t.title,
    t.category,
    t.type === 'income' ? 'Income' : 'Expense',
    t.amount,
    t.note || '-'
  ]);

  // AutoTable (centered)
  autoTable(doc, {
    startY: 82,
    head: [['Date', 'Title', 'Category', 'Type', 'Amount', 'Note']],
    body: tableData,
    theme: 'striped',
    margin: { left: 10, right: 30 },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 10,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [40, 40, 40],
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 50 },
      2: { cellWidth: 30 },
      3: { cellWidth: 20 },
      4: { cellWidth: 25, halign: 'right' },
      5: { cellWidth: 45 },
    },
    styles: {
      cellPadding: 3,
      lineColor: [200, 200, 200],
      lineWidth: 0.1,
    },
    didParseCell: function (data: any) {
      // Only apply color to body cells, not header cells
      // Header cells have section === 'head' or row.index < 0
      if (data.column.index === 4 && data.section === 'body' && data.row.index >= 0) {
        // Get transaction type from original transactions array
        const rowIndex = data.row.index;
        const transactionType = transactions[rowIndex]?.type;
        if (transactionType === 'income') {
          data.cell.styles.textColor = [34, 139, 34]; // Green for income
        } else if (transactionType === 'expense') {
          data.cell.styles.textColor = [220, 20, 60]; // Red for expense
        }
      }
      // Ensure header cells keep white text color
      if (data.section === 'head' && data.column.index === 4) {
        data.cell.styles.textColor = 255; // White for header
      }
    },
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }

  // Generate filename
  let filename = 'transactions';
  if (downloadYear !== 'all' && downloadMonth !== 'all') {
    const monthName = months.find(m => m.value === downloadMonth)?.label || '';
    filename = `transactions-${monthName}-${downloadYear}`;
  } else if (downloadYear !== 'all') {
    filename = `transactions-${downloadYear}`;
  } else if (downloadMonth !== 'all') {
    const monthName = months.find(m => m.value === downloadMonth)?.label || '';
    filename = `transactions-${monthName}`;
  } else {
    filename = 'transactions';
  }

  // Save PDF
  doc.save(`${filename}.pdf`);
}

