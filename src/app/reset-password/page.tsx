"use client";

import { Suspense } from "react";
import ResetPasswordContent from "./reset-passwordContent";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center min-h-screen">
          Loading...
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}