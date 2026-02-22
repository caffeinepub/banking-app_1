import { useQuery } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Transaction } from '../backend';

export function useGetAccountTransactions(accountNumber: bigint | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['transactions', accountNumber?.toString()],
    queryFn: async () => {
      if (!actor || !accountNumber) throw new Error('Actor or account number not available');
      return actor.getAccountTransactions(accountNumber);
    },
    enabled: !!actor && !actorFetching && accountNumber !== null,
  });
}
