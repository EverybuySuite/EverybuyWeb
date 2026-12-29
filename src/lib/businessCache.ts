import { cancelBusinessRequests } from './businessRequests';
import { queryClient } from './queryClient';

/** Finish cancellation and eviction before publishing the next business to React. */
export async function clearBusinessCache() {
  cancelBusinessRequests();
  await queryClient.cancelQueries();
  queryClient.removeQueries({ queryKey: ['business'] });
}
