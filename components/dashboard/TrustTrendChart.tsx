"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
  Legend,
} from "recharts";
import type { ScoreResult } from "@/lib/types";

interface TrustTrendChartProps {
  trendData: ScoreResult["trendData"];
  sellerName: string;
}

export function TrustTrendChart({ trendData, sellerName }: TrustTrendChartProps) {
  const data = trendData.map((d) => ({
    ...d,
    historical: d.predicted ? null : d.score,
    predicted: d.predicted ? d.score : null,
  }));

  return (
    <div className="w-full h-[300px]">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <ReferenceArea y1={0} y2={45} fill="#ef4444" fillOpacity={0.1} />
          <ReferenceArea y1={45} y2={75} fill="#f59e0b" fillOpacity={0.1} />
          <ReferenceArea y1={75} y2={100} fill="#22c55e" fillOpacity={0.1} />
          <ReferenceLine y={45} stroke="#ef4444" strokeDasharray="2 2" />
          <ReferenceLine y={75} stroke="#22c55e" strokeDasharray="2 2" />
          <XAxis
            dataKey="month"
            className="text-xs"
            tick={{ fill: "var(--muted-foreground)" }}
          />
          <YAxis
            domain={[0, 100]}
            className="text-xs"
            tick={{ fill: "var(--muted-foreground)" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
            }}
            labelStyle={{ color: "var(--foreground)" }}
            formatter={(value: number, name, props) => {
              const pred = props.payload?.predicted;
              return [value != null ? `${value}${pred ? " (predicted)" : ""}` : "", "Score"];
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Line
            type="monotone"
            dataKey="historical"
            name="Historical Score"
            stroke="#6366f1"
            strokeWidth={2}
            dot={{ r: 4, fill: "#6366f1" }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="predicted"
            name="Predicted Score"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ r: 3, fill: "#94a3b8" }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-4 justify-center mt-2 text-xs text-muted-foreground">
        <span>High Risk Zone (0-45)</span>
        <span>Moderate Zone (45-75)</span>
        <span>Safe Zone (75-100)</span>
      </div>
    </div>
  );
}
