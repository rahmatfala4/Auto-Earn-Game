import { useAuth } from "@/hooks/use-auth";
import { Sidebar, MobileNav } from "@/components/layout/sidebar";
import { ShinyButton } from "@/components/ui/shiny-button";
import { User, LogOut, Shield } from "lucide-react";

export default function Profile() {
  const { user, logout, isLoggingOut } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-0 md:pl-64">
      <Sidebar />
      
      <main className="max-w-4xl mx-auto p-4 md:p-8 space-y-8">
        <h1 className="font-display text-3xl">Executive Profile</h1>

        <div className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8">
          <div className="relative">
            {user.profileImageUrl ? (
              <img 
                src={user.profileImageUrl} 
                alt="Profile" 
                className="w-32 h-32 rounded-full border-4 border-primary shadow-xl"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-secondary flex items-center justify-center border-4 border-primary shadow-xl">
                <span className="text-4xl font-bold font-display text-muted-foreground">
                  {user.firstName?.[0] || "T"}
                </span>
              </div>
            )}
            <div className="absolute bottom-0 right-0 bg-accent text-white p-2 rounded-full border-4 border-card">
              <Shield className="w-5 h-5" />
            </div>
          </div>

          <div className="text-center md:text-left space-y-2 flex-1">
            <h2 className="text-2xl font-bold">{user.firstName} {user.lastName}</h2>
            <p className="text-muted-foreground font-mono">{user.email}</p>
            <div className="pt-4 flex flex-wrap justify-center md:justify-start gap-3">
              <div className="px-3 py-1 bg-primary/20 text-primary rounded-full text-xs font-bold uppercase tracking-wider">
                CEO
              </div>
              <div className="px-3 py-1 bg-secondary text-muted-foreground rounded-full text-xs font-bold uppercase tracking-wider">
                ID: {user.id.slice(0, 8)}
              </div>
            </div>
          </div>

          <div className="w-full md:w-auto">
            <ShinyButton 
              variant="destructive" 
              onClick={() => logout()} 
              isLoading={isLoggingOut}
              className="w-full md:w-auto"
            >
              <LogOut className="w-4 h-4 mr-2" /> Sign Out
            </ShinyButton>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-display text-lg mb-4 text-muted-foreground">Statistics</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm">Account Created</span>
                <span className="font-mono text-sm text-primary">
                  {new Date(user.createdAt || "").toLocaleDateString()}
                </span>
              </div>
              {/* Add more stats here later */}
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-sm">Status</span>
                <span className="font-mono text-sm text-green-500">Active</span>
              </div>
            </div>
          </div>
          
          <div className="bg-card border border-border rounded-2xl p-6 flex items-center justify-center text-center text-muted-foreground">
            <div>
              <p className="mb-2">More settings coming soon...</p>
              <p className="text-xs opacity-50">Build v1.0.0</p>
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
