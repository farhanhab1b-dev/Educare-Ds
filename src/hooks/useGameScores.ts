import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { GameScore } from '@/lib/store';
import { useCurrentAssignmentId } from '@/lib/assignment-context';

export function useGameScores(childId?: string) {
  return useQuery<GameScore[]>({
    queryKey: ['scores', childId],
    queryFn: async () => (await api.get('/scores', { params: { childId } })).data,
    enabled: !!childId,
    staleTime: 30_000,
  });
}

// Records a finished game. When the game was opened from an assignment,
// the score is linked to it automatically.
export function useAddGameScore() {
  const queryClient = useQueryClient();
  const assignmentId = useCurrentAssignmentId();
  return useMutation({
    mutationFn: async (score: Omit<GameScore, '_id' | 'userId'>) => {
      const res = await api.post('/scores', { ...score, assignmentId: score.assignmentId ?? assignmentId });
      return res.data as GameScore;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scores'] });
      queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
}
