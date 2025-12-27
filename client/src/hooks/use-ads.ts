import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useWatchAd() {
  const queryClient = useQueryClient();
  
  const mutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(api.game.watchAd.path, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: Failed to watch ad`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game/state"] });
    },
  });
  
  return {
    watchAd: mutation.mutate,
    isWatching: mutation.isPending,
    earnedFromAd: mutation.data?.earned,
  };
}
