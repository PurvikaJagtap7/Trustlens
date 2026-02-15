"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import type { SellerData, ScoreResult } from "@/lib/types";

interface StabilityIndexProps {
  stabilityIndex: number;
  sellerData: SellerData;
}

export function StabilityIndex({ stabilityIndex, sellerData }: StabilityIndexProps) {
  const color =
    stabilityIndex >= 70 ? "#22c55e" : stabilityIndex >= 40 ? "#f59e0b" : "#ef4444";
  const r = 50;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (stabilityIndex / 100) * circumference;

  const deliveryConsistency = Math.min(100, sellerData.deliveryScore + 5);
  const ratingConsistency = Math.max(0, 100 - (sellerData.ratingVelocity ?? 0) / 5);
  const returnConsistency = Math.max(0, 100 - sellerData.returnRate * 3);

  const verdict =
    stabilityIndex >= 70
      ? "Highly Consistent Seller"
      : stabilityIndex >= 40
        ? "Some Inconsistencies Detected"
        : "Unstable Performance Pattern";

  return (
    <Card>
      <CardHeader className="pb-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="font-semibold cursor-help">📊 Stability Index</span>
            </TooltipTrigger>
            <TooltipContent>
              <p>Measures consistency of delivery, ratings, and return patterns over time.</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          <svg width={120} height={120} className="overflow-visible">
            <circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke="var(--muted)"
              strokeWidth={8}
            />
            <circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke={color}
              strokeWidth={8}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
              style={{ transition: "stroke-dashoffset 0.6s ease-out" }}
            />
            <text
              x="60"
              y="65"
              textAnchor="middle"
              className="text-lg font-bold fill-foreground"
            >
              {stabilityIndex}
            </text>
          </svg>
        </div>
        <div className="space-y-2">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Delivery Consistency</span>
              <span>{deliveryConsistency}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${deliveryConsistency}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Rating Consistency</span>
              <span>{Math.round(ratingConsistency)}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${ratingConsistency}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Return Consistency</span>
              <span>{Math.round(returnConsistency)}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${returnConsistency}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </div>
        </div>
        <p
          className="text-sm font-medium text-center pt-2"
          style={{ color }}
        >
          {verdict}
        </p>
      </CardContent>
    </Card>
  );
}
