import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { GameState } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

// ============================================
// GAME HOOKS
// ============================================

export function useGameState() {
  return useQuery({
    queryKey: [api.game.get.path],
    queryFn: async () => {
      const res = await fetch(api.game.get.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch game state");
      return api.game.get.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Sync every 5s
  });
}

export function useClick() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.game.click.path, {
        method: api.game.click.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Click failed");
      return api.game.click.responses[200].parse(await res.json());
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: [api.game.get.path] });
      const previousState = queryClient.getQueryData<GameState>([api.game.get.path]);

      if (previousState) {
        queryClient.setQueryData<GameState>([api.game.get.path], {
          ...previousState,
          balance: previousState.balance + previousState.clickPower,
        });
      }
      return { previousState };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousState) {
        queryClient.setQueryData([api.game.get.path], context.previousState);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [api.game.get.path] });
    },
  });
}

export function usePurchaseBusiness() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (businessId: string) => {
      const res = await fetch(api.game.purchase.path, {
        method: api.game.purchase.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId }),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Purchase failed");
      }
      return api.game.purchase.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.game.get.path], data);
      toast({
        title: "Business Acquired!",
        description: "Your empire is growing.",
        variant: "default",
      });
    },
    onError: (error) => {
      toast({
        title: "Purchase Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useUpgradeBusiness() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (businessId: string) => {
      const res = await fetch(api.game.upgrade.path, {
        method: api.game.upgrade.method, // NOTE: api.game.upgrade has path 'api/game/upgrade' in manifest, careful with slashes
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId }),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Upgrade failed");
      }
      return api.game.upgrade.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.game.get.path], data);
      toast({
        title: "Upgrade Successful!",
        description: "Production increased.",
      });
    },
    onError: (error) => {
      toast({
        title: "Upgrade Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
