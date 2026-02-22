import { useState, useEffect } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetAccount } from '../hooks/useAccount';
import { useTransfer } from '../hooks/useTransfer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import TransferForm from '../components/TransferForm';
import TransferConfirmationDialog from '../components/TransferConfirmationDialog';
import { ArrowLeftRight, Loader2, LogIn, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Transfer() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const [accountNumber, setAccountNumber] = useState<bigint | null>(null);
  const { data: account, isLoading: accountLoading } = useGetAccount(accountNumber);
  const { mutate: transfer, isPending: isTransferring } = useTransfer();
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [transferData, setTransferData] = useState<{
    toAccountNumber: bigint;
    amount: bigint;
    description: string;
  } | null>(null);
  const [transferSuccess, setTransferSuccess] = useState(false);

  const isAuthenticated = !!identity;

  useEffect(() => {
    if (isAuthenticated) {
      const storedAccountNumber = localStorage.getItem('accountNumber');
      if (storedAccountNumber) {
        setAccountNumber(BigInt(storedAccountNumber));
      }
    }
  }, [isAuthenticated]);

  const handleFormSubmit = (data: { toAccountNumber: bigint; amount: bigint; description: string }) => {
    setTransferData(data);
    setShowConfirmation(true);
  };

  const handleConfirmTransfer = () => {
    if (!transferData || !accountNumber) return;

    transfer(
      {
        fromAccountNumber: accountNumber,
        toAccountNumber: transferData.toAccountNumber,
        amount: transferData.amount,
      },
      {
        onSuccess: () => {
          setShowConfirmation(false);
          setTransferSuccess(true);
          toast.success('Transfer completed successfully!');
          setTimeout(() => {
            setTransferSuccess(false);
            setTransferData(null);
          }, 3000);
        },
        onError: (error) => {
          setShowConfirmation(false);
          toast.error('Transfer failed: ' + error.message);
        },
      }
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="max-w-md space-y-6 animate-fade-in">
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <LogIn className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Login Required</h1>
          <p className="text-lg text-muted-foreground">Please log in to make transfers.</p>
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

  if (accountLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Account not found.</p>
      </div>
    );
  }

  if (transferSuccess) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-warm-lg border-success/50 animate-fade-in">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-success/10 flex items-center justify-center mb-6">
              <CheckCircle2 className="h-10 w-10 text-success" />
            </div>
            <h2 className="text-3xl font-bold mb-3 text-success">Transfer Successful!</h2>
            <p className="text-lg text-muted-foreground mb-6">Your money has been transferred successfully.</p>
            <Button onClick={() => setTransferSuccess(false)} size="lg">
              Make Another Transfer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-warning bg-clip-text text-transparent">
          Transfer Money
        </h1>
        <p className="text-muted-foreground">Send money to another account securely</p>
      </div>

      <Card className="shadow-warm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary">
            <ArrowLeftRight className="h-5 w-5" />
            Transfer Details
          </CardTitle>
          <CardDescription>Enter the recipient's information and transfer amount</CardDescription>
        </CardHeader>
        <CardContent>
          <TransferForm account={account} onSubmit={handleFormSubmit} isPending={isTransferring} />
        </CardContent>
      </Card>

      <TransferConfirmationDialog
        open={showConfirmation}
        onOpenChange={setShowConfirmation}
        onConfirm={handleConfirmTransfer}
        isPending={isTransferring}
        data={
          transferData && accountNumber
            ? {
                fromAccountNumber: accountNumber,
                toAccountNumber: transferData.toAccountNumber,
                amount: transferData.amount,
                description: transferData.description,
              }
            : null
        }
      />
    </div>
  );
}
