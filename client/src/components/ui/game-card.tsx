import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GameCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function GameCard({ children, className, ...props }: GameCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "glass-panel rounded-2xl p-6 relative overflow-hidden",
        "bg-gradient-to-br from-card to-card/90",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
