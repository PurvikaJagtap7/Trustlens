"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuthContext } from "@/providers/Providers";
import { useSavedSellers } from "@/hooks/useSavedSellers";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { TrustScoreGauge } from "@/components/dashboard/TrustScoreGauge";
import { TrustTrendChart } from "@/components/dashboard/TrustTrendChart";
import { FakeReviewPanel } from "@/components/dashboard/FakeReviewPanel";
import { SpikeDetection } from "@/components/dashboard/SpikeDetection";
import { MetricsGrid } from "@/components/dashboard/MetricsGrid";
import { StabilityIndex } from "@/components/dashboard/StabilityIndex";
import { ConfidenceScore } from "@/components/dashboard/ConfidenceScore";
import { RiskPrediction } from "@/components/dashboard/RiskPrediction";
import { AIInsightCard } from "@/components/dashboard/AIInsightCard";
import { PersonalizedScore } from "@/components/dashboard/PersonalizedScore";
import { MOCK_SELLERS } from "@/lib/mockData";
import { calculateTrustScore } from "@/lib/trustEngine";
import type { SellerData, ScoreResult, SavedSeller } from "@/lib/types";

export default function SellerPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { user, loading: authLoading } = useAuthContext();
  const { sellers, loading: sellersLoading, updateSellerNotes } = useSavedSellers(user?.uid ?? null);
  const [seller, setSeller] = useState<SavedSeller | null>(null);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/");
  }, [user, authLoading, router]);

  useEffect(() => {
    const saved = sellers.find((s) => s.sellerId === id);
    if (saved) {
      setSeller(saved);
      setNotes(saved.userNotes ?? "");
    } else {
      const mock = MOCK_SELLERS.find((m) => m.id === id);
      if (mock) {
        const scoreResult = calculateTrustScore(mock);
        setSeller({
          sellerId: mock.id,
          sellerData: mock,
          scoreResult,
          savedAt: mock.savedAt,
          category: mock.category,
          userNotes: "",
        });
        setNotes("");
      } else setSeller(null);
    }
  }, [id, sellers]);

  const handleNotesBlur = () => {
    if (user && seller && seller.sellerId && notes !== (seller.userNotes ?? "")) {
      updateSellerNotes(seller.sellerId, notes);
    }
  };

  if (authLoading || (user && sellersLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="p-6 text-center">
          <p className="text-muted-foreground">Seller not found.</p>
          <Button asChild className="mt-4">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  const data = seller.sellerData as SellerData;
  const score = seller.scoreResult as ScoreResult;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link href="/dashboard">← Back</Link>
          </Button>
          <nav className="text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">{data.name}</span>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">{data.name}</h1>
          <span className="rounded-full bg-muted px-2 py-0.5 text-sm capitalize">{data.marketplace}</span>
          <span className="rounded-full px-2 py-0.5 text-sm" style={{ backgroundColor: `${score.riskColor}20`, color: score.riskColor }}>{data.category}</span>
          <span className="text-sm text-muted-foreground">Saved {new Date(seller.savedAt).toLocaleDateString()}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-xl border border-border p-6 flex justify-center">
              <TrustScoreGauge
                score={score.finalScore}
                grade={score.scoreGrade}
                riskLevel={score.riskLevel}
                trend={score.trend}
                trendIcon={score.trendIcon}
                trendColor={score.trendColor}
                size="lg"
              />
            </div>
            <div className="rounded-xl border border-border p-4">
              <TrustTrendChart trendData={score.trendData} sellerName={data.name} />
            </div>
            <FakeReviewPanel
              suspiciousReviewFlags={score.suspiciousReviewFlags}
              ratingVelocity={data.ratingVelocity}
              positivePercent={data.positivePercent}
              totalReviews={data.totalReviews}
            />
            <SpikeDetection spikeEvents={score.spikeEvents} />
          </div>
          <div className="lg:col-span-2 space-y-6">
            <MetricsGrid sellerData={data} scoreResult={score} />
            <StabilityIndex stabilityIndex={score.stabilityIndex} sellerData={data} />
            <ConfidenceScore
              confidenceLevel={score.confidenceLevel}
              confidenceReason={score.confidenceReason}
              totalReviews={data.totalReviews}
              yearsActive={data.yearsActive}
              stabilityIndex={score.stabilityIndex}
            />
            <RiskPrediction riskPrediction={score.riskPrediction} />
            <AIInsightCard scoreResult={score} sellerData={data} />
          </div>
        </div>

        <PersonalizedScore sellerData={data} standardScore={score.finalScore} />

        <div className="rounded-xl border border-border p-4">
          <label className="text-sm font-medium mb-2 block">Your notes</label>
          <textarea
            className="w-full min-h-[100px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleNotesBlur}
            placeholder="Add notes about this seller..."
          />
        </div>
      </main>
    </div>
  );
}
