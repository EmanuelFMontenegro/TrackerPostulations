import { useCallback, useEffect, useState, useTransition } from "react";
import type { JobApplication } from "../../domain/job";
import { useRepository } from "../../app/RepositoryProvider";

export function useApplications() {
  const repo = useRepository();
  const [items, setItems] = useState<JobApplication[]>([]);
  const [isPending, startTransition] = useTransition();

  const refresh = useCallback(async () => {
    const data = await repo.list();
    startTransition(() => {
      setItems(data);
    });
  }, [repo]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const create = useCallback(
    async (data: Omit<JobApplication, "id">) => {
      await repo.create(data);
      await refresh();
    },
    [repo, refresh]
  );

  const update = useCallback(
    async (data: JobApplication) => {
      await repo.update(data);
      await refresh();
    },
    [repo, refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      await repo.remove(id);
      await refresh();
    },
    [repo, refresh]
  );

  const clear = useCallback(
    async () => {
      await repo.clear();
      await refresh();
    },
    [repo, refresh]
  );

  return { items, create, update, remove, clear, isPending };
}
