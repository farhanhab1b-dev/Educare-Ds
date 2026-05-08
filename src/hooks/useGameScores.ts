import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { GameScore } from '@/lib/store';

export function useGameScores(childId?: string) {
  return useQuery<GameScore[]>({
    queryKey: ['scores', childId],
    queryFn: async () => {
      const params = childId ? { childId } : {};
      const res = await api.get('/scores', { params });
      return res.data;
    },
    enabled: true,
    staleTime: 30_000,
  });
}

export function useAddGameScore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (score: Omit<GameScore, '_id' | 'userId'>) => {
      const res = await api.post('/scores', score);
      return res.data as GameScore;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['scores', variables.childId] });
      queryClient.invalidateQueries({ queryKey: ['scores'] });
    },
  });
}

// Admin: all scores for a specific child across all users
export function useChildScoresAdmin(childId?: string) {
  return useQuery<GameScore[]>({
    queryKey: ['admin-scores', childId],
    queryFn: async () => {
      const res = await api.get(`/scores/child/${childId}`);
      return res.data;
    },
    enabled: !!childId,
  });
}
