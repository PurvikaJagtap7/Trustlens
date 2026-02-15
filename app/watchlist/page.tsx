"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/providers/Providers";
import { useSavedSellers } from "@/hooks/useSavedSellers";
import { Navbar } from "@/components/layout/Navbar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CategoryManager } from "@/components/dashboard/CategoryManager";
import { SellerCard } from "@/components/dashboard/SellerCard";
import type { SavedSeller } from "@/lib/types";

export default function WatchlistPage() {
  const router = useRouter();
  const { user, loading } = useAuthContext();
  const { sellers, removeSeller, updateSellerCategory } = useSavedSellers(user?.uid ?? null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"score" | "date" | "name" | "risk">("score");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [compareMode, setCompareMode] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/");
  }, [user, loading, router]);

  const categories = Array.from(new Set(sellers.map((s) => s.sellerData?.category ?? s.category).filter(Boolean)));

  const filtered = sellers
    .filter((s) => {
      if (categoryFilter !== "all" && (s.sellerData?.category ?? s.category) !== categoryFilter) return false;
      const name = (s.sellerData?.name ?? s.sellerId).toLowerCase();
      return name.includes(search.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === "score") return (b.scoreResult?.finalScore ?? 0) - (a.scoreResult?.finalScore ?? 0);
      if (sortBy === "date") return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
      if (sortBy === "name") return (a.sellerData?.name ?? a.sellerId).localeCompare(b.sellerData?.name ?? b.sellerId);
      const r = (x: SavedSeller) => (x.scoreResult?.riskLevel === "HIGH" ? 2 : x.scoreResult?.riskLevel === "MODERATE" ? 1 : 0);
      return r(b) - r(a);
    });

  const toggleSelect = (sellerId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(sellerId)) next.delete(sellerId);
      else next.add(sellerId);
      return next;
    });
  };

  const exportCSV = () => {
    const headers = ["Name", "Marketplace", "Category", "Trust Score", "Risk", "Saved At"];
    const rows = sellers.map((s) => [
      s.sellerData?.name ?? s.sellerId,
      s.sellerData?.marketplace ?? "",
      s.sellerData?.category ?? s.category,
      s.scoreResult?.finalScore ?? "",
      s.scoreResult?.riskLevel ?? "",
      s.savedAt,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "digital-trust-watchlist.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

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
        <h1 className="text-2xl font-bold">Watchlist</h1>
        <CategoryManager uid={user?.uid ?? null} onCategoryFilter={setCategoryFilter} />

        <div className="flex flex-wrap gap-4 items-center">
          <Tabs value={categoryFilter} onValueChange={setCategoryFilter}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              {categories.map((c) => (
                <TabsTrigger key={c} value={c}>{c}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className="w-40">
            <option value="score">Trust Score</option>
            <option value="date">Date Saved</option>
            <option value="name">Name</option>
            <option value="risk">Risk Level</option>
          </Select>
          <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" />
          {selected.size >= 2 && (
            <Button onClick={() => router.push(`/compare?sellers=${Array.from(selected).join(",")}`)}>
              Compare Selected ({selected.size})
            </Button>
          )}
          <Button variant="outline" onClick={exportCSV}>Download CSV</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((s) => (
            <SellerCard
              key={s.sellerId}
              seller={s}
              onRemove={removeSeller}
              onCompare={() => {}}
              onView={() => router.push(`/seller/${s.sellerId}`)}
              selectable
              selected={selected.has(s.sellerId)}
              onToggleSelect={toggleSelect}
            />
          ))}
        </div>
      </main>
    </div>
  );
}
