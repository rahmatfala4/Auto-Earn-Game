import { useEffect, useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

interface NumberFlowProps {
  value: number;
  format?: (v: number) => string;
  className?: string;
}

export function NumberFlow({ value, format, className }: NumberFlowProps) {
  const spring = useSpring(value, { mass: 0.8, stiffness: 75, damping: 15 });
  const display = useTransform(spring, (current) => 
    format ? format(Math.round(current)) : Math.round(current).toLocaleString()
  );

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span className={className}>{display}</motion.span>;
}
