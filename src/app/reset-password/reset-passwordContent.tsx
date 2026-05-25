"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/providers/ToastProvider";
import { Card } from "@/components/Card";
import { Lock, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { showToast } = useToast();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetCompleted, setResetCompleted] = useState(false);

  useEffect(() => {
    if (!token) {
      showToast("Missing password reset verification token.", "error");
      router.push("/login");
    }
  }, [token, router, showToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || loading) return;

    if (password !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    if (password.length < 6) {
      showToast("Password must be at least 6 characters long.", "error");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: password }),
      });

      const data = await res.json();

      if (res.ok) {
        showToast("Password updated successfully!", "success");
        setResetCompleted(true);
      } else {
        showToast(data.error || "Password reset failed.", "error");
      }
    } catch (err) {
      showToast("Connection failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (resetCompleted) {
    return (
      <div className="flex-grow flex items-center justify-center px-4 py-12">
        <Card className="max-w-md w-full border-primary/20 bg-space-dark/60 text-center p-8 shadow-neon-cyan">
          <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-4 animate-bounce" />
          <h2 className="font-display text-2xl font-bold text-white mb-2">Password Recovered</h2>
          <p className="text-xs sm:text-sm text-space-muted leading-relaxed mb-6">
            Your credentials have been successfully updated. You can now sign in using your new credentials.
          </p>
          <button
            onClick={() => router.push("/login")}
            className="w-full flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-sm font-semibold text-white shadow-neon-cyan transition-all cursor-pointer"
          >
            Go to Login
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-grow flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 relative">
      <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-secondary/10 blur-3xl" />

      <div className="w-full max-w-md z-10">
        <Card className="shadow-neon-purple p-8 border-secondary/20 bg-space-dark/60">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Reset Password
            </h2>
            <p className="mt-2 text-xs text-space-muted">
              Enter your new secure password details below.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="pass" className="block text-xs font-semibold uppercase tracking-wider text-space-muted mb-2">
                New Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-space-muted">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm placeholder-space-muted"
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPass" className="block text-xs font-semibold uppercase tracking-wider text-space-muted mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-space-muted">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="confirmPass"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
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
                  Update Password
                  <ArrowRight className="h-4 w-4" />
                </span>
              )}
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
