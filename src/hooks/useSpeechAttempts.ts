import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { SpeechAttempt } from '@/lib/store';

export function useSpeechAttempts(childId?: string) {
  return useQuery<SpeechAttempt[]>({
    queryKey: ['speech', childId],
    queryFn: async () => (await api.get('/speech', { params: { childId } })).data,
    enabled: !!childId,
    staleTime: 30_000,
  });
}

export function useAddSpeechAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (attempt: Omit<SpeechAttempt, '_id' | 'userId'>) => {
      const res = await api.post('/speech', attempt);
      return res.data as SpeechAttempt;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['speech'] });
      queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
}
