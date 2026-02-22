import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Account, AccountType } from '../backend';

export function useGetAccount(accountNumber: bigint | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Account>({
    queryKey: ['account', accountNumber?.toString()],
    queryFn: async () => {
      if (!actor || !accountNumber) throw new Error('Actor or account number not available');
      return actor.getAccount(accountNumber);
    },
    enabled: !!actor && !actorFetching && accountNumber !== null,
  });
}

export function useCreateAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (accountType: AccountType) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createAccount(accountType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account'] });
    },
  });
}

export function useDeposit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ accountNumber, amount }: { accountNumber: bigint; amount: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deposit(accountNumber, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
