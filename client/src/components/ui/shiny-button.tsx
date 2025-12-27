import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";
import { Loader2 } from "lucide-react";

interface ShinyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "accent" | "destructive" | "ghost";
  isLoading?: boolean;
}

export const ShinyButton = forwardRef<HTMLButtonElement, ShinyButtonProps>(
  ({ className, variant = "primary", isLoading, children, disabled, ...props }, ref) => {
    
    const variants = {
      primary: "bg-primary text-primary-foreground shadow-[0_4px_0_0_rgb(180,130,0)] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_rgb(180,130,0)] active:translate-y-[4px] active:shadow-none",
      secondary: "bg-secondary text-secondary-foreground shadow-[0_4px_0_0_rgba(0,0,0,0.5)] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_rgba(0,0,0,0.5)] active:translate-y-[4px] active:shadow-none",
      accent: "bg-accent text-accent-foreground shadow-[0_4px_0_0_rgb(20,120,60)] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_rgb(20,120,60)] active:translate-y-[4px] active:shadow-none",
      destructive: "bg-destructive text-destructive-foreground shadow-[0_4px_0_0_rgb(120,20,20)] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_rgb(120,20,20)] active:translate-y-[4px] active:shadow-none",
      ghost: "bg-transparent text-muted-foreground hover:bg-muted/20 shadow-none border border-transparent hover:border-muted/20",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center rounded-xl px-6 py-3 font-display font-bold text-sm tracking-wider uppercase transition-all duration-100 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
ShinyButton.displayName = "ShinyButton";
