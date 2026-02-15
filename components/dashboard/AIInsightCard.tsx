"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ScoreResult, SellerData } from "@/lib/types";

interface AIInsightCardProps {
  scoreResult: ScoreResult;
  sellerData: SellerData;
}

export function AIInsightCard({ scoreResult, sellerData }: AIInsightCardProps) {
  const { deliveryScore, returnRate, responseTime, yearsActive } = sellerData;
  const { suspiciousReviewFlags } = scoreResult;

  const bullets: string[] = [];
  if (deliveryScore > 85) bullets.push("✅ Exceptional delivery performance");
  else if (deliveryScore < 60) bullets.push("⚠️ Below-average delivery reliability");
  if (returnRate < 5) bullets.push("✅ Very low return rate — quality indicator");
  else if (returnRate > 20) bullets.push("🚨 High return rate detected");
  if (responseTime <= 6) bullets.push("✅ Responds within 6 hours");
  else if (responseTime > 48) bullets.push("⚠️ Slow response time reported");
  if (yearsActive >= 4) bullets.push(`✅ Established seller — ${yearsActive}+ years active`);
  if (suspiciousReviewFlags?.hasFakeSignals) bullets.push("⚠️ Review authenticity concerns");

  const displayBullets = bullets.slice(0, 3);
  const riskColor =
    scoreResult.riskLevel === "LOW"
      ? "from-green-500/10 to-emerald-500/5"
      : scoreResult.riskLevel === "MODERATE"
        ? "from-amber-500/10 to-yellow-500/5"
        : "from-red-500/10 to-rose-500/5";

  return (
    <Card className={`bg-gradient-to-br ${riskColor} border-border`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <span className="font-semibold">🤖 AI Insight</span>
          <Badge variant="secondary" className="text-xs">
            Powered by behavioral analysis
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <blockquote className="text-base font-medium border-l-4 border-accent pl-4 italic">
          &ldquo;{scoreResult.aiVerdict}&rdquo;
        </blockquote>
        <ul className="space-y-1.5">
          {displayBullets.map((b, i) => (
            <li key={i} className="text-sm">
              {b}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
