import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Hook to fetch game progress for a specific child
 */
export function useGameProgress(childId: string) {
  return useQuery({
    queryKey: ['gameProgress', childId],
    queryFn: async () => {
      if (!childId) return null;
      const { data } = await axios.get(`${API_BASE}/game-progress/${childId}`);
      return data.data;
    },
    enabled: !!childId,
  });
}

/**
 * Hook to fetch game statistics
 */
export function useGameStats(childId: string, period = 'all', gameType?: string) {
  return useQuery({
    queryKey: ['gameStats', childId, period, gameType],
    queryFn: async () => {
      if (!childId) return null;
      const params = new URLSearchParams();
      if (period) params.append('period', period);
      if (gameType) params.append('gameType', gameType);
      
      const { data } = await axios.get(
        `${API_BASE}/game-progress/${childId}/stats?${params.toString()}`
      );
      return data.data;
    },
    enabled: !!childId,
  });
}

/**
 * Hook to fetch badges earned by a child
 */
export function useBadges(childId: string) {
  return useQuery({
    queryKey: ['badges', childId],
    queryFn: async () => {
      if (!childId) return null;
      const { data } = await axios.get(`${API_BASE}/game-progress/${childId}/badges`);
      return data.data;
    },
    enabled: !!childId,
  });
}

/**
 * Hook to save game progress
 */
export function useSaveGameProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (progressData: {
      childId: string;
      gameType: string;
      score: number;
      maxScore?: number;
      timeSpent?: number;
      difficulty?: 'easy' | 'medium' | 'hard';
    }) => {
      const { data } = await axios.post(
        `${API_BASE}/game-progress`,
        progressData
      );
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['gameProgress', variables.childId],
      });
      queryClient.invalidateQueries({
        queryKey: ['gameStats', variables.childId],
      });
      queryClient.invalidateQueries({
        queryKey: ['badges', variables.childId],
      });
    },
  });
}

/**
 * Hook to save multiple game progress records
 */
export function useSaveGameProgressBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (records: any[]) => {
      const { data } = await axios.post(
        `${API_BASE}/game-progress/batch`,
        { records }
      );
      return data;
    },
    onSuccess: () => {
      // Invalidate all progress queries
      queryClient.invalidateQueries({
        queryKey: ['gameProgress'],
      });
      queryClient.invalidateQueries({
        queryKey: ['gameStats'],
      });
    },
  });
}

export default {
  useGameProgress,
  useGameStats,
  useBadges,
  useSaveGameProgress,
  useSaveGameProgressBatch,
};
