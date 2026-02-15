"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ScoreResult } from "@/lib/types";

interface SpikeDetectionProps {
  spikeEvents: ScoreResult["spikeEvents"];
}

const severityColors = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-green-500",
};

export function SpikeDetection({ spikeEvents }: SpikeDetectionProps) {
  const events = spikeEvents ?? [];
  const hasEvents = events.length > 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <span className="font-semibold">⚡ Suspicious Activity Detection</span>
      </CardHeader>
      <CardContent>
        {!hasEvents ? (
          <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-4 text-center">
            <p className="text-green-700 dark:text-green-400 font-medium">
              ✅ No suspicious activity detected in last 6 months
            </p>
          </div>
        ) : (
          <div className="relative space-y-4">
            {events.map((event, i) => (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`h-3 w-3 rounded-full shrink-0 ${severityColors[event.severity]}`}
                  />
                  {i < events.length - 1 && (
                    <div className="w-px flex-1 min-h-[24px] bg-border mt-1" />
                  )}
                </div>
                <div className="pb-4">
                  <p className="text-xs text-muted-foreground">{event.date}</p>
                  <p className="text-sm font-medium mt-0.5">{event.description}</p>
                  <Badge
                    variant={
                      event.severity === "high"
                        ? "destructive"
                        : event.severity === "medium"
                          ? "default"
                          : "secondary"
                    }
                    className="mt-1 capitalize"
                  >
                    {event.severity}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-4 pt-2 border-t border-border">
          Monitoring 6-month activity window
        </p>
      </CardContent>
    </Card>
  );
}
