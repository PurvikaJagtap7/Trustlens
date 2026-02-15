"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { UserCategory } from "@/lib/types";
import { DEFAULT_CATEGORIES } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const EMOJIS = ["💻", "👕", "🏠", "⚽", "📚", "🛒", "📦", "🎯", "⭐", "🔧"];
const COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#22c55e", "#3b82f6", "#94a3b8"];

interface CategoryManagerProps {
  uid: string | null;
  onCategoryFilter: (category: string) => void;
}

export function CategoryManager({ uid, onCategoryFilter }: CategoryManagerProps) {
  const [categories, setCategories] = useState<UserCategory[]>(DEFAULT_CATEGORIES);
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("📁");
  const [newColor, setNewColor] = useState(COLORS[0]);

  useEffect(() => {
    if (!uid) return;
    getDoc(doc(db, "users", uid, "settings", "categories")).then((snap) => {
      if (snap.exists() && Array.isArray(snap.data()?.list)) {
        setCategories(snap.data()?.list ?? DEFAULT_CATEGORIES);
      }
    });
  }, [uid]);

  const saveCategories = async (list: UserCategory[]) => {
    if (!uid) return;
    await setDoc(doc(db, "users", uid, "settings", "categories"), { list });
    setCategories(list);
  };

  const addCategory = () => {
    if (!newName.trim() || categories.length >= 16) return;
    const newCat: UserCategory = {
      id: "custom_" + Date.now(),
      name: newName.trim(),
      icon: newIcon,
      color: newColor,
      sellerCount: 0,
    };
    saveCategories([...categories, newCat]);
    setNewName("");
    setNewIcon("📁");
    setOpen(false);
  };

  const deleteCategory = (id: string) => {
    if (id.startsWith("cat_")) return;
    saveCategories(categories.filter((c) => c.id !== id));
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <span className="font-semibold">📁 My Categories</span>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm">Add Category</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <span className="font-semibold">New category</span>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm mb-2 block">Name</label>
                <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Category name" />
              </div>
              <div>
                <label className="text-sm mb-2 block">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setNewIcon(em)}
                      className={cn("text-xl p-1 rounded border", newIcon === em ? "border-accent bg-accent/10" : "border-border")}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm mb-2 block">Color</label>
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewColor(c)}
                      className="w-8 h-8 rounded-full border-2 border-white shadow"
                      style={{ backgroundColor: c, borderColor: newColor === c ? c : "transparent" }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={addCategory} disabled={!newName.trim()}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center gap-2 rounded-lg border border-border p-2 group">
              <span className="text-xl">{cat.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{cat.name}</p>
                <p className="text-xs text-muted-foreground">{cat.sellerCount ?? 0} sellers</p>
              </div>
              <div className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
              {cat.id.startsWith("cat_") ? (
                <span className="text-muted-foreground" title="Default category">🔒</span>
              ) : (
                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 text-destructive" onClick={() => deleteCategory(cat.id)}>
                  Delete
                </Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
