"use client";

import { useMemo, useState, useCallback } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { motion } from "framer-motion";
import { personalizedScore, DEFAULT_WEIGHTS, type PersonalWeights } from "@/lib/trustEngine";
import type { SellerData } from "@/lib/types";

interface PersonalizedScoreProps {
  sellerData: SellerData;
  standardScore: number;
}

const labels: { key: keyof PersonalWeights; label: string; emoji: string; defaultVal: number }[] = [
  { key: "delivery", label: "Delivery Performance", emoji: "📦", defaultVal: 20 },
  { key: "returns", label: "Returns & Refunds", emoji: "🔄", defaultVal: 15 },
  { key: "response", label: "Response Time", emoji: "⚡", defaultVal: 15 },
  { key: "authenticity", label: "Review Authenticity", emoji: "🛡️", defaultVal: 25 },
  { key: "longevity", label: "Account Longevity", emoji: "📅", defaultVal: 10 },
  { key: "rating", label: "Overall Rating", emoji: "⭐", defaultVal: 15 },
];

export function PersonalizedScore({ sellerData, standardScore }: PersonalizedScoreProps) {
  const [weights, setWeights] = useState<PersonalWeights>({ ...DEFAULT_WEIGHTS });

  const sum = useMemo(
    () =>
      (weights.delivery +
        weights.returns +
        weights.response +
        weights.authenticity +
        weights.longevity +
        weights.rating) as number,
    [weights]
  );

  const normalizedWeights = useMemo(() => {
    if (sum <= 0) return DEFAULT_WEIGHTS;
    return {
      delivery: weights.delivery / sum,
      returns: weights.returns / sum,
      response: weights.response / sum,
      authenticity: weights.authenticity / sum,
      longevity: weights.longevity / sum,
      rating: weights.rating / sum,
    };
  }, [weights, sum]);

  const personalScore = useMemo(() => {
    const w: PersonalWeights = {
      delivery: normalizedWeights.delivery * 100,
      returns: normalizedWeights.returns * 100,
      response: normalizedWeights.response * 100,
      authenticity: normalizedWeights.authenticity * 100,
      longevity: normalizedWeights.longevity * 100,
      rating: normalizedWeights.rating * 100,
    };
    return personalizedScore(sellerData, w);
  }, [sellerData, normalizedWeights]);

  const diff = personalScore - standardScore;
  const diffText =
    diff > 0 ? `+${diff} from standard` : diff < 0 ? `${diff} from standard` : "Same as standard";

  const setWeight = useCallback((key: keyof PersonalWeights, value: number) => {
    setWeights((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetToDefault = useCallback(() => {
    setWeights({ ...DEFAULT_WEIGHTS });
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">🎛️ Personalized Trust Score</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Adjust weights based on what matters most to you
            </p>
          </div>
          {Math.round(sum) !== 100 && (
            <span className="text-xs bg-amber-500/20 text-amber-700 dark:text-amber-400 px-2 py-1 rounded">
              Weights total: {Math.round(sum)}%
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <motion.span
            key={personalScore}
            initial={{ scale: 1.1, opacity: 0.8 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl font-black text-accent"
          >
            {personalScore}
          </motion.span>
          <p className="text-sm text-muted-foreground mt-1">{diffText}</p>
        </div>
        <div className="space-y-4">
          {labels.map(({ key, label, emoji, defaultVal }) => (
            <div key={key}>
              <div className="flex justify-between text-sm mb-1">
                <span>
                  {emoji} {label}
                </span>
                <span className="text-muted-foreground">{Math.round(weights[key])}%</span>
              </div>
              <Slider
                value={[weights[key]]}
                onValueChange={([v]) => setWeight(key, v)}
                max={100}
                step={5}
              />
            </div>
          ))}
        </div>
        <Button variant="outline" onClick={resetToDefault} className="w-full">
          Reset to Default
        </Button>
      </CardContent>
    </Card>
  );
}
