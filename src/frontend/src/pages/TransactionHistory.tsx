import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetAccountTransactions } from '../hooks/useTransactions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import TransactionRow from '../components/TransactionRow';
import { History, Loader2, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';

export default function TransactionHistory() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const [accountNumber, setAccountNumber] = useState<bigint | null>(null);
  const { data: transactions, isLoading } = useGetAccountTransactions(accountNumber);

  const isAuthenticated = !!identity;

  useEffect(() => {
    if (isAuthenticated) {
      const storedAccountNumber = localStorage.getItem('accountNumber');
      if (storedAccountNumber) {
        setAccountNumber(BigInt(storedAccountNumber));
      }
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="max-w-md space-y-6 animate-fade-in">
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <LogIn className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Login Required</h1>
          <p className="text-lg text-muted-foreground">Please log in to view your transaction history.</p>
          <Button onClick={login} disabled={isLoggingIn} size="lg" className="gap-2">
            {isLoggingIn ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Logging in...
              </>
            ) : (
              <>
                <LogIn className="h-5 w-5" />
                Login
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  if (!accountNumber) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No account found. Please create an account first.</p>
      </div>
    );
  }

  const sortedTransactions = transactions
    ? [...transactions].sort((a, b) => Number(b.timestamp - a.timestamp))
    : [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-warning bg-clip-text text-transparent">
          Transaction History
        </h1>
        <p className="text-muted-foreground">View all your account transactions</p>
      </div>

      <Card className="shadow-warm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <History className="h-5 w-5" />
            All Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : sortedTransactions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <History className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">No transactions yet</p>
              <p className="text-sm mt-2">Your transaction history will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Balance After</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedTransactions.map((transaction) => (
                    <TransactionRow key={transaction.id.toString()} transaction={transaction} />
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
