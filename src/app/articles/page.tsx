"use client";

import React, { useState, useEffect } from "react";
import { Card } from "@/components/Card";
import { BookOpen, Calendar, User, Sparkles } from "lucide-react";
import Link from "next/link";

export default function PublicArticlesPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadArticles = async () => {
      try {
        const res = await fetch("/api/articles");
        if (res.ok) {
          const data = await res.json();
          setArticles(data.articles || []);
        }
      } catch (err) {
        console.error("Failed to load articles:", err);
      } finally {
        setLoading(false);
      }
    };
    loadArticles();
  }, []);

  return (
    <div className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary mb-4">
          <BookOpen className="h-5 w-5 animate-pulse" />
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">DemoAI Educational Library</h2>
        <p className="max-w-md mx-auto text-sm text-space-muted mt-2">
          Stay informed and read curated blogs, research highlights, and learning resources.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="shimmer-skeleton h-56 w-full rounded-2xl" />
          <div className="shimmer-skeleton h-56 w-full rounded-2xl" />
        </div>
      ) : articles.length === 0 ? (
        <Card className="text-center p-12 max-w-md mx-auto border-white/5 bg-space-dark/20">
          <BookOpen className="h-10 w-10 text-space-muted mx-auto mb-4" />
          <h4 className="font-display text-lg font-bold text-white mb-2">No Articles Published Yet</h4>
          <p className="text-xs text-space-muted">
            Check back later! Curated articles and learning guides will be posted here soon.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {articles.map((art) => (
            <Card key={art._id} className="border-white/5 overflow-hidden flex flex-col md:flex-row gap-6 group bg-space-dark/45 shadow-glass hoverGlow={true}">
              <div className="relative h-44 md:w-44 w-full rounded-xl overflow-hidden border border-white/5 bg-space-bg flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={art.coverImageUrl} 
                  alt={art.title}
                  className="h-full w-full object-cover group-hover:scale-102 transition-transform duration-300"
                />
              </div>

              <div className="flex flex-col justify-between flex-grow">
                <div>
                  <h3 className="font-display text-lg font-bold text-white group-hover:text-primary transition-colors line-clamp-1">{art.title}</h3>
                  <p className="mt-2 text-xs text-space-muted line-clamp-3 leading-relaxed">{art.summary}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-space-muted font-bold">
                  <span className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5 text-primary" /> {art.author?.name || "DemoAI Tutors"}
                  </span>
                  
                  <Link
                    href={`/login`}
                    className="inline-flex items-center gap-1 text-primary hover:text-primary-hover font-bold transition-colors"
                  >
                    Read Article &rarr;
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
