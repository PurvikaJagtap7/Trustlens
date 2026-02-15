"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ScoreResult } from "@/lib/types";

interface ConfidenceScoreProps {
  confidenceLevel: ScoreResult["confidenceLevel"];
  confidenceReason: string;
  totalReviews: number;
  yearsActive: number;
  stabilityIndex: number;
}

export function ConfidenceScore({
  confidenceLevel,
  confidenceReason,
  totalReviews,
  yearsActive,
  stabilityIndex,
}: ConfidenceScoreProps) {
  const levelValue =
    confidenceLevel === "HIGH" ? 100 : confidenceLevel === "MEDIUM" ? 60 : 30;
  const color =
    confidenceLevel === "HIGH"
      ? "bg-green-600"
      : confidenceLevel === "MEDIUM"
        ? "bg-amber-500"
        : "bg-red-500";

  const factors = [
    totalReviews > 5000 && "✅ Large review sample",
    yearsActive >= 3 && "✅ Long history",
    totalReviews < 500 && "⚠️ Limited data",
    stabilityIndex >= 70 && "✅ Consistent patterns",
  ].filter(Boolean) as string[];

  return (
    <Card>
      <CardHeader>
        <span className="font-semibold">📊 Data Confidence</span>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col items-center gap-2">
          <Badge
            className={`text-sm px-3 py-1 ${color} text-white`}
          >
            {confidenceLevel}
          </Badge>
          <Progress value={levelValue} className="h-2 w-full" />
        </div>
        <p className="text-sm text-muted-foreground text-center">{confidenceReason}</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {factors.map((f, i) => (
            <span
              key={i}
              className="text-xs rounded-full bg-muted px-2 py-1 text-muted-foreground"
            >
              {f}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
