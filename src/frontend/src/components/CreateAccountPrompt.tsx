import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wallet, PiggyBank } from 'lucide-react';
import { AccountType } from '../backend';

interface CreateAccountPromptProps {
  onCreateAccount: (type: AccountType) => void;
  isPending: boolean;
}

export default function CreateAccountPrompt({ onCreateAccount, isPending }: CreateAccountPromptProps) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8 animate-fade-in">
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary to-warning bg-clip-text text-transparent">
          Welcome to FriendlyBank! 🎉
        </h1>
        <p className="text-lg text-muted-foreground">Let's create your first account to get started</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-warm hover:shadow-warm-lg transition-all cursor-pointer border-2 hover:border-primary/50">
          <CardHeader>
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
              <Wallet className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Checking Account</CardTitle>
            <CardDescription className="text-base">Perfect for everyday transactions and expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Easy access to your funds
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Unlimited transactions
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Instant transfers
              </li>
            </ul>
            <Button
              onClick={() => onCreateAccount(AccountType.checking)}
              disabled={isPending}
              className="w-full"
              size="lg"
            >
              {isPending ? 'Creating...' : 'Create Checking Account'}
            </Button>
          </CardContent>
        </Card>

        <Card className="shadow-warm hover:shadow-warm-lg transition-all cursor-pointer border-2 hover:border-primary/50">
          <CardHeader>
            <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center mb-3">
              <PiggyBank className="h-6 w-6 text-warning" />
            </div>
            <CardTitle className="text-2xl">Savings Account</CardTitle>
            <CardDescription className="text-base">Ideal for building your financial future</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                Secure your savings
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                Grow your wealth
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                Plan for the future
              </li>
            </ul>
            <Button
              onClick={() => onCreateAccount(AccountType.savings)}
              disabled={isPending}
              className="w-full"
              size="lg"
              variant="outline"
            >
              {isPending ? 'Creating...' : 'Create Savings Account'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
