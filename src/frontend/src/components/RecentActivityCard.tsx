import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, ArrowUpRight, ArrowDownRight, ArrowLeftRight } from 'lucide-react';
import { TransactionType } from '../backend';
import type { Transaction } from '../backend';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';

interface RecentActivityCardProps {
  transactions: Transaction[] | undefined;
  isLoading: boolean;
}

export default function RecentActivityCard({ transactions, isLoading }: RecentActivityCardProps) {
  const formatAmount = (amount: bigint) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(amount) / 100);
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return new Intl.DateTimeFormat('en-US', {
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

  const getTransactionColor = (type: TransactionType) => {
    if (type === TransactionType.deposit) return 'text-success';
    return 'text-destructive';
  };

  if (isLoading) {
    return (
      <Card className="shadow-warm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div>
                  <Skeleton className="h-4 w-32 mb-2" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-5 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const recentTransactions = transactions?.slice(0, 5) || [];

  return (
    <Card className="shadow-warm animate-fade-in">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-primary">
          <Clock className="h-5 w-5" />
          Recent Activity
        </CardTitle>
        {transactions && transactions.length > 5 && (
          <Link to="/transactions">
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary">
              View All
            </Button>
          </Link>
        )}
      </CardHeader>
      <CardContent>
        {recentTransactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No transactions yet</p>
            <p className="text-sm mt-1">Your activity will appear here</p>
          </div>
        ) : (
          <div className="space-y-1">
            {recentTransactions.map((transaction) => (
              <div
                key={transaction.id.toString()}
                className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full bg-accent ${getTransactionColor(transaction.transactionType)}`}>
                    {getTransactionIcon(transaction.transactionType)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{transaction.description}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(transaction.timestamp)}</p>
                  </div>
                </div>
                <p className={`font-semibold ${getTransactionColor(transaction.transactionType)}`}>
                  {transaction.transactionType === TransactionType.deposit ? '+' : '-'}
                  {formatAmount(transaction.amount)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
