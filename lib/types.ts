export interface SellerData {
  id: string;
  name: string;
  marketplace: "amazon" | "flipkart" | "other";
  category: string;
  rating: number;
  totalReviews: number;
  positivePercent: number;
  deliveryScore: number;
  returnRate: number;
  refundRate: number;
  responseTime: number;
  yearsActive: number;
  disputeCount: number;
  ratingVelocity: number;
  savedAt: string;
  notes?: string;
}

export interface ScoreResult {
  finalScore: number;
  breakdown: {
    reviewAuthenticity: { score: number; weight: number; label: string };
    delivery: { score: number; weight: number; label: string };
    returnRefund: { score: number; weight: number; label: string };
    responsiveness: { score: number; weight: number; label: string };
    longevity: { score: number; weight: number; label: string };
    rating: { score: number; weight: number; label: string };
  };
  riskLevel: "LOW" | "MODERATE" | "HIGH";
  riskColor: string;
  stabilityIndex: number;
  trend: "RISING" | "STABLE" | "FALLING";
  trendIcon: string;
  trendColor: string;
  suspiciousReviewFlags: {
    count: number;
    burstDetected: boolean;
    tooPositive: boolean;
    hasFakeSignals: boolean;
    flaggedPercent: number;
  };
  aiVerdict: string;
  trendData: { month: string; score: number; predicted?: boolean }[];
  scoreGrade: string;
  confidenceLevel: "HIGH" | "MEDIUM" | "LOW";
  confidenceReason: string;
  riskPrediction: {
    deliveryDelayChance: number;
    reviewManipulationChance: number;
    overallRiskNextMonth: number;
  };
  spikeEvents: {
    date: string;
    description: string;
    severity: "low" | "medium" | "high";
  }[];
}

export interface UserCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  sellerCount: number;
}

export interface SavedSeller {
  sellerId: string;
  sellerData: SellerData;
  scoreResult: ScoreResult;
  savedAt: string;
  category: string;
  userNotes: string;
}
