"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-dismiss after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* Toast Render Area */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`w-full flex items-start gap-3 rounded-xl p-4 border bg-space-dark/95 backdrop-blur-md shadow-glass animate-toast-in ${
              t.type === "success" 
                ? "border-primary/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
                : t.type === "error" 
                ? "border-accent/30 shadow-[0_0_15px_rgba(244,63,94,0.15)]" 
                : "border-secondary/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]"
            }`}
          >
            {/* Dynamic Icons */}
            <div className="flex-shrink-0 mt-0.5">
              {t.type === "success" && <CheckCircle className="h-5 w-5 text-primary" />}
              {t.type === "error" && <AlertCircle className="h-5 w-5 text-accent" />}
              {t.type === "info" && <Info className="h-5 w-5 text-secondary" />}
            </div>

            {/* Content text */}
            <div className="flex-grow text-xs sm:text-sm font-medium text-white leading-tight pr-2">
              {t.message}
            </div>

            {/* Dismiss Cross */}
            <button
              onClick={() => dismissToast(t.id)}
              className="flex-shrink-0 text-space-muted hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
