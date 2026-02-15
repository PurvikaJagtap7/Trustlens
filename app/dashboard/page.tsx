"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuthContext } from "@/providers/Providers";
import { useSavedSellers } from "@/hooks/useSavedSellers";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SellerCard } from "@/components/dashboard/SellerCard";
import { PersonalizedScore } from "@/components/dashboard/PersonalizedScore";
import { MOCK_SELLERS } from "@/lib/mockData";
import { calculateTrustScore } from "@/lib/trustEngine";
import type { SavedSeller } from "@/lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { motion } from "framer-motion";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") || "overview";
  const { user, loading } = useAuthContext();
  const { sellers, loading: sellersLoading, removeSeller } = useSavedSellers(user?.uid ?? null);
  const [tab, setTab] = useState(tabParam);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"score" | "date" | "name">("score");
  const [personalizeSellerId, setPersonalizeSellerId] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/");
  }, [user, loading, router]);
  useEffect(() => setTab(tabParam), [tabParam]);

  const filtered = sellers
    .filter((s) => {
      if (categoryFilter !== "all" && (s.sellerData?.category ?? s.category) !== categoryFilter) return false;
      const name = (s.sellerData?.name ?? s.sellerId).toLowerCase();
      return name.includes(search.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === "score")
        return (b.scoreResult?.finalScore ?? 0) - (a.scoreResult?.finalScore ?? 0);
      if (sortBy === "date") return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
      return (a.sellerData?.name ?? a.sellerId).localeCompare(b.sellerData?.name ?? b.sellerId);
    });

  const categories = Array.from(new Set(sellers.map((s) => s.sellerData?.category ?? s.category).filter(Boolean)));
  const highRiskCount = sellers.filter((s) => s.scoreResult?.riskLevel === "HIGH").length;
  const avgScore =
    sellers.length > 0
      ? Math.round(
          sellers.reduce((acc, s) => acc + (s.scoreResult?.finalScore ?? 0), 0) / sellers.length
        )
      : 0;

  const barData = [...sellers]
    .sort((a, b) => (b.scoreResult?.finalScore ?? 0) - (a.scoreResult?.finalScore ?? 0))
    .slice(0, 10)
    .map((s) => ({
      name: (s.sellerData?.name ?? s.sellerId).slice(0, 12),
      score: s.scoreResult?.finalScore ?? 0,
      risk: s.scoreResult?.riskLevel ?? "LOW",
    }));

  const pieCategory = Object.entries(
    sellers.reduce<Record<string, number>>((acc, s) => {
      const c = s.sellerData?.category ?? s.category ?? "Other";
      acc[c] = (acc[c] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const pieRisk = Object.entries(
    sellers.reduce<Record<string, number>>((acc, s) => {
      const r = s.scoreResult?.riskLevel ?? "LOW";
      acc[r] = (acc[r] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const allAlerts = sellers.flatMap((s) =>
    (s.scoreResult?.spikeEvents ?? []).map((e) => ({ ...e, sellerName: s.sellerData?.name ?? s.sellerId }))
  );
  const personalizeSeller = sellers.find((s) => s.sellerId === personalizeSellerId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-4 md:p-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="alerts">Alerts</TabsTrigger>
              <TabsTrigger value="personalize">Personalize</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  <Input
                    placeholder="Search sellers..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-xs"
                  />
                  <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="w-40">
                    <option value="all">All categories</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </Select>
                  <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="w-36">
                    <option value="score">Trust Score</option>
                    <option value="date">Date Saved</option>
                    <option value="name">Name</option>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Total Saved</p>
                  <p className="text-xl font-bold">{sellers.length}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Avg Trust Score</p>
                  <p className="text-xl font-bold">{avgScore}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">High Risk</p>
                  <p className="text-xl font-bold text-red-600">{highRiskCount}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Categories</p>
                  <p className="text-xl font-bold">{categories.length}</p>
                </div>
              </div>
              {sellers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
                  <p className="text-4xl mb-4">📊</p>
                  <p className="font-medium">No saved sellers yet</p>
                  <p className="text-sm mt-1">Install the browser extension and save sellers while browsing.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filtered.map((s) => (
                    <SellerCard
                      key={s.sellerId}
                      seller={s}
                      onRemove={removeSeller}
                      onView={() => router.push(`/seller/${s.sellerId}`)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              {sellers.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Save sellers to see analytics.</p>
              ) : (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="rounded-xl border border-border p-4">
                      <h3 className="font-semibold mb-4">Trust score by seller</h3>
                      <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={barData} layout="vertical" margin={{ left: 80 }}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis type="number" domain={[0, 100]} tick={{ fill: "var(--muted-foreground)" }} />
                          <YAxis type="category" dataKey="name" width={80} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                          <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
                          <Bar dataKey="score" fill="var(--accent)" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="rounded-xl border border-border p-4">
                      <h3 className="font-semibold mb-4">Sellers by category</h3>
                      <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                          <Pie data={pieCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={(e) => e.name}>
                            {pieCategory.map((_, i) => (
                              <Cell key={i} fill={["#6366f1", "#ec4899", "#f59e0b", "#22c55e", "#3b82f6", "#94a3b8"][i % 6]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border p-4">
                    <h3 className="font-semibold mb-4">Risk distribution</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={pieRisk} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60}>
                          <Cell fill="#22c55e" />
                          <Cell fill="#f59e0b" />
                          <Cell fill="#ef4444" />
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Your trust benchmark: {avgScore} avg score vs. platform avg 72
                  </p>
                </>
              )}
            </TabsContent>

            <TabsContent value="alerts" className="space-y-4">
              {allAlerts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
                  <p className="text-4xl mb-4">✅</p>
                  <p>No alerts</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {allAlerts.map((a, i) => (
                    <li key={i} className="flex items-center gap-4 rounded-lg border border-border p-3">
                      <span className="font-medium">{a.sellerName}</span>
                      <span className="text-sm text-muted-foreground">{a.description}</span>
                      <span className={`text-xs rounded-full px-2 py-0.5 ${a.severity === "high" ? "bg-red-500/20 text-red-600" : a.severity === "medium" ? "bg-amber-500/20 text-amber-600" : "bg-green-500/20 text-green-600"}`}>
                        {a.severity}
                      </span>
                      <span className="text-xs text-muted-foreground">{a.date}</span>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>

            <TabsContent value="personalize" className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Select seller to personalize</label>
                <Select value={personalizeSellerId} onChange={(e) => setPersonalizeSellerId(e.target.value)} className="max-w-md">
                  <option value="">Choose a seller</option>
                  {sellers.map((s) => (
                    <option key={s.sellerId} value={s.sellerId}>{s.sellerData?.name ?? s.sellerId}</option>
                  ))}
                </Select>
              </div>
              {personalizeSeller?.sellerData && personalizeSeller?.scoreResult && (
                <PersonalizedScore sellerData={personalizeSeller.sellerData} standardScore={personalizeSeller.scoreResult.finalScore} />
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" /></div>}>
      <DashboardContent />
    </Suspense>
  );
}
