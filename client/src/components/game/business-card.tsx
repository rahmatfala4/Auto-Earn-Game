import { GameCard } from "@/components/ui/game-card";
import { ShinyButton } from "@/components/ui/shiny-button";
import { BUSINESS_TYPES, GameState } from "@shared/schema";
import { usePurchaseBusiness, useUpgradeBusiness } from "@/hooks/use-game";
import { DollarSign, TrendingUp, Clock, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface BusinessCardProps {
  type: typeof BUSINESS_TYPES[number];
  state: GameState;
}

export function BusinessCard({ type, state }: BusinessCardProps) {
  const purchase = usePurchaseBusiness();
  const upgrade = useUpgradeBusiness();
  
  const businessState = state.businesses[type.id];
  const isOwned = !!businessState;
  const level = businessState?.level || 0;
  
  // Calculate cost based on level (simple geometric progression)
  const cost = Math.floor(type.baseCost * Math.pow(1.15, level));
  const revenue = type.baseRevenue * (level || 1);
  const canAfford = state.balance >= cost;
  
  const handleAction = () => {
    if (isOwned) {
      upgrade.mutate(type.id);
    } else {
      purchase.mutate(type.id);
    }
  };
  
  const isLoading = purchase.isPending || upgrade.isPending;

  return (
    <GameCard className={cn(
      "flex flex-col gap-4 group transition-all duration-300",
      !isOwned && "opacity-80 grayscale hover:grayscale-0 hover:opacity-100"
    )}>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-bold text-foreground">{type.name}</h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1 font-mono">
            <Clock className="w-3 h-3" /> {(type.duration / 1000).toFixed(1)}s
          </p>
        </div>
        <div className="bg-secondary/50 px-3 py-1 rounded-full border border-white/5">
          <span className="text-xs font-mono font-bold text-primary">LVL {level}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 my-2">
        <div className="bg-black/20 p-2 rounded-lg">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Revenue</p>
          <div className="flex items-center gap-1 text-accent font-mono font-bold">
            <DollarSign className="w-3 h-3" />
            {revenue.toLocaleString()}
          </div>
        </div>
        <div className="bg-black/20 p-2 rounded-lg">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Upgrade Cost</p>
          <div className={cn("flex items-center gap-1 font-mono font-bold", canAfford ? "text-white" : "text-destructive")}>
            <DollarSign className="w-3 h-3" />
            {cost.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Progress Bar (Visual only for now, would connect to timer in real implementation) */}
      <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
        {isOwned && (
          <motion.div 
            className="h-full bg-accent shadow-[0_0_10px_rgba(34,197,94,0.5)]"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ 
              duration: type.duration / 1000, 
              repeat: Infinity, 
              ease: "linear" 
            }}
          />
        )}
      </div>

      <ShinyButton 
        variant={isOwned ? "accent" : "primary"} 
        className="w-full mt-auto"
        onClick={handleAction}
        disabled={!canAfford || isLoading}
        isLoading={isLoading}
      >
        {isOwned ? (
          <span className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Upgrade
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4" /> Unlock
          </span>
        )}
      </ShinyButton>
    </GameCard>
  );
}
