import { ShinyButton } from "@/components/ui/shiny-button";
import { motion } from "framer-motion";
import { Rocket, TrendingUp, Users } from "lucide-react";

export default function LoginPage() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl mx-auto space-y-8"
        >
          <div className="inline-block p-4 rounded-3xl bg-primary/10 border border-primary/20 mb-4 shadow-[0_0_30px_rgba(234,179,8,0.2)]">
            <Rocket className="w-16 h-16 text-primary" />
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60 drop-shadow-sm">
            Virtual<br />
            <span className="text-primary">Business Tycoon</span>
          </h1>

          <p className="text-xl text-muted-foreground font-light max-w-lg mx-auto leading-relaxed">
            Build your empire from a lemonade stand to a global conglomerate. 
            Automate revenue, upgrade businesses, and dominate the market.
          </p>

          <div className="pt-8">
            <ShinyButton 
              onClick={handleLogin} 
              className="text-lg px-12 py-6 rounded-2xl shadow-[0_10px_40px_rgba(234,179,8,0.3)] hover:shadow-[0_20px_60px_rgba(234,179,8,0.5)]"
            >
              Start Your Empire
            </ShinyButton>
            <p className="mt-4 text-sm text-muted-foreground">
              Powered by Replit Auth • Secure & Persistent
            </p>
          </div>
        </motion.div>
      </main>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-t border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="p-8 border-r border-white/5 flex flex-col items-center text-center gap-4">
          <div className="p-3 bg-accent/10 rounded-full text-accent">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg">Automate Growth</h3>
          <p className="text-sm text-muted-foreground">Unlock managers to run businesses while you sleep.</p>
        </div>
        <div className="p-8 border-r border-white/5 flex flex-col items-center text-center gap-4">
          <div className="p-3 bg-primary/10 rounded-full text-primary">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg">Compete Globally</h3>
          <p className="text-sm text-muted-foreground">Climb the leaderboard and prove your worth.</p>
        </div>
        <div className="p-8 flex flex-col items-center text-center gap-4">
          <div className="p-3 bg-secondary rounded-full text-white">
            <Rocket className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg">Infinite Scale</h3>
          <p className="text-sm text-muted-foreground">Prestige systems allow for unlimited progression.</p>
        </div>
      </div>
    </div>
  );
}
