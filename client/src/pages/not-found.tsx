import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";
import { ShinyButton } from "@/components/ui/shiny-button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground p-4">
      <div className="max-w-md w-full glass-panel p-8 rounded-3xl text-center space-y-6">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-destructive" />
        </div>
        
        <h1 className="font-display text-4xl font-bold">404 Lost</h1>
        <p className="text-muted-foreground">
          You've wandered off the business map. This territory is unclaimed.
        </p>

        <Link href="/">
          <ShinyButton className="w-full">Return to HQ</ShinyButton>
        </Link>
      </div>
    </div>
  );
}
