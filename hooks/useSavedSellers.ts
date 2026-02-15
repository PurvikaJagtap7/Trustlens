"use client";

import { useState, useEffect } from "react";
import { collection, onSnapshot, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { SavedSeller } from "@/lib/types";

export function useSavedSellers(uid: string | null) {
  const [sellers, setSellers] = useState<SavedSeller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setSellers([]);
      setLoading(false);
      return;
    }
    const colRef = collection(db, "users", uid, "savedSellers");
    const unsub = onSnapshot(
      colRef,
      (snap) => {
        const list: SavedSeller[] = [];
        snap.docs.forEach((d) => {
          const data = d.data();
          list.push({
            sellerId: data.sellerId ?? d.id,
            sellerData: data.sellerData ?? {},
            scoreResult: data.scoreResult ?? {},
            savedAt: data.savedAt ?? new Date().toISOString(),
            category: data.category ?? "General",
            userNotes: data.userNotes ?? "",
          } as SavedSeller);
        });
        setSellers(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return () => unsub();
  }, [uid]);

  async function removeSeller(sellerId: string) {
    if (!uid) return;
    await deleteDoc(doc(db, "users", uid, "savedSellers", sellerId));
  }

  async function updateSellerCategory(sellerId: string, category: string) {
    if (!uid) return;
    await updateDoc(doc(db, "users", uid, "savedSellers", sellerId), {
      category,
    });
  }

  async function updateSellerNotes(sellerId: string, notes: string) {
    if (!uid) return;
    await updateDoc(doc(db, "users", uid, "savedSellers", sellerId), {
      userNotes: notes,
    });
  }

  return {
    sellers,
    loading,
    removeSeller,
    updateSellerCategory,
    updateSellerNotes,
  };
}
