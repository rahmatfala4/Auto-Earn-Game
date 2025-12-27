import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, Zap, User, Settings, LogOut, CreditCard } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export function Sidebar() {
  const [location] = useLocation();
  const { logout, user } = useAuth();

  const navItems = [
    { href: "/", icon: Home, label: "Empire" },
    { href: "/upgrades", icon: Zap, label: "Upgrades" },
    { href: "/withdraw", icon: CreditCard, label: "Withdraw" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-20 md:w-64 bg-card border-r border-border/50 hidden md:flex flex-col z-50">
      <div className="p-6 border-b border-border/50">
        <h1 className="font-display text-xl md:text-2xl text-primary bg-clip-text text-transparent bg-gradient-to-r from-primary to-yellow-200">
          <span className="hidden md:inline">Tycoon</span>
          <span className="md:hidden">T</span>
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive
                    ? "bg-primary/10 text-primary font-bold shadow-sm border border-primary/20"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                <span className="hidden md:block font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} alt="Profile" className="w-8 h-8 rounded-full border border-border" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
              <span className="text-xs font-bold">{user?.firstName?.[0] || "U"}</span>
            </div>
          )}
          <div className="hidden md:block overflow-hidden">
            <p className="text-sm font-bold truncate">{user?.firstName || "Tycoon"}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        
        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden md:inline font-bold">Logout</span>
        </button>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const [location] = useLocation();
  
  const navItems = [
    { href: "/", icon: Home },
    { href: "/withdraw", icon: CreditCard },
    { href: "/profile", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full bg-card/90 backdrop-blur-lg border-t border-border md:hidden z-50 pb-safe">
      <div className="flex justify-around items-center p-4">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "p-3 rounded-xl transition-colors cursor-pointer",
                isActive ? "bg-primary/20 text-primary" : "text-muted-foreground"
              )}>
                <item.icon className="w-6 h-6" />
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
