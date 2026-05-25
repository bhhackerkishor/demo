"use client";

import React, { useState, useEffect } from "react";
import { Card } from "@/components/Card";
import { Compass, BookOpen, Lock, Search, Filter, Layers } from "lucide-react";
import Link from "next/link";

export default function PublicCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          setCourses(data.courses || []);
          setFilteredCourses(data.courses || []);
        }
      } catch (err) {
        console.error("Failed to load courses:", err);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  // Filter triggers
  useEffect(() => {
    let result = courses;

    if (searchQuery.trim().length > 0) {
      result = result.filter(
        (c) =>
          c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (difficultyFilter !== "all") {
      result = result.filter((c) => c.difficulty === difficultyFilter);
    }

    setFilteredCourses(result);
  }, [searchQuery, difficultyFilter, courses]);

  return (
    <div className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
      
      {/* Page Header */}
      <div className="text-center mb-12">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4 animate-float">
          <Compass className="h-5 w-5" />
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-white">Study Courses Vault</h2>
        <p className="max-w-md mx-auto text-xs sm:text-sm text-space-muted mt-2">
          Unlock structured academic curricula built by specialized tutors. Master concepts at your own pace.
        </p>
      </div>

      {/* Filter and Search Bar Row */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-10 max-w-3xl mx-auto w-full">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-space-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search courses by keyword..."
            className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm"
          />
        </div>

        {/* Difficulty filter selection */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <Filter className="h-4 w-4 text-space-muted flex-shrink-0" />
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="glass-input rounded-xl py-2.5 px-4 text-xs sm:text-sm w-full md:w-auto cursor-pointer"
          >
            <option value="all">All Difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="shimmer-skeleton h-60 w-full rounded-2xl" />
          <div className="shimmer-skeleton h-60 w-full rounded-2xl" />
          <div className="shimmer-skeleton h-60 w-full rounded-2xl" />
        </div>
      ) : filteredCourses.length === 0 ? (
        <Card className="text-center p-12 max-w-md mx-auto border-white/5 bg-space-dark/20">
          <Layers className="h-10 w-10 text-space-muted mx-auto mb-4" />
          <h4 className="font-display text-lg font-bold text-white mb-2">No Capsules Match Your Query</h4>
          <p className="text-xs text-space-muted">
            Try adjusting your search criteria or selecting another category filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map((course) => (
            <Card key={course._id} className="border-white/5 overflow-hidden flex flex-col justify-between group bg-space-dark/45 shadow-glass">
              <div>
                <div className="relative h-44 w-full rounded-xl overflow-hidden mb-4 border border-white/5 bg-space-bg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={course.thumbnailUrl || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800"} 
                    alt={course.title}
                    className="h-full w-full object-cover group-hover:scale-102 transition-transform duration-300"
                  />
                  {course.isPremium && (
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-primary to-secondary text-[8px] font-extrabold uppercase tracking-widest text-white px-2 py-1 rounded shadow-neon-cyan animate-pulse">
                      Premium
                    </div>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-white group-hover:text-primary transition-colors">{course.title}</h3>
                <p className="mt-2 text-xs text-space-muted line-clamp-3 leading-relaxed">{course.description}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[9px] bg-white/5 px-2 py-0.5 rounded font-extrabold text-space-muted uppercase tracking-widest">
                  {course.difficulty}
                </span>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover transition-colors"
                >
                  Start Course <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ChevronRight(props: any) {
  return (
    <svg 
      fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" 
      className={props.className}
      {...props}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}
