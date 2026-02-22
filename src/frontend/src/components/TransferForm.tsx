import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { Account } from '../backend';

interface TransferFormProps {
  account: Account;
  onSubmit: (data: { toAccountNumber: bigint; amount: bigint; description: string }) => void;
  isPending: boolean;
}

export default function TransferForm({ account, onSubmit, isPending }: TransferFormProps) {
  const [toAccountNumber, setToAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!toAccountNumber.trim()) {
      setError('Please enter a recipient account number');
      return;
    }

    const accountNum = toAccountNumber.replace(/-/g, '');
    if (!/^\d+$/.test(accountNum)) {
      setError('Account number must contain only digits');
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    const amountInCents = Math.round(parseFloat(amount) * 100);
    if (amountInCents > Number(account.balance)) {
      setError('Insufficient funds for this transfer');
      return;
    }

    if (BigInt(accountNum) === account.accountNumber) {
      setError('Cannot transfer to the same account');
      return;
    }

    onSubmit({
      toAccountNumber: BigInt(accountNum),
      amount: BigInt(amountInCents),
      description: description.trim() || `Transfer to account ${accountNum}`,
    });
  };

  const formatBalance = (balance: bigint) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(balance) / 100);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="toAccount">Recipient Account Number</Label>
        <Input
          id="toAccount"
          placeholder="123-456-789"
          value={toAccountNumber}
          onChange={(e) => setToAccountNumber(e.target.value)}
          disabled={isPending}
        />
        <p className="text-xs text-muted-foreground">Enter the account number you want to transfer to</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="amount">Amount</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={isPending}
            className="pl-7"
          />
        </div>
        <p className="text-xs text-muted-foreground">Available balance: {formatBalance(account.balance)}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (Optional)</Label>
        <Textarea
          id="description"
          placeholder="What's this transfer for?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isPending}
          rows={3}
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full" size="lg">
        {isPending ? 'Processing...' : 'Continue to Review'}
      </Button>
    </form>
  );
}
