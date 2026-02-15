"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/providers/Providers";
import { LoginPage } from "@/components/auth/LoginPage";
import { motion } from "framer-motion";

export default function HomePage() {
  const { user, loading } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-blue-700" />
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <LoginPage />
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full"
        >
          <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur p-6 text-white">
            <h3 className="font-bold text-lg mb-2">Trust Score Engine</h3>
            <p className="text-sm text-white/80">Weighted behavioral analytics</p>
          </div>
          <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur p-6 text-white">
            <h3 className="font-bold text-lg mb-2">AI Anomaly Detection</h3>
            <p className="text-sm text-white/80">Spike and fake review detection</p>
          </div>
          <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur p-6 text-white">
            <h3 className="font-bold text-lg mb-2">Predictive Analytics</h3>
            <p className="text-sm text-white/80">Future risk forecasting</p>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
