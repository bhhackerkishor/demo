import React from "react";
import { cn } from "@/lib/utils"; // If not exists, we'll write lib/utils.ts next!

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
  hoverGlow?: boolean;
}

export function Card({ children, className, glow = false, hoverGlow = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "glass-panel rounded-2xl p-6 transition-all duration-300",
        glow && "border-primary/20 shadow-[0_0_25px_rgba(6,182,212,0.1)]",
        hoverGlow && "glass-panel-hover",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
