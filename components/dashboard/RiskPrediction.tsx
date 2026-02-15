"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import type { ScoreResult } from "@/lib/types";

interface RiskPredictionProps {
  riskPrediction: ScoreResult["riskPrediction"];
}

function RiskCard({
  label,
  value,
  description,
  delay,
}: {
  label: string;
  value: number;
  description: string;
  delay: number;
}) {
  const [displayVal, setDisplayVal] = useState(0);
  const color = value < 20 ? "text-green-600" : value <= 50 ? "text-amber-600" : "text-red-600";

  useEffect(() => {
    const t = setTimeout(() => setDisplayVal(value), 100 + delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay / 300 }}
      className="rounded-xl border border-border p-4 bg-card"
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className={`text-2xl font-black mt-1 ${color}`}>{displayVal}%</p>
      <Progress value={value} className="h-2 mt-2" />
      <p className="text-xs text-muted-foreground mt-2">{description}</p>
    </motion.div>
  );
}

export function RiskPrediction({ riskPrediction }: RiskPredictionProps) {
  if (!riskPrediction) return null;

  return (
    <Card>
      <CardHeader>
        <span className="font-semibold">🔮 Risk Prediction (Next 30 Days)</span>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <RiskCard
            label="📦 Delivery Delay Risk"
            value={riskPrediction.deliveryDelayChance}
            description={`${riskPrediction.deliveryDelayChance}% chance of delayed delivery`}
            delay={0}
          />
          <RiskCard
            label="🤖 Review Manipulation Risk"
            value={riskPrediction.reviewManipulationChance}
            description={`${riskPrediction.reviewManipulationChance}% chance of fake review activity`}
            delay={100}
          />
          <RiskCard
            label="⚠️ Overall Risk Score"
            value={riskPrediction.overallRiskNextMonth}
            description={`${riskPrediction.overallRiskNextMonth}% overall risk next month`}
            delay={200}
          />
        </div>
        <p className="text-xs text-muted-foreground pt-2 border-t border-border">
          Predictions based on behavioral pattern analysis
        </p>
      </CardContent>
    </Card>
  );
}
