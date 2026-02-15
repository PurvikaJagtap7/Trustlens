"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ScoreResult } from "@/lib/types";

interface FakeReviewPanelProps {
  suspiciousReviewFlags: ScoreResult["suspiciousReviewFlags"];
  ratingVelocity: number;
  positivePercent: number;
  totalReviews: number;
}

export function FakeReviewPanel({
  suspiciousReviewFlags,
  ratingVelocity,
  positivePercent,
  totalReviews,
}: FakeReviewPanelProps) {
  const hasSignals = suspiciousReviewFlags?.hasFakeSignals ?? false;
  const flaggedPercent = suspiciousReviewFlags?.flaggedPercent ?? 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold">🤖 Fake Review Analysis</span>
          <Badge variant={hasSignals ? "destructive" : "success"}>
            {hasSignals ? "Flags detected" : "Authentic"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {hasSignals ? (
          <>
            <div className="text-center">
              <span
                className={`text-3xl font-black ${flaggedPercent > 10 ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"}`}
              >
                {flaggedPercent}%
              </span>
              <p className="text-sm text-muted-foreground mt-1">
                reviews flagged suspicious
              </p>
            </div>
            <div className="grid gap-3">
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">Burst Detection</span>
                  <Badge variant={suspiciousReviewFlags?.burstDetected ? "destructive" : "secondary"}>
                    {suspiciousReviewFlags?.burstDetected ? "Detected" : "Not detected"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Sudden review spikes may indicate coordinated activity
                </p>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">Sentiment Anomaly</span>
                  <Badge variant={positivePercent > 97 ? "destructive" : "secondary"}>
                    {positivePercent > 97 ? "Too positive" : "Normal"}
                  </Badge>
                </div>
                <Progress value={positivePercent} className="h-2 mt-1" />
                <p className="text-xs text-muted-foreground mt-1">
                  Positive ratio: {positivePercent}% {positivePercent > 97 && "— unusually high"}
                </p>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">Velocity Pattern</span>
                  <Badge variant={ratingVelocity > 200 ? "destructive" : "secondary"}>
                    {ratingVelocity}/month
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {ratingVelocity > 200
                    ? "Review posting speed exceeds typical patterns"
                    : "Within expected range"}
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-4 text-center">
            <p className="text-green-700 dark:text-green-400 font-medium">✅ Reviews appear authentic</p>
            <p className="text-sm text-muted-foreground mt-1">
              No burst, sentiment, or velocity anomalies in {totalReviews.toLocaleString()} reviews
            </p>
          </div>
        )}
        <p className="text-xs text-muted-foreground pt-2 border-t border-border">
          Detection Method: Pattern Analysis + Statistical Modeling
        </p>
      </CardContent>
    </Card>
  );
}
