"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthContext } from "@/providers/Providers";
import { useSavedSellers } from "@/hooks/useSavedSellers";
import { Navbar } from "@/components/layout/Navbar";
import { Select } from "@/components/ui/select";
import { SellerComparison } from "@/components/dashboard/SellerComparison";
import { TrustScoreGauge } from "@/components/dashboard/TrustScoreGauge";
import { TrustTrendChart } from "@/components/dashboard/TrustTrendChart";
import { MOCK_SELLERS } from "@/lib/mockData";
import { calculateTrustScore } from "@/lib/trustEngine";
import type { SavedSeller } from "@/lib/types";

export default function ComparePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading } = useAuthContext();
  const { sellers } = useSavedSellers(user?.uid ?? null);
  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/");
  }, [user, loading, router]);

  useEffect(() => {
    const q = searchParams.get("sellers");
    if (q) {
      const parts = q.split(",").map((s) => s.trim());
      if (parts[0]) setIdA(parts[0]);
      if (parts[1]) setIdB(parts[1]);
    } else if (sellers.length >= 2) {
      setIdA(sellers[0].sellerId);
      setIdB(sellers[1].sellerId);
    } else if (sellers.length === 1) {
      setIdA(sellers[0].sellerId);
    }
  }, [searchParams, sellers]);

  const list: SavedSeller[] =
    sellers.length > 0
      ? sellers
      : MOCK_SELLERS.map((m) => ({
          sellerId: m.id,
          sellerData: m,
          scoreResult: calculateTrustScore(m),
          savedAt: m.savedAt,
          category: m.category,
          userNotes: "",
        }));

  const sellerA = list.find((s) => s.sellerId === idA);
  const sellerB = list.find((s) => s.sellerId === idB);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-6">
        <h1 className="text-2xl font-bold">Compare Sellers</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Seller A</label>
            <Select value={idA} onChange={(e) => setIdA(e.target.value)} className="w-full">
              <option value="">Select</option>
              {list.map((s) => (
                <option key={s.sellerId} value={s.sellerId}>
                  {s.sellerData?.name ?? s.sellerId}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Seller B</label>
            <Select value={idB} onChange={(e) => setIdB(e.target.value)} className="w-full">
              <option value="">Select</option>
              {list.map((s) => (
                <option key={s.sellerId} value={s.sellerId}>
                  {s.sellerData?.name ?? s.sellerId}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <SellerComparison sellers={list} />

        {sellerA && sellerB && sellerA.scoreResult && sellerB.scoreResult && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-border p-4 flex flex-col items-center">
                <p className="font-semibold mb-2">{sellerA.sellerData?.name}</p>
                <TrustScoreGauge
                  score={sellerA.scoreResult.finalScore}
                  grade={sellerA.scoreResult.scoreGrade}
                  riskLevel={sellerA.scoreResult.riskLevel}
                  trend={sellerA.scoreResult.trend}
                  trendIcon={sellerA.scoreResult.trendIcon}
                  trendColor={sellerA.scoreResult.trendColor}
                  size="md"
                />
              </div>
              <div className="rounded-xl border border-border p-4 flex flex-col items-center">
                <p className="font-semibold mb-2">{sellerB.sellerData?.name}</p>
                <TrustScoreGauge
                  score={sellerB.scoreResult.finalScore}
                  grade={sellerB.scoreResult.scoreGrade}
                  riskLevel={sellerB.scoreResult.riskLevel}
                  trend={sellerB.scoreResult.trend}
                  trendIcon={sellerB.scoreResult.trendIcon}
                  trendColor={sellerB.scoreResult.trendColor}
                  size="md"
                />
              </div>
            </div>
            <div className="rounded-xl border border-border p-4">
              <p className="font-semibold mb-2">Trust trend comparison</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TrustTrendChart
                  trendData={sellerA.scoreResult.trendData}
                  sellerName={sellerA.sellerData?.name ?? "A"}
                />
                <TrustTrendChart
                  trendData={sellerB.scoreResult.trendData}
                  sellerName={sellerB.sellerData?.name ?? "B"}
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
