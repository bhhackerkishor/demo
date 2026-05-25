"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { Card } from "@/components/Card";
import { Markdown } from "@/components/Markdown";
import { 
  ArrowLeft, BookOpen, Clock, Lock, CheckSquare, Square, 
  ChevronRight, Award, AlertTriangle, ArrowRight, Loader2 
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CourseReaderPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = React.use(params);
  const slug = resolvedParams.slug;
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Progress Tracking (stored in LocalStorage)
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);

  // 1. Fetch Course details
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/courses/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setCourse(data.course);
          const courseLessons = data.course.lessons || [];
          setLessons(courseLessons);
          if (courseLessons.length > 0) {
            setSelectedLesson(courseLessons[0]);
          }

          // Load completed lesson progress from LocalStorage
          if (data.course?._id) {
            const saved = localStorage.getItem(`DemoAI_progress_${data.course._id}`);
            if (saved) {
              setCompletedLessonIds(JSON.parse(saved));
            }
          }
        } else {
          showToast("Course capsule could not be retrieved.", "error");
          router.push("/dashboard");
        }
      } catch (err) {
        console.error(err);
        showToast("Error loading study materials.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [slug, router, showToast]);

  // 2. Mark Lesson Completed toggles
  const toggleLessonCompletion = (lessonId: string) => {
    if (!course?._id) return;

    let updated = [...completedLessonIds];
    if (updated.includes(lessonId)) {
      updated = updated.filter((id) => id !== lessonId);
      showToast("Lesson progress unmarked.", "info");
    } else {
      updated.push(lessonId);
      showToast("Lecture lesson completed!", "success");
    }

    setCompletedLessonIds(updated);
    localStorage.setItem(`DemoAI_progress_${course._id}`, JSON.stringify(updated));
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex-grow flex items-center justify-center p-8 text-center">
        <AlertTriangle className="h-10 w-10 text-accent mb-4" />
        <h4 className="font-display text-lg font-bold text-white mb-2">No Course Loaded</h4>
        <Link href="/dashboard" className="text-primary hover:underline">Return to Dashboard</Link>
      </div>
    );
  }

  // Calculate Progress stats
  const totalLessonsCount = lessons.length;
  const completedCount = completedLessonIds.filter(id => lessons.some(l => l._id === id)).length;
  const progressPercent = totalLessonsCount > 0 ? Math.round((completedCount / totalLessonsCount) * 100) : 0;

  // Membership checks
  const isPremiumUnlocked = user?.subscriptionStatus === "premium";

  return (
    <div className="flex-grow flex flex-col max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Back button and Course Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-space-border pb-6">
        <div className="space-y-1">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-hover mb-2 transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">{course.title}</h2>
          <p className="text-xs text-space-muted">{course.description}</p>
        </div>

        {/* Progress Display */}
        <div className="flex flex-col items-end gap-1.5 min-w-[200px] w-full md:w-auto">
          <div className="flex justify-between w-full text-xs font-semibold text-space-muted">
            <span>Syllabus Progress:</span>
            <span className="text-primary font-bold">{progressPercent}%</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div 
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-[10px] text-space-muted">
            {completedCount} of {totalLessonsCount} lectures read
          </span>
        </div>
      </div>

      <div className="flex-grow flex flex-col md:flex-row gap-8">
        
        {/* 1. Left Lessons Navigation Bar */}
        <aside className="w-full md:w-64 flex flex-col gap-4">
          <Card className="border-white/5 p-4 flex-grow flex flex-col h-full bg-space-dark/40">
            <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-2 mb-3 block">
              Lectures Syllabus
            </span>
            <div className="space-y-2 flex-grow overflow-y-auto max-h-[300px] md:max-h-[500px]">
              {lessons.length === 0 ? (
                <div className="text-xs text-space-muted text-center py-6">No lessons compiled.</div>
              ) : (
                lessons.map((less, index) => {
                  const isSelected = selectedLesson?._id === less._id;
                  const isRead = completedLessonIds.includes(less._id);
                  const isLocked = course.isPremium && !less.isFreePreview && !isPremiumUnlocked;

                  return (
                    <button
                      key={less._id}
                      onClick={() => !isLocked && setSelectedLesson(less)}
                      className={`w-full text-left rounded-xl p-3 text-xs transition-all flex items-start gap-2.5 border cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-primary/10 to-secondary/5 border-primary/30 text-white font-semibold shadow-[0_0_12px_rgba(6,182,212,0.06)]"
                          : "border-transparent text-space-muted hover:bg-white/5 hover:text-white"
                      } ${isLocked ? "opacity-60 cursor-not-allowed" : ""}`}
                    >
                      <div className="mt-0.5 flex-shrink-0">
                        {isLocked ? (
                          <Lock className="h-3.5 w-3.5 text-accent" />
                        ) : isRead ? (
                          <div className="h-3.5 w-3.5 rounded-full bg-primary/20 border border-primary flex items-center justify-center">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          </div>
                        ) : (
                          <div className="h-3.5 w-3.5 rounded-full bg-white/5 border border-white/10" />
                        )}
                      </div>
                      <div className="flex-grow overflow-hidden">
                        <span className="block truncate font-medium">{index + 1}. {less.title}</span>
                        <span className="text-[10px] text-space-muted mt-1 block">
                          {less.duration} mins {less.isFreePreview && "• Free Preview"}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </Card>
        </aside>

        {/* 2. Main Reading Canvas workspace */}
        <div className="flex-1 flex flex-col min-h-[400px]">
          {selectedLesson ? (
            (() => {
              const isLocked = course.isPremium && !selectedLesson.isFreePreview && !isPremiumUnlocked;

              if (isLocked) {
                return (
                  <Card className="flex-grow border-accent/20 bg-space-dark/50 flex flex-col items-center justify-center text-center p-12">
                    <Lock className="h-12 w-12 text-accent animate-bounce mb-4" />
                    <h3 className="font-display text-xl font-bold text-white mb-2">Premium Lecture Capsule</h3>
                    <p className="max-w-md text-xs sm:text-sm text-space-muted leading-relaxed mb-8">
                      This lecture is part of our advanced curriculum catalog. Upgrade to Premium Membership to unlock all courses, citations details, and unlimited AI chatbot doubt solver keys.
                    </p>
                    <Link
                      href="/dashboard"
                      className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary px-8 text-sm font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all"
                    >
                      Go to Billing & Upgrade <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Card>
                );
              }

              return (
                <Card className="flex-grow border-white/5 bg-space-dark/25 p-8 flex flex-col justify-between">
                  <div className="space-y-6">
                    {/* Lesson sub-header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-space-border pb-4 gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-primary font-semibold">
                        <Clock className="h-4 w-4" /> {selectedLesson.duration} minutes reading lecture
                      </div>
                      
                      {/* Checkbox completion */}
                      <button
                        onClick={() => toggleLessonCompletion(selectedLesson._id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-space-muted hover:text-white transition-colors cursor-pointer"
                      >
                        {completedLessonIds.includes(selectedLesson._id) ? (
                          <>
                            <CheckSquare className="h-4.5 w-4.5 text-primary" /> Completed
                          </>
                        ) : (
                          <>
                            <Square className="h-4.5 w-4.5" /> Mark Completed
                          </>
                        )}
                      </button>
                    </div>

                    {/* Lesson Content Canvas */}
                    <article className="prose prose-invert prose-sm leading-relaxed max-w-none text-white">
                      <h1 className="font-display text-2xl font-extrabold text-white mb-6">
                        {selectedLesson.title}
                      </h1>
                      
                      {selectedLesson.content ? (
                        <Markdown content={selectedLesson.content} />
                      ) : (
                        <p className="text-space-muted italic text-center py-12">Lecture text contents currently blank.</p>
                      )}
                    </article>
                  </div>

                  {/* Graduation/Premium Banner if full progress complete */}
                  {progressPercent === 100 && (
                    <div className="mt-12 rounded-xl bg-primary/10 border border-primary/20 p-4 flex items-center gap-3">
                      <Award className="h-6 w-6 text-primary flex-shrink-0 animate-pulse" />
                      <div className="text-xs">
                        <strong className="text-white">Curriculum Complete!</strong> You have finished reading all lecture modules under this course envelope.
                      </div>
                    </div>
                  )}
                </Card>
              );
            })()
          ) : (
            <Card className="flex-grow border-white/5 bg-space-dark/25 flex flex-col items-center justify-center text-center p-12">
              <BookOpen className="h-10 w-10 text-space-muted mb-4" />
              <h3 className="font-display text-lg font-bold text-white mb-2">Select a Lecture</h3>
              <p className="text-xs text-space-muted">Choose any lesson from the sidebar syllabus listing to begin studying.</p>
            </Card>
          )}
        </div>

      </div>

    </div>
  );
}
