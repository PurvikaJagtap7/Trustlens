"use client";

import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import type { SellerData, ScoreResult } from "@/lib/types";

interface MetricsGridProps {
  sellerData: SellerData;
  scoreResult: ScoreResult;
}

const tiles = [
  { key: "deliveryScore", label: "Delivery Score", icon: "📦", value: (d: SellerData) => `${d.deliveryScore}%` },
  { key: "returnRate", label: "Return Rate", icon: "🔄", value: (d: SellerData) => `${d.returnRate}%` },
  { key: "rating", label: "Rating", icon: "⭐", value: (d: SellerData) => d.rating.toFixed(1) },
  { key: "responseTime", label: "Response Time", icon: "⚡", value: (d: SellerData) => `${d.responseTime}h` },
  { key: "yearsActive", label: "Years Active", icon: "📅", value: (d: SellerData) => `${d.yearsActive}y` },
  { key: "stability", label: "Stability", icon: "🛡️", value: (_: SellerData, r: ScoreResult) => `${r.stabilityIndex}` },
];

export function MetricsGrid({ sellerData, scoreResult }: MetricsGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {tiles.map((tile, i) => (
        <motion.div
          key={tile.key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Card className="hover:shadow-md hover:scale-[1.02] transition-all cursor-default">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <span>{tile.icon}</span> {tile.label}
              </p>
              <p className="text-xl font-bold mt-1">
                {tile.key === "stability"
                  ? tile.value(sellerData, scoreResult)
                  : tile.value(sellerData)}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
