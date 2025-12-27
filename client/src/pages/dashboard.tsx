import { useGameState, useClick } from "@/hooks/use-game";
import { useWatchAd } from "@/hooks/use-ads";
import { Sidebar, MobileNav } from "@/components/layout/sidebar";
import { ShinyButton } from "@/components/ui/shiny-button";
import { BusinessCard } from "@/components/game/business-card";
import { BUSINESS_TYPES } from "@shared/schema";
import { NumberFlow } from "@/components/ui/number-flow";
import { Coins, Loader2, MousePointer2, Play } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function Dashboard() {
  const { data: gameState, isLoading } = useGameState();
  const clickMutation = useClick();
  const { watchAd, isWatching } = useWatchAd();
  const [clickEffects, setClickEffects] = useState<{id: number, x: number, y: number, val: number}[]>([]);

  if (isLoading || !gameState) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
          <p className="font-display text-muted-foreground animate-pulse">Loading Empire...</p>
        </div>
      </div>
    );
  }

  const handleBigClick = (e: React.MouseEvent) => {
    // Optimistic UI effect
    const id = Date.now();
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setClickEffects(prev => [...prev, { id, x, y, val: gameState.clickPower }]);
    setTimeout(() => {
      setClickEffects(prev => prev.filter(p => p.id !== id));
    }, 1000);

    clickMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-0 md:pl-64">
      <Sidebar />
      
      <main className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        {/* Header Stats */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-card to-card/0 p-6 rounded-3xl border border-white/5 shadow-2xl">
          <div>
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Current Balance</h2>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/20 rounded-xl text-primary">
                <Coins className="w-8 h-8" />
              </div>
              <div className="font-mono text-4xl md:text-5xl font-bold text-white tracking-tighter">
                $<NumberFlow value={gameState.balance} />
              </div>
            </div>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-secondary/50 px-4 py-2 rounded-xl text-right">
              <p className="text-xs text-muted-foreground uppercase">Click Power</p>
              <p className="font-mono font-bold text-accent">+${gameState.clickPower}</p>
            </div>
            <button
              onClick={() => watchAd()}
              disabled={isWatching}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 px-6 py-2 rounded-xl text-white font-bold flex items-center gap-2 transition-all"
            >
              <Play className="w-4 h-4" />
              {isWatching ? "Watching..." : "Watch Ad"}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Clicker Area */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-card/50 rounded-3xl p-8 border border-white/5 text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors duration-500" />
              
              <h3 className="font-display text-xl mb-6 relative z-10">Generate Capital</h3>
              
              <button
                onClick={handleBigClick}
                className="relative w-48 h-48 mx-auto rounded-full bg-gradient-to-b from-primary to-yellow-600 shadow-[0_10px_30px_rgba(234,179,8,0.4)] hover:scale-105 active:scale-95 active:shadow-none transition-all duration-100 flex items-center justify-center group/btn"
              >
                <div className="absolute inset-2 rounded-full border-2 border-white/20" />
                <MousePointer2 className="w-20 h-20 text-white drop-shadow-md group-hover/btn:rotate-12 transition-transform duration-300" />
                
                {/* Click Particles */}
                <AnimatePresence>
                  {clickEffects.map(effect => (
                    <motion.div
                      key={effect.id}
                      initial={{ opacity: 1, y: 0, scale: 0.5 }}
                      animate={{ opacity: 0, y: -100, scale: 1.5 }}
                      exit={{ opacity: 0 }}
                      className="absolute font-display font-bold text-3xl text-white pointer-events-none z-50 whitespace-nowrap"
                      style={{ left: effect.x, top: effect.y }}
                    >
                      +${effect.val}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </button>
              
              <p className="mt-8 text-sm text-muted-foreground relative z-10">
                Click to earn manually while your businesses work.
              </p>
            </div>
          </div>

          {/* Business Grid */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-display text-xl px-2 flex items-center gap-2">
              <span className="w-2 h-8 bg-primary rounded-full" />
              Your Businesses
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BUSINESS_TYPES.map((business) => (
                <BusinessCard 
                  key={business.id} 
                  type={business} 
                  state={gameState} 
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
