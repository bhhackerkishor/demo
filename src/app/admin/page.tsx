"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";
import { Card } from "@/components/Card";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { 
  Shield, UploadCloud, Users, BookOpen, Brain, CreditCard, PlusCircle,
  FileText, Trash2, CheckCircle, Clock, Loader2, Sparkles, BarChart2, 
  ShieldAlert, Settings, Award, Edit3, Save, ArrowRight, UserCheck
} from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  // Tab states: 'analytics' | 'knowledge' | 'courses' | 'users'
  const [adminTab, setAdminTab] = useState<"analytics" | "knowledge" | "courses" | "users">("analytics");
  
  // Ingest state
  const [file, setFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [uploading, setUploading] = useState(false);

  // Course creation / edit state
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseDifficulty, setCourseDifficulty] = useState("beginner");
  const [coursePremium, setCoursePremium] = useState(false);
  const [courseThumb, setCourseThumb] = useState("");
  const [courseLoading, setCourseLoading] = useState(false);
  const [editingCourseSlug, setEditingCourseSlug] = useState<string | null>(null);

  // Lesson creation / edit state
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [lessonDuration, setLessonDuration] = useState(15);
  const [lessonFree, setLessonFree] = useState(false);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);

  // Analytics & Lists states
  const [stats, setStats] = useState<any>(null);
  const [recentPayments, setRecentPayments] = useState<any[]>([]);
  const [recentMaterials, setRecentMaterials] = useState<any[]>([]);
  const [recentDoubts, setRecentDoubts] = useState<any[]>([]);
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);

  // 1. Fetch Analytics & Feeds
  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const res = await fetch("/api/admin/analytics");
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setRecentPayments(data.recentPayments || []);
        setRecentMaterials(data.recentMaterials || []);
        setRecentDoubts(data.recentDoubts || []);
      }
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // 2. Fetch Courses list
  const fetchCourses = async () => {
    try {
      const res = await fetch("/api/courses");
      if (res.ok) {
        const data = await res.json();
        setCoursesList(data.courses || []);
        if (data.courses && data.courses.length > 0 && !selectedCourseId) {
          setSelectedCourseId(data.courses[0]._id);
        }
      }
    } catch (err) {
      console.error("Failed to load courses list:", err);
    }
  };

  // 3. Fetch Users list (Admin only)
  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to retrieve students catalog.", "error");
    } finally {
      setUsersLoading(false);
    }
  };

  // 4. Document Ingestion
  const handleIngestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || uploading) return;

    setUploading(true);
    showToast("Beginning PDF text parser chunking...", "info");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", docTitle || file.name);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        showToast("RAG vector database successfully indexed!", "success");
        setFile(null);
        setDocTitle("");
        fetchAnalytics(); // Refresh
      } else {
        showToast(data.error || "Ingestion pipeline failed.", "error");
      }
    } catch (err: any) {
      showToast(err.message || "Upload error.", "error");
    } finally {
      setUploading(false);
    }
  };

  // 5. Purge knowledge materials
  const purgeMaterial = async (materialId: string) => {
    if (!confirm("Are you sure you want to delete this document and purge all associated RAG vector chunks?")) return;
    try {
      const res = await fetch(`/api/admin/analytics?materialId=${materialId}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Knowledge embeddings successfully purged.", "success");
        fetchAnalytics(); // Reload
      } else {
        const err = await res.json();
        showToast(err.error, "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. Publish / Update Course
  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || courseLoading) return;

    setCourseLoading(true);

    try {
      const isEditing = !!editingCourseSlug;
      const url = isEditing ? `/api/courses/${editingCourseSlug}` : "/api/courses";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: courseTitle,
          description: courseDesc,
          difficulty: courseDifficulty,
          isPremium: coursePremium,
          thumbnailUrl: courseThumb || undefined,
        }),
      });

      if (res.ok) {
        showToast(isEditing ? "Course details updated." : "New course Published!", "success");
        setCourseTitle("");
        setCourseDesc("");
        setCourseThumb("");
        setEditingCourseSlug(null);
        fetchCourses();
      } else {
        const err = await res.json();
        showToast(err.error, "error");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCourseLoading(false);
    }
  };

  // Select Course for Edit
  const startEditCourse = (course: any) => {
    setEditingCourseSlug(course.slug);
    setCourseTitle(course.title);
    setCourseDesc(course.description);
    setCourseDifficulty(course.difficulty);
    setCoursePremium(course.isPremium);
    setCourseThumb(course.thumbnailUrl || "");
    showToast(`Loaded: ${course.title}`, "info");
  };

  // Purge Course
  const purgeCourse = async (slug: string) => {
    if (!confirm("Are you sure you want to completely delete this course and purge all of its lectures?")) return;
    try {
      const res = await fetch(`/api/courses/${slug}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Course capsule unlinked and deleted.", "success");
        fetchCourses();
      } else {
        const err = await res.json();
        showToast(err.error, "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 7. Publish / Update Lesson
  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !lessonTitle.trim() || lessonLoading) return;

    setLessonLoading(true);

    try {
      const isEditing = !!editingLessonId;
      const url = isEditing ? `/api/lessons/${editingLessonId}` : "/api/lessons";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: selectedCourseId,
          title: lessonTitle,
          content: lessonContent,
          duration: lessonDuration,
          isFreePreview: lessonFree,
        }),
      });

      if (res.ok) {
        showToast(isEditing ? "Lecture lesson updated." : "Lecture lesson published!", "success");
        setLessonTitle("");
        setLessonContent("");
        setEditingLessonId(null);
        fetchCourses();
      } else {
        const err = await res.json();
        showToast(err.error, "error");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLessonLoading(false);
    }
  };

  // Select Lesson for Edit
  const startEditLesson = (lesson: any) => {
    setEditingLessonId(lesson._id);
    setSelectedCourseId(lesson.courseId);
    setLessonTitle(lesson.title);
    setLessonContent(lesson.content || "");
    setLessonDuration(lesson.duration);
    setLessonFree(lesson.isFreePreview || false);
    showToast(`Editing lecture: ${lesson.title}`, "info");
  };

  // Purge Lesson
  const purgeLesson = async (lessonId: string) => {
    if (!confirm("Are you sure you want to delete this lecture lesson?")) return;
    try {
      const res = await fetch(`/api/lessons/${lessonId}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Lesson deleted.", "success");
        fetchCourses();
      } else {
        const err = await res.json();
        showToast(err.error, "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 8. Edit student privilege/privileges
  const updateUserPrivileges = async (userId: string, roleUpdate: string, subscriptionUpdate: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          updates: {
            role: roleUpdate,
            subscriptionStatus: subscriptionUpdate,
          },
        }),
      });

      if (res.ok) {
        showToast("Student permissions updated.", "success");
        fetchUsers();
        fetchAnalytics(); // Refresh counts
      } else {
        const err = await res.json();
        showToast(err.error, "error");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger loads on mounts
  useEffect(() => {
    fetchAnalytics();
    fetchCourses();
  }, []);

  // Monitor tabs selection
  useEffect(() => {
    if (adminTab === "users") {
      fetchUsers();
    }
  }, [adminTab]);

  return (
    <div className="flex-grow flex flex-col md:flex-row max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 gap-8">
      
      {/* 1. Left Nav Sidebar controls */}
      <aside className="w-full md:w-64 flex flex-col gap-6">
        
        {/* Admin Tag */}
        <Card className="border-primary/20 bg-space-dark/80 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-primary/10 blur-xl animate-pulse" />
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white uppercase">
              AD
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-white">Administrator</span>
              <span className="text-[10px] text-primary font-bold uppercase tracking-wider">Secured Vault Access</span>
            </div>
          </div>
        </Card>

        {/* Tab Selection */}
        <Card className="border-white/5 p-2 space-y-1">
          <button
            onClick={() => setAdminTab("analytics")}
            className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
              adminTab === "analytics"
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/30 text-white"
                : "text-space-muted hover:text-white hover:bg-white/5"
            }`}
          >
            <BarChart2 className="h-4.5 w-4.5" />
            Control Analytics
          </button>
          <button
            onClick={() => setAdminTab("knowledge")}
            className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
              adminTab === "knowledge"
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/30 text-white"
                : "text-space-muted hover:text-white hover:bg-white/5"
            }`}
          >
            <UploadCloud className="h-4.5 w-4.5" />
            AI Knowledge Base
          </button>
          <button
            onClick={() => setAdminTab("courses")}
            className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
              adminTab === "courses"
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/30 text-white"
                : "text-space-muted hover:text-white hover:bg-white/5"
            }`}
          >
            <PlusCircle className="h-4.5 w-4.5" />
            Course Builder
          </button>
          <button
            onClick={() => setAdminTab("users")}
            className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
              adminTab === "users"
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/30 text-white"
                : "text-space-muted hover:text-white hover:bg-white/5"
            }`}
          >
            <Users className="h-4.5 w-4.5" />
            Student Manager
          </button>
        </Card>
      </aside>

      {/* 2. Main Admin workspace panels */}
      <div className="flex-grow flex flex-col min-h-[500px]">
        
        {/* TAB 1: Analytics & Activity feeds */}
        {adminTab === "analytics" && (
          <div className="space-y-8">
            
            {/* Analytics Counter Grid */}
            {analyticsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <LoadingSkeleton className="h-24 w-full" />
                <LoadingSkeleton className="h-24 w-full" />
                <LoadingSkeleton className="h-24 w-full" />
                <LoadingSkeleton className="h-24 w-full" />
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-white/5 p-4 flex flex-col justify-between relative overflow-hidden bg-space-dark/45 hoverGlow={false}">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-space-muted">Total Students</span>
                  <h4 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2">{stats?.totalUsers || 0}</h4>
                  <Users className="absolute bottom-2 right-2 h-8 w-8 text-primary/10" />
                </Card>
                <Card className="border-white/5 p-4 flex flex-col justify-between relative overflow-hidden bg-space-dark/45 hoverGlow={false}">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-space-muted">Premium Tier</span>
                  <h4 className="font-display text-2xl sm:text-3xl font-extrabold text-neon-purple mt-2">{stats?.totalPremiumUsers || 0}</h4>
                  <CreditCard className="absolute bottom-2 right-2 h-8 w-8 text-secondary/10" />
                </Card>
                <Card className="border-white/5 p-4 flex flex-col justify-between relative overflow-hidden bg-space-dark/45 hoverGlow={false}">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-space-muted">RAG Materials</span>
                  <h4 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-2">{stats?.totalMaterials || 0}</h4>
                  <FileText className="absolute bottom-2 right-2 h-8 w-8 text-primary/10" />
                </Card>
                <Card className="border-white/5 p-4 flex flex-col justify-between relative overflow-hidden bg-space-dark/45 hoverGlow={false}">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-space-muted">Est. Earnings</span>
                  <h4 className="font-display text-2xl sm:text-3xl font-extrabold text-primary mt-2">₹{stats?.totalEarnings || 0}</h4>
                  <Sparkles className="absolute bottom-2 right-2 h-8 w-8 text-accent/10" />
                </Card>
              </div>
            )}

            {/* Premium Interactive SVG Chart */}
            <Card className="border-white/5 bg-space-dark/30 p-6 flex flex-col relative overflow-hidden shadow-neon-cyan">
              <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-6">
                Active Student Growth & Revenue Trend
              </span>
              
              <div className="w-full h-48 sm:h-56 select-none relative">
                {/* SVG Drawing Canvas */}
                <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                  {/* Gradients */}
                  <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="0" y1="40" x2="600" y2="40" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="0" y1="90" x2="600" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="0" y1="140" x2="600" y2="140" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="0" y1="190" x2="600" y2="190" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

                  {/* Filled Area below Line */}
                  <path 
                    d="M0,190 L100,160 L200,130 L300,110 L400,60 L500,45 L600,20 L600,190 Z" 
                    fill="url(#chartGradient)" 
                  />

                  {/* SVG line path drawing */}
                  <path 
                    d="M0,190 L100,160 L200,130 L300,110 L400,60 L500,45 L600,20" 
                    fill="none" 
                    stroke="#06b6d4" 
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_8px_#06b6d4]"
                  />

                  {/* Data Point Circles */}
                  <circle cx="100" cy="160" r="4.5" fill="#f3f4f6" stroke="#06b6d4" strokeWidth="2.5" />
                  <circle cx="200" cy="130" r="4.5" fill="#f3f4f6" stroke="#06b6d4" strokeWidth="2.5" />
                  <circle cx="300" cy="110" r="4.5" fill="#f3f4f6" stroke="#06b6d4" strokeWidth="2.5" />
                  <circle cx="400" cy="60" r="4.5" fill="#f3f4f6" stroke="#06b6d4" strokeWidth="2.5" />
                  <circle cx="500" cy="45" r="4.5" fill="#f3f4f6" stroke="#06b6d4" strokeWidth="2.5" />
                  <circle cx="600" cy="20" r="4.5" fill="#f3f4f6" stroke="#06b6d4" strokeWidth="2.5" />
                </svg>
              </div>

              {/* X-axis legends */}
              <div className="flex justify-between w-full text-[10px] font-bold text-space-muted uppercase mt-3">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun (Active)</span>
              </div>
            </Card>

            {/* Activities tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Recent doubts cleared */}
              <Card className="border-white/5 flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-4">Latest Student doubts cleared</span>
                <div className="space-y-3 flex-grow overflow-y-auto max-h-[250px]">
                  {recentDoubts.length === 0 ? (
                    <div className="text-center text-xs text-space-muted py-8">No doubt solved records available.</div>
                  ) : (
                    recentDoubts.map((doubt: any) => (
                      <div key={doubt.id} className="border border-white/5 bg-white/3 font-sans rounded-xl p-3 space-y-1 text-xs">
                        <div className="flex justify-between items-center text-space-muted font-bold">
                          <span>{doubt.studentName} ({doubt.studentEmail})</span>
                          <span className="text-[9px] uppercase tracking-wider bg-white/5 px-1.5 py-0.5 rounded">
                            {new Date(doubt.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-white font-semibold italic">&ldquo;{doubt.questionPreview}&rdquo;</p>
                      </div>
                    ))
                  )}
                </div>
              </Card>

              {/* Recent payments */}
              <Card className="border-white/5 flex flex-col">
                <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-4">Latest Premium Checkout logs</span>
                <div className="space-y-3 flex-grow overflow-y-auto max-h-[250px]">
                  {recentPayments.length === 0 ? (
                    <div className="text-center text-xs text-space-muted py-8">No billing checkout records available.</div>
                  ) : (
                    recentPayments.map((pay: any) => (
                      <div key={pay._id} className="border border-white/5 bg-white/3 font-sans rounded-xl p-3 flex justify-between items-center text-xs">
                        <div className="space-y-1">
                          <span className="text-white font-bold block">{pay.userId?.name || "Student"}</span>
                          <span className="text-[10px] text-space-muted block">{pay.userId?.email}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-primary font-extrabold block">₹{pay.amount}</span>
                          <span className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${
                            pay.status === "completed" ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
                          }`}>
                            {pay.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>

            </div>
          </div>
        )}

        {/* TAB 2: AI Knowledge Base Document Ingestion */}
        {adminTab === "knowledge" && (
          <div className="space-y-8">
            
            {/* Upload PDF Block */}
            <Card className="border-primary/25 relative overflow-hidden bg-space-dark/50">
              <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-6 block">Ingest PDF/TXT into Vector Vault</span>
              
              <form onSubmit={handleIngestionSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-space-muted mb-2">Document Title</label>
                  <input 
                    type="text"
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="E.g. Biology Syllabus Chapter 4"
                    className="glass-input w-full rounded-xl py-2.5 px-4 text-sm"
                  />
                </div>

                <div className="border border-dashed border-white/10 rounded-2xl p-6 text-center hover:border-primary/50 transition-colors bg-white/2">
                  <input 
                    type="file"
                    required
                    accept=".pdf,.txt"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setFile(e.target.files[0]);
                        if (!docTitle) {
                          setDocTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ""));
                        }
                      }
                    }}
                    className="hidden"
                    id="file-selector"
                  />
                  <label htmlFor="file-selector" className="cursor-pointer space-y-2 block">
                    <UploadCloud className="h-10 w-10 text-space-muted mx-auto animate-float" />
                    <span className="text-xs font-semibold text-white block">
                      {file ? `Selected: ${file.name}` : "Click to select PDF or TXT Study Materials"}
                    </span>
                    <span className="text-[10px] text-space-muted block">Support files up to 10MB</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="w-full flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-sm font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" /> Ingesting & Generating Chunks Embeddings...
                    </span>
                  ) : (
                    "Ingest Document & Index Vectors"
                  )}
                </button>
              </form>
            </Card>

            {/* List of currently indexed PDF vault */}
            <Card className="border-white/5">
              <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-4 block">Currently Indexed RAG documents</span>
              
              <div className="space-y-4 max-h-[300px] overflow-y-auto">
                {recentMaterials.length === 0 ? (
                  <div className="text-center text-xs text-space-muted py-8">No documents ingested in knowledge vault yet.</div>
                ) : (
                  recentMaterials.map((mat: any) => (
                    <div key={mat._id} className="border border-white/5 bg-white/3 rounded-xl p-4 flex justify-between items-center text-xs">
                      <div className="space-y-1 overflow-hidden pr-4">
                        <span className="text-white font-bold block truncate">{mat.title}</span>
                        <span className="text-[10px] text-space-muted block truncate">{mat.fileName}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1 text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${
                          mat.processed ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent animate-pulse"
                        }`}>
                          {mat.processed ? "Processed" : "Pending"}
                        </span>
                        
                        <button
                          onClick={() => purgeMaterial(mat._id)}
                          className="h-8 w-8 flex items-center justify-center rounded bg-accent/5 hover:bg-accent/15 border border-accent/20 text-accent cursor-pointer"
                          title="Purge Document Vectors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

          </div>
        )}

        {/* TAB 3: Courses Builder */}
        {adminTab === "courses" && (
          <div className="space-y-8">
            
            {/* Split Creator workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Create / Edit Course Form */}
              <Card className="border-white/5">
                <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-4 flex justify-between items-center">
                  <span>{editingCourseSlug ? "1. Edit Course details" : "1. Publish New Course"}</span>
                  {editingCourseSlug && (
                    <button 
                      onClick={() => {
                        setEditingCourseSlug(null);
                        setCourseTitle("");
                        setCourseDesc("");
                        setCourseThumb("");
                      }}
                      className="text-[10px] text-accent hover:underline font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </span>

                <form onSubmit={handleSaveCourse} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Course Title</label>
                    <input 
                      type="text" required value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)}
                      placeholder="E.g. Cell Biology & Photosynthesis"
                      className="glass-input w-full rounded-xl py-2 px-3 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Description</label>
                    <textarea 
                      required value={courseDesc} onChange={(e) => setCourseDesc(e.target.value)}
                      placeholder="Provide description of curriculum syllabus..."
                      rows={3}
                      className="glass-input w-full rounded-xl py-2 px-3 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Difficulty</label>
                      <select 
                        value={courseDifficulty} onChange={(e) => setCourseDifficulty(e.target.value)}
                        className="glass-input w-full rounded-xl py-2 px-3 text-xs"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Thumbnail URL</label>
                      <input 
                        type="text" value={courseThumb} onChange={(e) => setCourseThumb(e.target.value)}
                        placeholder="Https://images.unsplash..."
                        className="glass-input w-full rounded-xl py-2 px-3 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <input 
                      type="checkbox" id="is-premium" checked={coursePremium} onChange={(e) => setCoursePremium(e.target.checked)}
                      className="h-4 w-4 bg-white/5 border border-white/10 rounded"
                    />
                    <label htmlFor="is-premium" className="font-bold text-white uppercase tracking-widest">Mark as Premium Locked</label>
                  </div>

                  <button
                    type="submit"
                    disabled={courseLoading}
                    className="w-full flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-xs font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {courseLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : editingCourseSlug ? "Update Course Capsule" : "Publish Course Capsule"}
                  </button>
                </form>
              </Card>

              {/* Create / Edit Lesson Form */}
              <Card className="border-white/5">
                <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-4 flex justify-between items-center">
                  <span>{editingLessonId ? "2. Edit Lecture lesson" : "2. Add Lecture Lesson"}</span>
                  {editingLessonId && (
                    <button 
                      onClick={() => {
                        setEditingLessonId(null);
                        setLessonTitle("");
                        setLessonContent("");
                      }}
                      className="text-[10px] text-accent hover:underline font-semibold"
                    >
                      Cancel Edit
                    </button>
                  )}
                </span>

                <form onSubmit={handleSaveLesson} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Select Course</label>
                    <select 
                      value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)}
                      className="glass-input w-full rounded-xl py-2 px-3 text-xs"
                    >
                      {coursesList.length === 0 ? (
                        <option value="">-- No Courses Available --</option>
                      ) : (
                        coursesList.map((c) => (
                          <option key={c._id} value={c._id}>{c.title}</option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Lecture Title</label>
                    <input 
                      type="text" required value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)}
                      placeholder="E.g. Lecture 1: Enzyme Denaturation Processes"
                      className="glass-input w-full rounded-xl py-2 px-3 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Lecture Text / Material (Markdown)</label>
                    <textarea 
                      value={lessonContent} onChange={(e) => setLessonContent(e.target.value)}
                      placeholder="Provide Markdown details..."
                      rows={4}
                      className="glass-input w-full rounded-xl py-2 px-3 text-xs font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-space-muted uppercase tracking-widest mb-1.5">Duration (mins)</label>
                      <input 
                        type="number" required value={lessonDuration} onChange={(e) => setLessonDuration(parseInt(e.target.value))}
                        className="glass-input w-full rounded-xl py-2 px-3 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-6">
                      <input 
                        type="checkbox" id="lesson-preview" checked={lessonFree} onChange={(e) => setLessonFree(e.target.checked)}
                        className="h-4 w-4 bg-white/5 border border-white/10 rounded"
                      />
                      <label htmlFor="lesson-preview" className="font-bold text-white uppercase tracking-widest">Free Preview</label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={lessonLoading || !selectedCourseId}
                    className="w-full flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-xs font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {lessonLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : editingLessonId ? "Update Lecture Details" : "Publish Lecture Lesson"}
                  </button>
                </form>
              </Card>

            </div>

            {/* Courses Management Table */}
            <Card className="border-white/5">
              <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-4 block">
                Manage Course Capsules & Lecture Sheets
              </span>

              <div className="space-y-4 max-h-[400px] overflow-y-auto">
                {coursesList.length === 0 ? (
                  <div className="text-center text-xs text-space-muted py-6">No courses published yet.</div>
                ) : (
                  coursesList.map((course) => (
                    <div key={course._id} className="border border-white/5 bg-white/2 rounded-xl p-4 space-y-3">
                      <div className="flex justify-between items-start border-b border-white/5 pb-2.5">
                        <div className="space-y-1">
                          <span className="text-white font-bold block text-sm">{course.title}</span>
                          <span className="text-[10px] text-space-muted block">Difficulty: {course.difficulty} • {course.isPremium ? "Premium locked" : "Free access"}</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditCourse(course)}
                            className="h-7 px-2.5 rounded bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold cursor-pointer"
                          >
                            Edit Capsule
                          </button>
                          <button
                            onClick={() => purgeCourse(course.slug)}
                            className="h-7 w-7 flex items-center justify-center rounded bg-accent/5 hover:bg-accent/15 border border-accent/20 text-accent cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Display lessons nested under this course */}
                      <div className="space-y-2 pl-4 border-l border-white/5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-space-muted">Course Lectures:</span>
                        {course.lessons && course.lessons.length > 0 ? (
                          course.lessons.map((less: any, index: number) => (
                            <div key={less._id} className="flex justify-between items-center text-[11px] py-1 border-b border-white/3 last:border-b-0">
                              <span className="text-white truncate max-w-xs">{index + 1}. {less.title} {less.isFreePreview ? "(Preview)" : ""}</span>
                              <div className="flex gap-1.5 flex-shrink-0">
                                <button
                                  onClick={() =>
                                        startEditLesson({
                                          ...less,
                                          courseId: course._id,
                                        })
                                      }
                                  className="text-[9px] text-primary hover:underline cursor-pointer"
                                >
                                  Edit
                                </button>
                                <span className="text-white/20">|</span>
                                <button
                                  onClick={() => purgeLesson(less._id)}
                                  className="text-[9px] text-accent hover:underline cursor-pointer"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-[10px] text-space-muted italic">No lectures uploaded under this module.</div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

          </div>
        )}

        {/* TAB 4: Student Manager Privileges */}
        {adminTab === "users" && (
          <Card className="border-white/5">
            <span className="text-xs font-bold uppercase tracking-wider text-space-muted border-b border-space-border pb-3 mb-6 block">
              Manage Registered Student Privileges
            </span>

            <div className="overflow-x-auto">
              {usersLoading ? (
                <div className="space-y-2">
                  <LoadingSkeleton className="h-8 w-full" />
                  <LoadingSkeleton className="h-8 w-full" />
                </div>
              ) : usersList.length === 0 ? (
                <div className="text-center text-xs text-space-muted py-8">No registered user profiles found.</div>
              ) : (
                <table className="w-full text-left font-sans text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-space-muted font-bold">
                      <th className="pb-3">Name</th>
                      <th className="pb-3">Email Address</th>
                      <th className="pb-3 text-center">System Role</th>
                      <th className="pb-3 text-center">Membership Status</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u._id} className="border-b border-white/5 last:border-b-0 hover:bg-white/2 transition-all">
                        <td className="py-3 font-semibold text-white">{u.name}</td>
                        <td className="py-3 text-space-muted">{u.email}</td>
                        <td className="py-3 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded font-extrabold uppercase text-[9px] ${
                            u.role === "admin" ? "bg-primary/20 text-primary" : "bg-white/5 text-space-muted"
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded font-extrabold uppercase text-[9px] ${
                            u.subscriptionStatus === "premium" ? "bg-secondary/20 text-secondary" : "bg-white/5 text-space-muted"
                          }`}>
                            {u.subscriptionStatus}
                          </span>
                        </td>
                        <td className="py-3 text-right space-x-2">
                          <button
                            onClick={() => updateUserPrivileges(
                              u._id, 
                              u.role === "admin" ? "student" : "admin", 
                              u.subscriptionStatus
                            )}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1 rounded text-[10px] font-semibold text-white cursor-pointer"
                          >
                            Toggle Role
                          </button>
                          <button
                            onClick={() => updateUserPrivileges(
                              u._id, 
                              u.role, 
                              u.subscriptionStatus === "premium" ? "free" : "premium"
                            )}
                            className="bg-primary/10 hover:bg-primary/20 border border-primary/20 px-2 py-1 rounded text-[10px] font-semibold text-primary cursor-pointer"
                          >
                            Toggle Membership
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </Card>
        )}

      </div>

    </div>
  );
}
