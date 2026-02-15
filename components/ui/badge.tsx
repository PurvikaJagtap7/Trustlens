"use client";

import { type HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "destructive" | "success";
}

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "default" && "bg-accent text-white",
        variant === "secondary" && "bg-muted text-muted-foreground",
        variant === "outline" && "border border-border",
        variant === "destructive" && "bg-red-600/90 text-white",
        variant === "success" && "bg-green-600/90 text-white",
        className
      )}
      {...props}
    />
  )
);
Badge.displayName = "Badge";
export { Badge };
