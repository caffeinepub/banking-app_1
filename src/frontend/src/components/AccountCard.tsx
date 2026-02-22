import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, CreditCard, Hash } from 'lucide-react';
import { AccountType } from '../backend';
import type { Account } from '../backend';
import { Skeleton } from '@/components/ui/skeleton';

interface AccountCardProps {
  account: Account | undefined;
  isLoading: boolean;
}

export default function AccountCard({ account, isLoading }: AccountCardProps) {
  const formatBalance = (balance: bigint) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(balance) / 100);
  };

  const formatAccountNumber = (accountNumber: bigint) => {
    const numStr = accountNumber.toString();
    return numStr.replace(/(\d{3})(?=\d)/g, '$1-');
  };

  const getAccountTypeLabel = (type: AccountType) => {
    if (type === AccountType.checking) return 'Checking Account';
    if (type === AccountType.savings) return 'Savings Account';
    return 'Account';
  };

  if (isLoading) {
    return (
      <Card className="shadow-warm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Account Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-10 w-40" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-6 w-36" />
            </div>
            <div>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-6 w-32" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!account) {
    return null;
  }

  return (
    <Card className="shadow-warm border-primary/20 animate-fade-in">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Wallet className="h-5 w-5" />
          Account Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Current Balance</p>
          <p className="text-4xl font-bold text-foreground">{formatBalance(account.balance)}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border/50">
          <div className="flex items-start gap-3">
            <Hash className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Account Number</p>
              <p className="text-base font-semibold text-foreground">{formatAccountNumber(account.accountNumber)}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CreditCard className="h-5 w-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm text-muted-foreground">Account Type</p>
              <p className="text-base font-semibold text-foreground">{getAccountTypeLabel(account.accountType)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
