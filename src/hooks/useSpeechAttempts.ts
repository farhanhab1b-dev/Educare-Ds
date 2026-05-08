import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { SpeechAttempt } from '@/lib/store';

export function useSpeechAttempts(childId?: string) {
  return useQuery<SpeechAttempt[]>({
    queryKey: ['speech', childId],
    queryFn: async () => {
      const params = childId ? { childId } : {};
      const res = await api.get('/speech', { params });
      return res.data;
    },
    enabled: true,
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
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['speech', variables.childId] });
      queryClient.invalidateQueries({ queryKey: ['speech'] });
    },
  });
}

// Admin: speech for any child
export function useChildSpeechAdmin(childId?: string) {
  return useQuery<SpeechAttempt[]>({
    queryKey: ['admin-speech', childId],
    queryFn: async () => {
      const res = await api.get(`/speech/child/${childId}`);
      return res.data;
    },
    enabled: !!childId,
  });
}
