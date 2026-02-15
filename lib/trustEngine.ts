import type { SellerData, ScoreResult } from "./types";

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Deterministic seed from seller id for stable mock values
function seedFromId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h << 5) - h + id.charCodeAt(i);
  return Math.abs(h);
}

function stableVariation(id: string, index: number): number {
  const s = seedFromId(id);
  return ((s * (index + 1)) % 21) - 10; // -10 to +10
}

export function calculateTrustScore(seller: SellerData): ScoreResult {
  const rating = typeof seller.rating === "number" ? seller.rating : 4.0;
  const totalReviews = typeof seller.totalReviews === "number" ? seller.totalReviews : 0;
  const positivePercent = typeof seller.positivePercent === "number" ? seller.positivePercent : 80;
  const deliveryScoreInput = typeof seller.deliveryScore === "number" ? seller.deliveryScore : 80;
  const returnRate = typeof seller.returnRate === "number" ? seller.returnRate : 10;
  const responseTime = typeof seller.responseTime === "number" ? seller.responseTime : 24;
  const yearsActive = typeof seller.yearsActive === "number" ? seller.yearsActive : 1;
  const refundRate = typeof seller.refundRate === "number" ? seller.refundRate : 8;
  const disputeCount = typeof seller.disputeCount === "number" ? seller.disputeCount : 0;
  const ratingVelocity = typeof seller.ratingVelocity === "number" ? seller.ratingVelocity : 50;

  let reviewAuthenticityScore = positivePercent;
  if (positivePercent > 97) reviewAuthenticityScore -= 15;
  reviewAuthenticityScore -= Math.min(disputeCount * 3, 20);
  reviewAuthenticityScore = clamp(reviewAuthenticityScore, 0, 100);

  const deliveryScore = clamp(deliveryScoreInput, 0, 100);

  let returnAndRefundScore = 100 - returnRate * 2 - refundRate * 1.5;
  if (isNaN(returnAndRefundScore)) returnAndRefundScore = 0;
  returnAndRefundScore = clamp(returnAndRefundScore, 0, 100);

  let responseScore: number;
  if (responseTime <= 2) responseScore = 100;
  else if (responseTime <= 6) responseScore = 85;
  else if (responseTime <= 12) responseScore = 70;
  else if (responseTime <= 24) responseScore = 50;
  else if (responseTime <= 48) responseScore = 30;
  else responseScore = 10;

  const longevityScore = clamp(yearsActive * 20, 0, 100);
  const ratingScore = clamp((rating / 5) * 100, 0, 100);

  const breakdown = {
    reviewAuthenticity: {
      score: reviewAuthenticityScore,
      weight: 25,
      label: "Review Authenticity",
    },
    delivery: { score: deliveryScore, weight: 20, label: "Delivery Performance" },
    returnRefund: { score: returnAndRefundScore, weight: 15, label: "Return & Refund Rate" },
    responsiveness: { score: responseScore, weight: 15, label: "Seller Responsiveness" },
    longevity: { score: longevityScore, weight: 10, label: "Account Longevity" },
    rating: { score: ratingScore, weight: 15, label: "Overall Rating" },
  };

  const finalScoreRaw =
    breakdown.reviewAuthenticity.score * 0.25 +
    breakdown.delivery.score * 0.2 +
    breakdown.returnRefund.score * 0.15 +
    breakdown.responsiveness.score * 0.15 +
    breakdown.longevity.score * 0.1 +
    breakdown.rating.score * 0.15;
  const finalScore = Math.round(clamp(finalScoreRaw, 0, 100));

  let riskLevel: "LOW" | "MODERATE" | "HIGH";
  let riskColor: string;
  if (finalScore >= 75) {
    riskLevel = "LOW";
    riskColor = "#22c55e";
  } else if (finalScore >= 45) {
    riskLevel = "MODERATE";
    riskColor = "#f59e0b";
  } else {
    riskLevel = "HIGH";
    riskColor = "#ef4444";
  }

  const variation = stableVariation(seller.id, 0);
  const stabilityIndex = Math.round(clamp(finalScore + variation, 0, 100));

  let trend: "RISING" | "STABLE" | "FALLING";
  let trendIcon: string;
  let trendColor: string;
  if (stabilityIndex >= finalScore + 3) {
    trend = "RISING";
    trendIcon = "↑";
    trendColor = "#22c55e";
  } else if (stabilityIndex <= finalScore - 3) {
    trend = "FALLING";
    trendIcon = "↓";
    trendColor = "#ef4444";
  } else {
    trend = "STABLE";
    trendIcon = "→";
    trendColor = "#94a3b8";
  }

  const burstDetected = ratingVelocity > 200;
  const tooPositive = positivePercent > 97;
  let suspiciousCount = 0;
  if (burstDetected) suspiciousCount++;
  if (tooPositive) suspiciousCount++;

  let flaggedPercent = 0;
  if (burstDetected) flaggedPercent += 8;
  if (tooPositive) flaggedPercent += 6;
  if (ratingVelocity > 300) flaggedPercent += 10;
  if (disputeCount > 5) flaggedPercent += 5;
  flaggedPercent = Math.min(100, flaggedPercent);

  const suspiciousReviewFlags = {
    count: suspiciousCount,
    burstDetected,
    tooPositive,
    hasFakeSignals: suspiciousCount > 0,
    flaggedPercent,
  };

  let aiVerdict: string;
  if (riskLevel === "LOW" && !suspiciousReviewFlags.hasFakeSignals) {
    aiVerdict = "Highly reliable seller with consistent delivery performance";
  } else if (riskLevel === "LOW" && suspiciousReviewFlags.hasFakeSignals) {
    aiVerdict = "Generally reliable seller but review patterns warrant a closer look";
  } else if (riskLevel === "MODERATE" && returnAndRefundScore < 60) {
    aiVerdict =
      "Moderate risk — high return or refund rates may signal quality issues";
  } else if (riskLevel === "MODERATE") {
    aiVerdict =
      "Moderate risk — mixed signals across delivery, reviews, and responsiveness";
  } else if (riskLevel === "HIGH" && suspiciousReviewFlags.hasFakeSignals) {
    aiVerdict =
      "High risk — suspicious review patterns and poor responsiveness detected";
  } else {
    aiVerdict =
      "High risk — significant issues across reliability and customer experience";
  }

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const now = new Date();
  const trendData: { month: string; score: number; predicted?: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthVariation = stableVariation(seller.id, i + 1);
    const monthScore = Math.round(clamp(finalScore + monthVariation, 0, 100));
    trendData.push({
      month: monthNames[d.getMonth()],
      score: monthScore,
      predicted: false,
    });
  }
  const trendOffset = trend === "RISING" ? 5 : trend === "FALLING" ? -5 : 0;
  for (let i = 1; i <= 2; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const jitter = stableVariation(seller.id, 10 + i) * 0.5;
    trendData.push({
      month: monthNames[d.getMonth()],
      score: Math.round(clamp(finalScore + trendOffset + jitter, 0, 100)),
      predicted: true,
    });
  }

  let scoreGrade: string;
  if (finalScore >= 90) scoreGrade = "A+";
  else if (finalScore >= 80) scoreGrade = "A";
  else if (finalScore >= 70) scoreGrade = "B+";
  else if (finalScore >= 60) scoreGrade = "B";
  else if (finalScore >= 45) scoreGrade = "C";
  else scoreGrade = "D";

  let confidenceLevel: "HIGH" | "MEDIUM" | "LOW";
  let confidenceReason: string;
  if (totalReviews > 5000 && yearsActive >= 2) {
    confidenceLevel = "HIGH";
    confidenceReason = `Based on ${totalReviews.toLocaleString()} reviews over ${yearsActive} years`;
  } else if (totalReviews > 500 || yearsActive >= 1) {
    confidenceLevel = "MEDIUM";
    confidenceReason = `Based on ${totalReviews.toLocaleString()} reviews over ${yearsActive} year${yearsActive === 1 ? "" : "s"}`;
  } else {
    confidenceLevel = "LOW";
    confidenceReason = "Limited data — score may not be fully accurate";
  }

  const deliveryDelayChance = Math.round(
    clamp(
      Math.max(5, (100 - deliveryScore) * 0.4 + returnRate * 0.3),
      0,
      100
    )
  );
  const reviewManipulationChance = Math.round(
    clamp(
      (ratingVelocity > 200 ? 35 : 10) + (positivePercent > 97 ? 20 : 0),
      0,
      100
    )
  );
  const overallRiskNextMonth = Math.round(
    clamp((100 - finalScore) * 0.5 + disputeCount * 3, 0, 100)
  );

  const spikeEvents: { date: string; description: string; severity: "low" | "medium" | "high" }[] = [];
  if (ratingVelocity > 300) {
    spikeEvents.push({
      date: "2 months ago",
      description: `Unusual rating burst — ${ratingVelocity} reviews in 48hrs`,
      severity: "high",
    });
  }
  if (disputeCount > 5) {
    spikeEvents.push({
      date: "3 weeks ago",
      description: "Multiple dispute filings detected",
      severity: "medium",
    });
  }
  if (positivePercent > 97) {
    spikeEvents.push({
      date: "last month",
      description: "Abnormally high positive review ratio detected",
      severity: "low",
    });
  }

  return {
    finalScore,
    breakdown,
    riskLevel,
    riskColor,
    stabilityIndex,
    trend,
    trendIcon,
    trendColor,
    suspiciousReviewFlags,
    aiVerdict,
    trendData,
    scoreGrade,
    confidenceLevel,
    confidenceReason,
    riskPrediction: {
      deliveryDelayChance,
      reviewManipulationChance,
      overallRiskNextMonth,
    },
    spikeEvents,
  };
}

