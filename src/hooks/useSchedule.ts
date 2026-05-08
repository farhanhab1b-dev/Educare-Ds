import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ScheduleItem } from '@/lib/store';

export function useSchedule(childId?: string) {
  return useQuery<ScheduleItem[]>({
    queryKey: ['schedule', childId],
    queryFn: async () => {
      if (!childId) return [];
      const res = await api.get('/schedule', { params: { childId } });
      // Normalise _id → id for the UI
      return res.data.map((item: ScheduleItem) => ({
        ...item,
        id: item._id ?? item.id,
      }));
    },
    enabled: !!childId,
    staleTime: 15_000,
  });
}

export function useSaveSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ childId, items }: { childId: string; items: ScheduleItem[] }) => {
      const res = await api.post('/schedule', { childId, items });
      return res.data as ScheduleItem[];
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['schedule', variables.childId] });
    },
  });
}

export function useToggleScheduleItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, childId }: { id: string; childId: string }) => {
      const res = await api.patch(`/schedule/${id}/toggle`);
      return { data: res.data, childId };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['schedule', result.childId] });
    },
  });
}
