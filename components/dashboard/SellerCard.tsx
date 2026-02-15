"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { TrustScoreGauge } from "./TrustScoreGauge";
import type { SavedSeller } from "@/lib/types";

function relativeTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return days + " days ago";
  if (days < 30) return Math.floor(days / 7) + " weeks ago";
  return Math.floor(days / 30) + " months ago";
}

interface SellerCardProps {
  seller: SavedSeller;
  onRemove?: (sellerId: string) => void;
  onCompare?: (seller: SavedSeller) => void;
  onView?: (seller: SavedSeller) => void;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (sellerId: string) => void;
}

export function SellerCard({
  seller,
  onRemove,
  onCompare,
  onView,
  selectable,
  selected,
  onToggleSelect,
}: SellerCardProps) {
  const data = seller.sellerData;
  const score = seller.scoreResult;
  if (!data || !score) return null;

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: "0 8px 24px rgba(0,0,0,0.12)" }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          {selectable && (
            <div className="flex justify-end mb-2">
              <input
                type="checkbox"
                checked={selected}
                onChange={() => onToggleSelect?.(seller.sellerId)}
                className="rounded border-border"
              />
            </div>
          )}
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold truncate">{data.name}</span>
                <Badge variant="outline" className="capitalize text-xs">
                  {data.marketplace}
                </Badge>
                <Badge
                  className="text-xs"
                  style={{ backgroundColor: score.riskColor + "20", color: score.riskColor }}
                >
                  {data.category}
                </Badge>
              </div>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <TrustScoreGauge
                  score={score.finalScore}
                  grade={score.scoreGrade}
                  riskLevel={score.riskLevel}
                  trend={score.trend}
                  trendIcon={score.trendIcon}
                  trendColor={score.trendColor}
                  size="sm"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Saved {relativeTime(seller.savedAt)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {onView && (
                <Button asChild size="sm" variant="default">
                  <Link href={"/seller/" + seller.sellerId}>View Details</Link>
                </Button>
              )}
              {onCompare && (
                <Button asChild size="sm" variant="outline">
                  <Link href={"/compare?sellers=" + seller.sellerId}>Compare</Link>
                </Button>
              )}
              {onRemove && (
                <Button size="sm" variant="ghost" onClick={() => onRemove(seller.sellerId)}>
                  Remove
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
