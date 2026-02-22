import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

export function useTransfer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      fromAccountNumber,
      toAccountNumber,
      amount,
    }: {
      fromAccountNumber: bigint;
      toAccountNumber: bigint;
      amount: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.transfer(fromAccountNumber, toAccountNumber, amount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
