"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TrustScoreGaugeProps {
  score: number;
  grade: string;
  riskLevel: string;
  trend: string;
  trendIcon: string;
  trendColor: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: { width: 80, stroke: 6, fontSize: "text-lg" },
  md: { width: 140, stroke: 8, fontSize: "text-2xl" },
  lg: { width: 220, stroke: 12, fontSize: "text-4xl" },
};

export function TrustScoreGauge({
  score,
  grade,
  riskLevel,
  trend,
  trendIcon,
  trendColor,
  size = "lg",
}: TrustScoreGaugeProps) {
  const [mounted, setMounted] = useState(false);
  const { width, stroke, fontSize } = sizeMap[size];
  const r = (width - stroke) / 2;
  const circumference = Math.PI * r;
  const offset = circumference - (score / 100) * circumference;

  useEffect(() => setMounted(true), []);

  const fillColor =
    score >= 75 ? "#22c55e" : score >= 45 ? "#f59e0b" : "#ef4444";

  return (
    <div className={cn("flex flex-col items-center", size === "sm" && "flex-row gap-2")}>
      <div className="relative" style={{ width, height: width / 2 + stroke }}>
        <svg
          width={width}
          height={width / 2 + stroke}
          viewBox={`0 0 ${width} ${width / 2 + stroke}`}
          className="overflow-visible"
        >
          <path
            d={`M ${stroke / 2} ${width / 2} A ${r} ${r} 0 0 1 ${width - stroke / 2} ${width / 2}`}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <motion.path
            d={`M ${stroke / 2} ${width / 2} A ${r} ${r} 0 0 1 ${width - stroke / 2} ${width / 2}`}
            fill="none"
            stroke={fillColor}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{
              strokeDashoffset: mounted ? offset : circumference,
            }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>
        <div
          className="absolute inset-0 flex flex-col items-center justify-end pb-2"
          style={{ paddingBottom: stroke + 8 }}
        >
          <motion.span
            className={cn("font-black text-foreground", fontSize)}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            {score}
          </motion.span>
          <span className="text-xs font-medium text-muted-foreground">{grade}</span>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-2 flex-wrap justify-center">
        <span
          className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
          style={{ backgroundColor: fillColor }}
        >
          {riskLevel}
        </span>
        <span className="text-sm" style={{ color: trendColor }}>
          {trendIcon} {trend}
        </span>
      </div>
    </div>
  );
}
