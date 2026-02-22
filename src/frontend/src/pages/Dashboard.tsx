import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useUserProfile';
import { useGetAccount, useCreateAccount } from '../hooks/useAccount';
import { useGetAccountTransactions } from '../hooks/useTransactions';
import AccountCard from '../components/AccountCard';
import RecentActivityCard from '../components/RecentActivityCard';
import CreateAccountPrompt from '../components/CreateAccountPrompt';
import { Button } from '@/components/ui/button';
import { LogIn, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import type { AccountType } from '../backend';

export default function Dashboard() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const [accountNumber, setAccountNumber] = useState<bigint | null>(null);
  const { data: account, isLoading: accountLoading } = useGetAccount(accountNumber);
  const { data: transactions, isLoading: transactionsLoading } = useGetAccountTransactions(accountNumber);
  const { mutate: createAccount, isPending: isCreatingAccount } = useCreateAccount();

  const isAuthenticated = !!identity;

  // Try to load account number from localStorage
  useEffect(() => {
    if (isAuthenticated && userProfile) {
      const storedAccountNumber = localStorage.getItem('accountNumber');
      if (storedAccountNumber) {
        setAccountNumber(BigInt(storedAccountNumber));
      }
    }
  }, [isAuthenticated, userProfile]);

  const handleCreateAccount = (accountType: AccountType) => {
    createAccount(accountType, {
      onSuccess: (newAccountNumber) => {
        setAccountNumber(newAccountNumber);
        localStorage.setItem('accountNumber', newAccountNumber.toString());
        toast.success('Account created successfully!');
      },
      onError: (error) => {
        toast.error('Failed to create account: ' + error.message);
      },
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="max-w-md space-y-6 animate-fade-in">
          <div className="w-20 h-20 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <LogIn className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-warning bg-clip-text text-transparent">
            Welcome to FriendlyBank
          </h1>
          <p className="text-lg text-muted-foreground">
            Your trusted partner for secure and simple banking. Please log in to access your account.
          </p>
          <Button onClick={login} disabled={isLoggingIn} size="lg" className="gap-2">
            {isLoggingIn ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Logging in...
              </>
            ) : (
              <>
                <LogIn className="h-5 w-5" />
                Login to Get Started
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  if (profileLoading || (isAuthenticated && !userProfile)) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!accountNumber) {
    return <CreateAccountPrompt onCreateAccount={handleCreateAccount} isPending={isCreatingAccount} />;
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden shadow-warm-lg animate-fade-in">
        <img
          src="/assets/generated/hero-banner.dim_1200x400.png"
          alt="Welcome Banner"
          className="w-full h-48 md:h-64 object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-warning/60 flex items-center">
          <div className="container px-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
              Welcome back, {userProfile?.name}! 👋
            </h1>
            <p className="text-white/90 text-lg">Here's your account overview</p>
          </div>
        </div>
      </div>

      {/* Account Overview and Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <AccountCard account={account} isLoading={accountLoading} />
        <RecentActivityCard transactions={transactions} isLoading={transactionsLoading} />
      </div>
    </div>
  );
}
