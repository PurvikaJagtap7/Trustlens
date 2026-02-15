"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import Link from "next/link";
import { motion } from "framer-motion";
import { compareSellers } from "@/lib/trustEngine";
import type { SavedSeller } from "@/lib/types";

interface SellerComparisonProps {
  sellers: SavedSeller[];
}

const categories = [
  { key: "reviewAuthenticity", label: "Review Authenticity" },
  { key: "delivery", label: "Delivery Performance" },
  { key: "returnRefund", label: "Return & Refund" },
  { key: "responsiveness", label: "Responsiveness" },
  { key: "longevity", label: "Account Longevity" },
  { key: "rating", label: "Overall Rating" },
];

export function SellerComparison({ sellers }: SellerComparisonProps) {
  const [idA, setIdA] = useState(sellers[0]?.sellerId ?? "");
  const [idB, setIdB] = useState(sellers[1]?.sellerId ?? "");

  const sellerA = sellers.find((s) => s.sellerId === idA);
  const sellerB = sellers.find((s) => s.sellerId === idB);
  const result =
    sellerA?.scoreResult && sellerB?.scoreResult
      ? compareSellers(sellerA.scoreResult, sellerB.scoreResult)
      : null;

  if (sellers.length < 2) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Save more sellers to compare them
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <span className="font-semibold">⚖️ Side-by-Side Comparison</span>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Seller A</label>
            <Select
              value={idA}
              onChange={(e) => setIdA(e.target.value)}
              className="w-full"
            >
              {sellers.map((s) => (
                <option key={s.sellerId} value={s.sellerId}>
                  {s.sellerData?.name ?? s.sellerId}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Seller B</label>
            <Select
              value={idB}
              onChange={(e) => setIdB(e.target.value)}
              className="w-full"
            >
              {sellers.map((s) => (
                <option key={s.sellerId} value={s.sellerId}>
                  {s.sellerData?.name ?? s.sellerId}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {sellerA && sellerB && result && (
          <>
            <div className="space-y-3">
              {categories.map(({ key, label }) => {
                const scoreA =
                  sellerA.scoreResult?.breakdown?.[key as keyof typeof sellerA.scoreResult.breakdown]
                    ?.score ?? 0;
                const scoreB =
                  sellerB.scoreResult?.breakdown?.[key as keyof typeof sellerB.scoreResult.breakdown]
                    ?.score ?? 0;
                const winner =
                  scoreA > scoreB ? "A" : scoreB > scoreA ? "B" : null;
                return (
                  <div
                    key={key}
                    className="grid grid-cols-[minmax(100px,1fr)_1fr_auto_1fr] gap-2 items-center"
                  >
                    <span className="text-sm text-muted-foreground truncate">{label}</span>
                    <div className="flex items-center gap-2">
                      <div
                        className={`h-3 rounded flex-1 max-w-[120px] transition-all ${
                          winner === "A" ? "bg-accent" : "bg-muted"
                        }`}
                        style={{ width: `${scoreA}%` }}
                      />
                      <span className="text-sm w-8">{scoreA}</span>
                    </div>
                    <span className="text-xs text-muted-foreground w-8 text-center">
                      vs
                    </span>
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-sm w-8">{scoreB}</span>
                      <div
                        className={`h-3 rounded flex-1 max-w-[120px] transition-all ${
                          winner === "B" ? "bg-accent" : "bg-muted"
                        }`}
                        style={{ width: `${scoreB}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="rounded-lg bg-accent/10 border border-accent/30 p-4 text-center">
              <p className="font-medium">
                {result.winner === "tie"
                  ? "Tie — review individual metrics"
                  : `Seller ${result.winner} is the safer choice`}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {result.recommendation}
              </p>
              {result.winner !== "tie" && (
                <Button asChild className="mt-3" size="sm">
                  <Link
                    href={`/seller/${
                      result.winner === 1 ? sellerA.sellerId : sellerB.sellerId
                    }`}
                  >
                    Detailed Report
                  </Link>
                </Button>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