export interface PersonalWeights {
  delivery: number;
  returns: number;
  response: number;
  authenticity: number;
  longevity: number;
  rating: number;
}

const DEFAULT_WEIGHTS: PersonalWeights = {
  delivery: 20,
  returns: 15,
  response: 15,
  authenticity: 25,
  longevity: 10,
  rating: 15,
};

export function personalizedScore(
  sellerData: SellerData,
  weights: PersonalWeights = DEFAULT_WEIGHTS
): number {
  const result = calculateTrustScore(sellerData);
  const sum =
    weights.delivery +
    weights.returns +
    weights.response +
    weights.authenticity +
    weights.longevity +
    weights.rating;
  if (sum <= 0) return result.finalScore;
  const w = {
    delivery: weights.delivery / sum,
    returnRefund: weights.returns / sum,
    responsiveness: weights.response / sum,
    reviewAuthenticity: weights.authenticity / sum,
    longevity: weights.longevity / sum,
    rating: weights.rating / sum,
  };
  const score =
    result.breakdown.reviewAuthenticity.score * w.reviewAuthenticity +
    result.breakdown.delivery.score * w.delivery +
    result.breakdown.returnRefund.score * w.returnRefund +
    result.breakdown.responsiveness.score * w.responsiveness +
    result.breakdown.longevity.score * w.longevity +
    result.breakdown.rating.score * w.rating;
  return Math.round(clamp(score, 0, 100));
}

