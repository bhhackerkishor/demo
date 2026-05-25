"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { ShieldAlert, RefreshCw } from "lucide-react";
import { Card } from "@/components/Card";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught Javascript error boundary captured:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-space-bg px-4 select-text">
          <Card className="max-w-md w-full border-accent/20 bg-space-dark/60 text-center p-8 shadow-neon-purple">
            <ShieldAlert className="h-12 w-12 text-accent mx-auto mb-4 animate-bounce" />
            <h2 className="font-display text-2xl font-bold text-white mb-2">DemoAI Workspace Crash</h2>
            <p className="text-xs sm:text-sm text-space-muted leading-relaxed mb-6">
              An unexpected client-side rendering error occurred. We have captured the diagnostics to improve platform stability.
            </p>
            
            {this.state.error && (
              <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-left font-mono text-[10px] text-accent mb-6 max-h-24 overflow-y-auto">
                {this.state.error.toString()}
              </div>
            )}

            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="w-full flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary text-sm font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Reload Application
            </button>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
