"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { Card } from "@/components/Card";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { 
  Brain, BookOpen, User, CreditCard, Sparkles, Send, Loader2, 
  Trash2, MessageSquare, Compass, ShieldAlert, Award, FileText, CheckCircle ,Lock
} from "lucide-react";
import Link from "next/link";
import { Markdown } from "@/components/Markdown";

interface Message {
  sender: "user" | "ai";
  text: string;
  sources?: {
    docTitle: string;
    pageNumber?: number;
    chunkSnippet: string;
  }[];
  timestamp?: string;
}

interface Conversation {
  conversationId: string;
  preview: string;
  lastMessageTime: string;
}

export default function StudentDashboard() {
  const { user, checkSession } = useAuth();
  
  // Tab states: 'doubts' | 'courses' | 'account'
  const [activeTab, setActiveTab] = useState<"doubts" | "courses" | "account">("doubts");
  
  // Doubt chatbot states
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [sidebarLoading, setSidebarLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Courses state
  const [courses, setCourses] = useState<any[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);

  // Billing / payment state
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // 1. Fetch Conversations sidebar
  const fetchConversations = async () => {
    try {
      setSidebarLoading(true);
      const res = await fetch("/api/ai/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } catch (err) {
      console.error("Failed to load conversations:", err);
    } finally {
      setSidebarLoading(false);
    }
  };

  // 2. Load Selected Conversation
  const loadConversation = async (convId: string) => {
    try {
      setChatLoading(true);
      setActiveConversationId(convId);
      const res = await fetch(`/api/ai/conversations?conversationId=${convId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error("Failed to load thread:", err);
    } finally {
      setChatLoading(false);
    }
  };

  // 3. Clear Chat history
  const clearChatHistory = async () => {
    if (!confirm("Are you sure you want to clear your entire doubt solving history?")) return;
    try {
      setChatLoading(true);
      const res = await fetch("/api/ai/conversations", { method: "DELETE" });
      if (res.ok) {
        setMessages([]);
        setActiveConversationId("");
        fetchConversations();
      }
    } catch (err) {
      console.error("Failed to purge chats:", err);
    } finally {
      setChatLoading(false);
    }
  };

  // 4. Send Doubt Question
  const sendDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || chatLoading) return;

    const currentMsg = inputMessage;
    setInputMessage("");

    // Append student message instantly
    const studentMessage: Message = { sender: "user", text: currentMsg };
    setMessages((prev) => [...prev, studentMessage]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: currentMsg,
          conversationId: activeConversationId || undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        
        // Append AI response
        const aiMessage: Message = {
          sender: "ai",
          text: data.answer,
          sources: data.sources,
        };
        setMessages((prev) => [...prev, aiMessage]);

        // If this was a new thread, save its conversation ID and refresh list
        if (!activeConversationId) {
          setActiveConversationId(data.conversationId);
          fetchConversations();
        }
      } else {
        const errData = await res.json();
        setMessages((prev) => [
          ...prev,
          { sender: "ai", text: `⚠️ Error: ${errData.error || "Failed to solve doubt."}` },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "❌ Connection error. Please verify your server." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // 5. Fetch Courses
  const fetchCourses = async () => {
    try {
      setCoursesLoading(true);
      const res = await fetch("/api/courses");
      if (res.ok) {
        const data = await res.json();
        setCourses(data.courses || []);
      }
    } catch (err) {
      console.error("Failed to load courses:", err);
    } finally {
      setCoursesLoading(false);
    }
  };

  // 6. Checkout Premium (Razorpay dynamic load & integration)
  const upgradeToPremium = async () => {
    setPaymentLoading(true);
    setPaymentSuccess(false);

    try {
      // 1. Create order
      const orderRes = await fetch("/api/payments/create-order", { method: "POST" });
      if (!orderRes.ok) {
        throw new Error("Failed to initialize billing order.");
      }

      const orderData = await orderRes.json();

      // 2. Load Razorpay script dynamically
      const loadScript = () => {
        return new Promise((resolve) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve(true);
          script.onerror = () => resolve(false);
          document.body.appendChild(script);
        });
      };

      const loaded = await loadScript();
      if (!loaded) {
        alert("Razorpay checkout script failed to load. Are you connected to the internet?");
        setPaymentLoading(false);
        return;
      }

      // 3. Configure Razorpay checkout popup
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "DemoAI Premium",
        description: "1-Month Premium Subscription Upgrade",
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            setPaymentLoading(true);
            
            // 4. Verify transaction signature
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: orderData.orderId,
                paymentId: response.razorpay_payment_id || "pay_mock_12345",
                signature: response.razorpay_signature || "simulated_sig_12345",
              }),
            });

            if (verifyRes.ok) {
              setPaymentSuccess(true);
              await checkSession(); // Reload student status
              alert("Congratulations! Subscription activated successfully. Welcome to Premium!");
            } else {
              const err = await verifyRes.json();
              alert(`Payment verification failed: ${err.error}`);
            }
          } catch (verifyError) {
            console.error(verifyError);
          } finally {
            setPaymentLoading(false);
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: "#06b6d4",
        },
        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
          },
        },
      };

      // 5. Open checkout portal
      const rzpInstance = new (window as any).Razorpay(options);
      rzpInstance.open();

    } catch (err: any) {
      alert(`Billing error: ${err.message}`);
      setPaymentLoading(false);
    }
  };

  // Trigger loads on mounts
  useEffect(() => {
    fetchConversations();
    fetchCourses();
  }, []);

  // Auto-scroll chat window to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatLoading]);

  return (
    <div className="flex-grow flex flex-col md:flex-row max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 gap-8">
      
      {/* 1. Left Menu / Status panel */}
      <aside className="w-full md:w-64 flex flex-col gap-6">
        
        {/* User Card */}
        <Card className="border-white/5 bg-space-dark/65 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-primary/10 blur-xl" />
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-white uppercase">
              {user?.name.substring(0, 2)}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-semibold text-white truncate">{user?.name}</span>
              <span className="text-xs text-space-muted truncate">{user?.email}</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-space-border flex items-center justify-between">
            <span className="text-xs text-space-muted">Membership:</span>
            <span className={`inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider ${
              user?.subscriptionStatus === "premium" ? "text-neon-purple font-extrabold" : "text-space-muted"
            }`}>
              {user?.subscriptionStatus === "premium" && <Award className="h-3 w-3" />}
              {user?.subscriptionStatus}
            </span>
          </div>
        </Card>

        {/* Tab Controls Navigation */}
        <Card className="border-white/5 p-2 space-y-1">
          <button
            onClick={() => setActiveTab("doubts")}
            className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "doubts" 
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/30 text-white"
                : "text-space-muted hover:text-white hover:bg-white/5"
            }`}
          >
            <Brain className="h-4.5 w-4.5" />
            AI Doubt Solver
          </button>
          <button
            onClick={() => setActiveTab("courses")}
            className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "courses" 
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/30 text-white"
                : "text-space-muted hover:text-white hover:bg-white/5"
            }`}
          >
            <Compass className="h-4.5 w-4.5" />
            Study Courses
          </button>
          <button
            onClick={() => setActiveTab("account")}
            className={`w-full flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
              activeTab === "account" 
                ? "bg-gradient-to-r from-primary/20 to-secondary/10 border border-primary/30 text-white"
                : "text-space-muted hover:text-white hover:bg-white/5"
            }`}
          >
            <CreditCard className="h-4.5 w-4.5" />
            Billing & Upgrades
          </button>
        </Card>
      </aside>

      {/* 2. Main Content Display box */}
      <div className="flex-1 flex flex-col min-h-[500px]">
        
        {/* Tab 1: AI Doubt Solver Chat Panel */}
        {activeTab === "doubts" && (
          <div className="flex-grow flex flex-col md:flex-row gap-6 relative">
            
            {/* Sidebar Threads list */}
            <div className="w-full md:w-56 flex flex-col gap-4">
              <Card className="border-white/5 p-4 flex-grow flex flex-col h-full bg-space-dark/40 min-h-[150px] md:min-h-0">
                <div className="flex items-center justify-between mb-4 border-b border-space-border pb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-space-muted">Recent Doubts</span>
                  <button 
                    onClick={() => { setMessages([]); setActiveConversationId(""); }}
                    className="text-[10px] text-primary hover:text-primary-hover font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3 animate-spin" /> New
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 max-h-[200px] md:max-h-[350px]">
                  {sidebarLoading ? (
                    <div className="space-y-2">
                      <LoadingSkeleton className="h-8 w-full" />
                      <LoadingSkeleton className="h-8 w-full" />
                    </div>
                  ) : conversations.length === 0 ? (
                    <div className="text-center text-xs text-space-muted py-6">No previous doubts solved.</div>
                  ) : (
                    conversations.map((conv) => (
                      <button
                        key={conv.conversationId}
                        onClick={() => loadConversation(conv.conversationId)}
                        className={`w-full text-left rounded-lg p-2 text-xs transition-all flex items-start gap-1.5 border truncate cursor-pointer ${
                          activeConversationId === conv.conversationId
                            ? "bg-white/5 border-primary/30 text-white font-semibold"
                            : "border-transparent text-space-muted hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <MessageSquare className="h-3.5 w-3.5 mt-0.5 text-primary flex-shrink-0" />
                        <span className="truncate">{conv.preview}</span>
                      </button>
                    ))
                  )}
                </div>

                <button
                  onClick={clearChatHistory}
                  className="mt-4 w-full flex items-center justify-center gap-1.5 rounded-lg border border-accent/20 hover:border-accent/40 bg-accent/5 hover:bg-accent/15 py-2 text-xs font-semibold text-accent transition-all cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Purge History
                </button>
              </Card>
            </div>

            {/* Chat Box Widget */}
            <div className="flex-grow flex flex-col">
              <Card className="border-white/5 flex-grow flex flex-col bg-space-dark/30 h-[500px] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-secondary/5 blur-2xl" />
                
                {/* Chat Message feed view */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[380px]">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8">
                      <Brain className="h-12 w-12 text-primary animate-bounce mb-4" />
                      <h4 className="font-display text-lg font-bold text-white mb-2">Unleash AI Study doubts</h4>
                      <p className="max-w-md text-xs sm:text-sm text-space-muted leading-relaxed">
                        Type any academic doubt below. The assistant will answer **strictly** based on study documents and lecture notes uploaded by admins in our knowledge vault.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex flex-col max-w-[85%] rounded-2xl p-4 gap-2 text-sm border ${
                          msg.sender === "user"
                            ? "self-end bg-gradient-to-br from-primary/10 to-secondary/5 border-primary/30 text-white rounded-br-none"
                            : "self-start bg-white/5 border-white/10 text-space-text rounded-bl-none"
                        }`}
                      >
                        <span className="text-[10px] font-bold uppercase tracking-wider text-space-muted">
                          {msg.sender === "user" ? "You" : "DemoAIAI Tutor"}
                        </span>
                        
                        {/* Text Render */}
                        {msg.sender === "user" ? (
                          <div className="whitespace-pre-wrap">{msg.text}</div>
                        ) : (
                          <Markdown content={msg.text} />
                        )}

                        {/* Source citations details */}
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="mt-2 pt-2 border-t border-white/5 space-y-1.5">
                            <span className="text-[10px] font-semibold text-primary uppercase tracking-widest flex items-center gap-1">
                              <FileText className="h-3 w-3" /> Citations & Sources:
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.sources.map((src, sIdx) => (
                                <div 
                                  key={sIdx}
                                  className="text-[10px] bg-white/5 border border-white/10 hover:border-primary/40 px-2 py-0.5 rounded text-space-muted hover:text-white cursor-help transition-all"
                                  title={src.chunkSnippet}
                                >
                                  {src.docTitle} {src.pageNumber ? `(p. ${src.pageNumber})` : ""}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}

                  {chatLoading && (
                    <div className="self-start flex items-center gap-2 rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-space-muted rounded-bl-none animate-pulse">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      Retrieving vector context and drafting strictly factual answers...
                    </div>
                  )}

                  <div ref={chatBottomRef} />
                </div>

                {/* Input Text Form */}
                <form onSubmit={sendDoubt} className="border-t border-space-border/50 p-4 flex gap-2 items-center bg-space-bg/40">
                  <input
                    type="text"
                    required
                    value={inputMessage}
                    disabled={chatLoading}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Enter your doubt (e.g. explain key concepts of chapter 3...)"
                    className="glass-input flex-1 rounded-xl px-4 py-2.5 text-sm placeholder-space-muted"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading}
                    className="h-10 w-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary hover:opacity-90 shadow-neon-cyan text-white transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>
              </Card>
            </div>
            
          </div>
        )}

        {/* Tab 2: Courses Catalog Grid */}
        {activeTab === "courses" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-space-border pb-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">Study Courses Vault</h3>
                <p className="text-xs sm:text-sm text-space-muted">Structured, interactive courses built by premium administrators.</p>
              </div>
            </div>

            {coursesLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <LoadingSkeleton className="h-48 w-full rounded-2xl" />
                <LoadingSkeleton className="h-48 w-full rounded-2xl" />
              </div>
            ) : courses.length === 0 ? (
              <Card className="text-center p-12">
                <Compass className="h-12 w-12 text-space-muted mx-auto mb-4 animate-spin" />
                <h4 className="font-display text-lg font-semibold text-white mb-2 font-bold">No Courses Published Yet</h4>
                <p className="text-sm text-space-muted max-w-sm mx-auto">Admins are currently designing course syllabi. Check back soon!</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {courses.map((course) => {
                  const hasAccess = !course.isPremium || user?.subscriptionStatus === "premium";
                  console.log(courses)
                  
                  return (
                  <Link
                    key={course._id}
                    href={`/dashboard/courses/${course.slug}`}
                    className={`${!hasAccess ? "pointer-events-none opacity-70" : ""}`}
                  >
                    <Card className="border-white/5 overflow-hidden flex flex-col justify-between group hover:border-primary/30 transition-all duration-300 cursor-pointer h-full">
                      <div>
                        <div className="relative h-40 w-full rounded-xl overflow-hidden mb-4 border border-white/10">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={course.thumbnailUrl} 
                            alt={course.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-all duration-300"
                          />
                          {course.isPremium && (
                            <div className="absolute top-2 right-2 bg-gradient-to-r from-primary to-secondary text-[8px] font-bold uppercase tracking-widest text-white px-2 py-1 rounded">
                              Premium
                            </div>
                          )}
                        </div>
                        <h4 className="font-display text-lg font-bold text-white group-hover:text-primary transition-colors">{course.title}</h4>
                        <p className="mt-2 text-xs text-space-muted line-clamp-2">{course.description}</p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded font-semibold text-space-muted uppercase tracking-widest">
                          {course.difficulty}
                        </span>
                        
                        {hasAccess ? (
                          <div className="text-xs text-primary font-semibold flex items-center gap-1">
                            Unlocked &bull; {course.lessons.length} Lectures
                          </div>
                        ) : (
                          <div className="text-xs text-accent font-semibold flex items-center gap-1">
                            <Lock className="h-3 w-3" /> Premium Lock
                          </div>
                        )}
                      </div>
                    </Card>
                  </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Billing, Payments & Upgrades */}
        {activeTab === "account" && (
          <div className="space-y-8">
            <div>
              <h3 className="font-display text-2xl font-bold text-white border-b border-space-border pb-4">Billing & Membership</h3>
            </div>

            {/* Current details box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-white/5 bg-space-dark/50 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-space-muted">Membership Level</span>
                  <div className="mt-4 flex items-center gap-2">
                    <h4 className={`font-display text-3xl font-extrabold capitalize ${
                      user?.subscriptionStatus === "premium" ? "text-neon-purple" : "text-white"
                    }`}>
                      {user?.subscriptionStatus} Tier
                    </h4>
                    {user?.subscriptionStatus === "premium" && (
                      <Award className="h-8 w-8 text-secondary animate-bounce" />
                    )}
                  </div>
                  <p className="mt-4 text-xs sm:text-sm text-space-muted leading-relaxed">
                    {user?.subscriptionStatus === "premium"
                      ? "You have unlocked complete, unrestricted access to the doubt-clearing chatbot and premium lessons."
                      : "Upgrade to premium to clear unlimited doubts, see textbook source citations, and unlock premium syllabus courses."}
                  </p>
                </div>

                {user?.subscriptionStatus !== "premium" && (
                  <button
                    onClick={upgradeToPremium}
                    disabled={paymentLoading}
                    className="mt-8 w-full flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-secondary text-sm font-semibold text-white hover:opacity-90 shadow-neon-cyan transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {paymentLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "Upgrade to Premium - ₹499"
                    )}
                  </button>
                )}
              </Card>

              {/* Security info / simulator help */}
              <Card className="border-white/5 bg-space-dark/50 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-space-muted">Billing Sandbox Simulator</span>
                  <div className="mt-4 flex items-center gap-1.5 text-primary">
                    <Sparkles className="h-6 w-6 animate-pulse" />
                    <h4 className="font-display text-lg font-bold text-white">Full Razorpay In-Built Test Mode</h4>
                  </div>
                  <p className="mt-4 text-xs sm:text-sm text-space-muted leading-relaxed">
                    If Razorpay credentials are not defined in the environment, the platform automatically enters payment simulation mode. 
                  </p>
                  <p className="mt-2 text-xs text-space-muted italic">
                    Pressing Upgrade will launch checkout. On completion, the verified client signature returns seamlessly, instantly upgrading your account! No real credit cards needed.
                  </p>
                </div>

                <div className="mt-8 flex items-center gap-2 text-xs text-primary font-bold">
                  <CheckCircle className="h-4 w-4" /> Ready to test inside sandbox
                </div>
              </Card>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
