import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface TransferConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  data: {
    fromAccountNumber: bigint;
    toAccountNumber: bigint;
    amount: bigint;
    description: string;
  } | null;
}

export default function TransferConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  isPending,
  data,
}: TransferConfirmationDialogProps) {
  if (!data) return null;

  const formatAmount = (amount: bigint) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(amount) / 100);
  };

  const formatAccountNumber = (accountNumber: bigint) => {
    const numStr = accountNumber.toString();
    return numStr.replace(/(\d{3})(?=\d)/g, '$1-');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Confirm Transfer</DialogTitle>
          <DialogDescription>Please review the transfer details before confirming</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-center justify-between p-4 bg-accent rounded-lg">
            <div className="text-center flex-1">
              <p className="text-xs text-muted-foreground mb-1">From</p>
              <p className="font-semibold">{formatAccountNumber(data.fromAccountNumber)}</p>
            </div>
            <ArrowRight className="h-5 w-5 text-primary mx-4" />
            <div className="text-center flex-1">
              <p className="text-xs text-muted-foreground mb-1">To</p>
              <p className="font-semibold">{formatAccountNumber(data.toAccountNumber)}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Amount</span>
              <span className="text-2xl font-bold text-primary">{formatAmount(data.amount)}</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="text-muted-foreground">Description</span>
              <span className="text-right max-w-[60%] text-sm">{data.description}</span>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isPending}>
            {isPending ? 'Processing...' : 'Confirm Transfer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
