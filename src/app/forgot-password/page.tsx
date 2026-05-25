"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useToast } from "@/providers/ToastProvider";
import { Card } from "@/components/Card";
import { Sparkles, Mail, Loader2, ArrowRight, ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [successLink, setSuccessLink] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading) return;

    setLoading(true);
    setSuccessLink("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        showToast("Password recovery link prepared!", "success");
        // Save recovery link in development to copy-paste easily!
        if (data.recoveryLink) {
          setSuccessLink(data.recoveryLink);
        }
      } else {
        showToast(data.error || "Password recovery trigger failed.", "error");
      }
    } catch (err) {
      showToast("Connection failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 relative">
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-secondary/10 blur-3xl" />

      <div className="w-full max-w-md z-10">
        <Card className="shadow-neon-cyan p-8 border-primary/20 bg-space-dark/60">
          <div className="text-center mb-8">
            <Link href="/login" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline mb-4 transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Login
            </Link>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl mt-2">
              Recover Password
            </h2>
            <p className="mt-2 text-xs text-space-muted">
              Enter your email address. We will generate a secure reset authorization token.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-space-muted mb-2">
                Registered Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-space-muted">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm placeholder-space-muted"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-sm font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  Send Recovery Link
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </button>
          </form>

          {/* Development Copy Box */}
          {successLink && (
            <div className="mt-6 p-4 rounded-xl border border-primary/20 bg-primary/5 space-y-2">
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                <Sparkles className="h-3.5 w-3.5" /> Sandbox Recovery Link:
              </span>
              <p className="text-[10px] text-space-muted break-all select-all font-mono leading-relaxed bg-black/30 p-2 rounded border border-white/5">
                {successLink}
              </p>
              <Link 
                href={successLink}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-primary hover:underline"
              >
                Go to Password Reset page &rarr;
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