export { DEFAULT_WEIGHTS };

export function compareSellers(
  seller1Result: ScoreResult,
  seller2Result: ScoreResult
): {
  winner: 1 | 2 | "tie";
  scoreDiff: number;
  advantages: { seller1: string[]; seller2: string[] };
  recommendation: string;
} {
  const score1 = seller1Result.finalScore ?? 0;
  const score2 = seller2Result.finalScore ?? 0;
  let winner: 1 | 2 | "tie" =
    score1 > score2 ? 1 : score2 > score1 ? 2 : "tie";
  const advantages = { seller1: [] as string[], seller2: [] as string[] };
  const b1 = seller1Result.breakdown;
  const b2 = seller2Result.breakdown;
  const pairs: [keyof typeof b1, string][] = [
    ["reviewAuthenticity", "Review Authenticity"],
    ["delivery", "Delivery Performance"],
    ["returnRefund", "Return & Refund Rate"],
    ["responsiveness", "Seller Responsiveness"],
    ["longevity", "Account Longevity"],
    ["rating", "Overall Rating"],
  ];
  for (const [key, label] of pairs) {
    const s1 = b1[key]?.score ?? 0;
    const s2 = b2[key]?.score ?? 0;
    if (s1 > s2) advantages.seller1.push(label);
    else if (s2 > s1) advantages.seller2.push(label);
  }
  const scoreDiff = Math.abs(score1 - score2);
  let recommendation: string;
  if (winner === "tie") {
    recommendation =
      "Both sellers are similar in overall trust score — review individual metrics before deciding.";
  } else {
    const winnerAdv = winner === 1 ? advantages.seller1 : advantages.seller2;
    const advSummary =
      winnerAdv.length === 0
        ? "slightly stronger trust signals overall."
        : winnerAdv.length === 1
          ? `better ${winnerAdv[0].toLowerCase()}.`
          : `better ${winnerAdv.slice(0, 2).map((s) => s.toLowerCase()).join(" and ")}.`;
    recommendation = `Seller ${winner} is the safer choice — ${scoreDiff} points higher with ${advSummary}`;
  }
  return { winner, scoreDiff, advantages, recommendation };
}
