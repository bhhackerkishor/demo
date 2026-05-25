"use client";

import Link from "next/link";
import { Sparkles, Brain, BookOpen, CreditCard, ChevronRight, Zap, Target, Lock, ShieldCheck } from "lucide-react";
import { Card } from "@/components/Card";
import { useAuth } from "@/providers/AuthProvider";

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="flex-grow flex flex-col relative overflow-hidden">
      
      {/* 1. Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-32 md:pb-36 px-4 max-w-7xl mx-auto w-full text-center">
        <div className="absolute inset-0 z-[-1] flex items-center justify-center">
          <div className="w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] animate-pulse-glow" />
        </div>

        {/* Feature Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-primary mb-6 animate-float">
          <Zap className="h-3.5 w-3.5 fill-current" />
          <span>The Next Generation of AI Learning</span>
        </div>

        {/* Catchy headline */}
        <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
          Supercharge Your Studies <br />
          with <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">Context-Aware AI</span>
        </h1>

        <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-space-muted mb-10 leading-relaxed">
          Learn faster, explore custom courses, and clear your doubts instantly with an educational AI chatbot trained exclusively on your class materials. No generic answers, just strict facts.
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          {user ? (
            <Link 
              href="/dashboard"
              className="w-full sm:w-auto inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary px-8 text-base font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all hover:-translate-y-[1px]"
            >
              Enter Dashboard
              <ChevronRight className="ml-1.5 h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link 
                href="/signup"
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary px-8 text-base font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all hover:-translate-y-[1px]"
              >
                Start Learning Free
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Link>
              <Link 
                href="/courses"
                className="w-full sm:w-auto inline-flex h-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 px-8 text-base font-semibold text-white hover:bg-white/10 transition-all"
              >
                Browse Courses
              </Link>
            </>
          )}
        </div>
      </section>

      {/* 2. Platform Core Architecture features */}
      <section className="py-20 px-4 max-w-7xl mx-auto w-full border-t border-space-border/50">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
            Custom Engineered for Modern Learning
          </h2>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-space-muted">
            Our platform merges customized textbooks, premium media content, and strict retrieval pipelines to create a robust educational core.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <Card className="border-primary/20">
            <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
              <Brain className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-3">AI Doubt Solver</h3>
            <p className="text-sm text-space-muted leading-relaxed">
              Trained exclusively on materials uploaded by admins. Our custom RAG implementation verifies answers directly from citations, avoiding hallucination.
            </p>
          </Card>

          <Card className="border-secondary/20">
            <div className="h-12 w-12 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary mb-6">
              <BookOpen className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-3">Premium Content</h3>
            <p className="text-sm text-space-muted leading-relaxed">
              Browse fully structured courses and high-quality educational publications with premium locks. Upgrade to monthly subscription for full access.
            </p>
          </Card>

          <Card className="border-accent/20">
            <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent mb-6">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-white mb-3">Modular LLM Swapper</h3>
            <p className="text-sm text-space-muted leading-relaxed">
              Built on Gemini API, our flexible provider backend allows smooth, instant runtime swapping to OpenAI, Claude, DeepSeek, or local models.
            </p>
          </Card>

        </div>
      </section>

      {/* 3. Immersive RAG Explanation Box */}
      <section className="py-16 px-4 bg-space-dark/45 border-t border-b border-space-border/50 relative">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neon-purple/10 border border-secondary/20 text-xs font-semibold text-secondary">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Anti-Hallucination Safe Guards</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              A Chatbot That Only Knows What You Teach It
            </h2>
            <p className="text-sm sm:text-base text-space-muted leading-relaxed">
              Standard AI chatbots make up facts when answering niche curriculum doubts. Our proprietary <strong>Retrieval-Augmented Generation (RAG)</strong> pipeline forces the AI to check our indexed text chunks first. 
            </p>
            <p className="text-sm sm:text-base text-space-muted leading-relaxed">
              If the exact context cannot be matched via vector similarity, the AI states: <em className="text-accent">&ldquo;I couldn&apos;t find the answer in the uploaded educational materials.&rdquo;</em> keeping your students safe from misleading AI answers.
            </p>
          </div>

          {/* Interactive RAG Box Visual */}
          <div className="flex-1 w-full max-w-md">
            <Card className="border-white/5 bg-space-bg/80 relative overflow-hidden shadow-neon-purple">
              <div className="flex items-center justify-between border-b border-space-border pb-4 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-space-muted">Vector Database Lookup</span>
                <span className="h-2 w-2 rounded-full bg-primary animate-ping" />
              </div>
              <div className="space-y-4">
                <div className="rounded-lg bg-white/5 p-3 text-xs border border-white/5">
                  <span className="text-primary font-bold">Query:</span> How does photosynthesis change at high temperatures?
                </div>
                <div className="rounded-lg bg-secondary/15 p-3 text-xs border border-secondary/20 space-y-2">
                  <div className="text-secondary font-bold flex items-center justify-between">
                    <span>Context Found (Similarity 0.92)</span>
                    <span className="text-[10px] bg-secondary/20 px-1.5 py-0.5 rounded">Bio_Ch4.pdf: Page 14</span>
                  </div>
                  <p className="text-space-muted italic">
                    &quot;...Above 35°C, the rate of photosynthesis decreases rapidly as enzymes begin to denature...&quot;
                  </p>
                </div>
                <div className="rounded-lg bg-primary/10 p-3 text-xs border border-primary/20">
                  <span className="text-primary font-bold">AI Tutor Answer:</span> Based on the course syllabus of <strong>Bio_Ch4.pdf (p. 14)</strong>, photosynthesis rates drop above 35°C because the necessary enzymes start to denature under heat stress.
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 4. Pricing / Premium Tier section */}
      <section className="py-20 px-4 max-w-7xl mx-auto w-full">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
            Unleash Unrestricted Access
          </h2>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-space-muted">
            Get premium lectures, complete doubt-solving archives, and personalized analytics with our simple monthly plan.
          </p>
        </div>

        <div className="max-w-md mx-auto relative">
          <div className="absolute inset-0 z-[-1] rounded-3xl bg-gradient-to-br from-primary via-secondary to-accent opacity-30 blur-2xl" />
          
          <Card className="border-secondary/30 bg-space-dark/85 text-center p-10 relative overflow-hidden shadow-neon-purple">
            
            <div className="absolute top-0 right-0 bg-gradient-to-l from-primary to-secondary text-[10px] font-bold uppercase tracking-widest text-white px-4 py-1.5 rounded-bl-xl">
              Most Popular
            </div>

            <span className="text-xs font-bold uppercase tracking-widest text-space-muted">Premium Membership</span>
            <div className="mt-4 flex items-baseline justify-center gap-1">
              <span className="font-display text-5xl font-extrabold text-white">₹499</span>
              <span className="text-sm font-semibold text-space-muted">/month</span>
            </div>
            
            <p className="mt-4 text-xs text-space-muted">
              Cancel anytime. Instant verification and upgrades.
            </p>

            <ul className="mt-8 space-y-4 text-left text-sm max-w-xs mx-auto text-space-text">
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary fill-current" />
                <span>Unlimited AI doubts solving</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary fill-current" />
                <span>Unlock all advanced courses</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary fill-current" />
                <span>Detailed citation and source mapping</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary fill-current" />
                <span>Bookmark courses & articles</span>
              </li>
            </ul>

            <div className="mt-8">
              {user ? (
                user.subscriptionStatus === "premium" ? (
                  <div className="w-full h-11 rounded-xl border border-secondary/30 bg-secondary/10 flex items-center justify-center text-sm font-bold text-secondary">
                    Active Premium Subscriber
                  </div>
                ) : (
                  <Link
                    href="/dashboard"
                    className="w-full flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-sm font-bold text-white hover:opacity-90 shadow-neon-cyan transition-all"
                  >
                    Upgrade in Dashboard
                  </Link>
                )
              ) : (
                <Link
                  href="/signup"
                  className="w-full flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-sm font-bold text-white hover:opacity-90 shadow-neon-cyan transition-all"
                >
                  Join DemoAI Now
                </Link>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* 5. Footer */}
      <footer className="mt-auto py-8 border-t border-space-border/50 text-center text-xs text-space-muted bg-space-dark/20">
        <p>&copy; {new Date().getFullYear()} DemoAI Corporation. Premium futuristic education platforms built with Next.js & Gemini.</p>
      </footer>
    </div>
  );
}
