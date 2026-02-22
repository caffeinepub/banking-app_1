import { ArrowUpRight, ArrowDownRight, ArrowLeftRight } from 'lucide-react';
import { TransactionType } from '../backend';
import type { Transaction } from '../backend';
import { TableCell, TableRow } from '@/components/ui/table';

interface TransactionRowProps {
  transaction: Transaction;
}

export default function TransactionRow({ transaction }: TransactionRowProps) {
  const formatAmount = (amount: bigint) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(amount) / 100);
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  const getTransactionIcon = (type: TransactionType) => {
    if (type === TransactionType.deposit) return <ArrowDownRight className="h-4 w-4" />;
    if (type === TransactionType.withdrawal) return <ArrowUpRight className="h-4 w-4" />;
    if (type === TransactionType.transfer) return <ArrowLeftRight className="h-4 w-4" />;
    return null;
  };

  const getTransactionType = (type: TransactionType) => {
    if (type === TransactionType.deposit) return 'Deposit';
    if (type === TransactionType.withdrawal) return 'Withdrawal';
    if (type === TransactionType.transfer) return 'Transfer';
    return 'Unknown';
  };

  const getTransactionColor = (type: TransactionType) => {
    if (type === TransactionType.deposit) return 'text-success bg-success/10';
    return 'text-destructive bg-destructive/10';
  };

  const getAmountColor = (type: TransactionType) => {
    if (type === TransactionType.deposit) return 'text-success';
    return 'text-destructive';
  };

  return (
    <TableRow className="hover:bg-accent/50 transition-colors">
      <TableCell>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${getTransactionColor(transaction.transactionType)}`}>
            {getTransactionIcon(transaction.transactionType)}
          </div>
          <span className="font-medium">{getTransactionType(transaction.transactionType)}</span>
        </div>
      </TableCell>
      <TableCell>{transaction.description}</TableCell>
      <TableCell className="text-muted-foreground">{formatDate(transaction.timestamp)}</TableCell>
      <TableCell className={`text-right font-semibold ${getAmountColor(transaction.transactionType)}`}>
        {transaction.transactionType === TransactionType.deposit ? '+' : '-'}
        {formatAmount(transaction.amount)}
      </TableCell>
      <TableCell className="text-right text-muted-foreground">{formatAmount(transaction.balanceAfter)}</TableCell>
    </TableRow>
  );
}
