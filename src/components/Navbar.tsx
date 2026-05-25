"use client";

import Link from "next/link";
import { useAuth } from "@/providers/AuthProvider";
import { Sparkles, LogOut, Compass, LayoutDashboard, Shield, BookOpen, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-space-border bg-space-bg/60 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo with cyber neon effect */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary p-[1px] shadow-neon-cyan transition-all group-hover:scale-105">
                <div className="flex h-full w-full items-center justify-center rounded-xl bg-space-bg">
                  <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                </div>
              </div>
              <span className="font-display text-xl font-bold tracking-wider text-white">
                Demo<span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">AI</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/courses" className="flex items-center gap-1.5 text-sm font-medium text-space-muted hover:text-white transition-colors">
              <Compass className="h-4 w-4" />
              Explore
            </Link>
            <Link href="/articles" className="flex items-center gap-1.5 text-sm font-medium text-space-muted hover:text-white transition-colors">
              <BookOpen className="h-4 w-4" />
              Articles
            </Link>

            {user ? (
              <>
                <Link href="/dashboard" className="flex items-center gap-1.5 text-sm font-medium text-space-muted hover:text-white transition-colors">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                {user.role === "admin" && (
                  <Link href="/admin" className="flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover transition-colors">
                    <Shield className="h-4 w-4" />
                    Admin Panel
                  </Link>
                )}
                
                {/* User Status Badge */}
                <div className="flex items-center gap-3 pl-4 border-l border-space-border">
                  <div className="flex flex-col text-right">
                    <span className="text-xs font-semibold text-white">{user.name}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${
                      user.subscriptionStatus === "premium" ? "text-neon-purple font-extrabold" : "text-space-muted"
                    }`}>
                      {user.subscriptionStatus}
                    </span>
                  </div>
                  <button 
                    onClick={logout}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 border border-white/10 hover:bg-accent/20 hover:border-accent/40 text-space-muted hover:text-accent transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/login" className="text-sm font-medium text-space-muted hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link href="/signup" className="relative group inline-flex h-9 items-center justify-center rounded-lg bg-gradient-to-r from-primary to-secondary p-[1px] text-sm font-semibold text-white transition-all hover:shadow-neon-cyan">
                  <div className="flex h-full w-full items-center justify-center rounded-lg bg-space-bg px-4 group-hover:bg-transparent transition-all">
                    Get Started
                  </div>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-space-muted hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-space-border bg-space-dark/95 backdrop-blur-lg px-2 pt-2 pb-4 space-y-1">
          <Link
            href="/courses"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium text-space-muted hover:text-white hover:bg-white/5"
          >
            <Compass className="h-5 w-5" />
            Explore Courses
          </Link>
          <Link
            href="/articles"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium text-space-muted hover:text-white hover:bg-white/5"
          >
            <BookOpen className="h-5 w-5" />
            Articles
          </Link>
          {user ? (
            <>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium text-space-muted hover:text-white hover:bg-white/5"
              >
                <LayoutDashboard className="h-5 w-5" />
                Dashboard
              </Link>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-md px-3 py-2 text-base font-medium text-primary hover:text-white hover:bg-primary/20"
                >
                  <Shield className="h-5 w-5" />
                  Admin Panel
                </Link>
              )}
              <div className="border-t border-space-border my-2 pt-2 px-3 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white">{user.name}</span>
                  <span className={`text-xs uppercase tracking-widest ${
                    user.subscriptionStatus === "premium" ? "text-neon-purple font-extrabold" : "text-space-muted"
                  }`}>
                    {user.subscriptionStatus}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-2 rounded-lg bg-accent/10 border border-accent/20 px-3 py-1.5 text-sm font-semibold text-accent"
                >
                  <LogOut className="h-4 w-4" />
                  Log Out
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-space-border mt-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex justify-center items-center rounded-lg border border-white/10 py-2 text-center text-sm font-medium text-white hover:bg-white/5"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="flex justify-center items-center rounded-lg bg-gradient-to-r from-primary to-secondary py-2 text-center text-sm font-semibold text-white"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
