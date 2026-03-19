import { queryClient } from "../QueryProvider";
import { fetchEventsPaginated } from "../queries/events";

export async function eventsLoader(pageSize = 10) {
  const { items: initialEvents, has_more } = await fetchEventsPaginated(0, pageSize);

  queryClient.setQueryData(["events"], {
    pageParams: [0],
    pages: [{ items: initialEvents, has_more }],
  });

  return { initialEvents, pageSize };
}
