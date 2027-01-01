import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Changes a cached list after a mutation, without losing the change to a fetch that started
 * before it. Used by the message and post mutations.
 *
 * @packageDocumentation
 */

export async function updateCachedList<Item>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  update: (items: Item[]) => Item[],
): Promise<void> {
  if (queryClient.getQueryData<Item[]>(queryKey) === undefined) {
    // Still on its first load, which may have started before the change: wait, then load again.
    await queryClient.refetchQueries({ queryKey });
    await queryClient.invalidateQueries({ queryKey });
    return;
  }
  await queryClient.cancelQueries({ queryKey });
  queryClient.setQueryData<Item[]>(queryKey, (items) => items && update(items));
}
