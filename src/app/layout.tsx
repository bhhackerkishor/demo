import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/providers/AuthProvider";
import { ToastProvider } from "@/providers/ToastProvider";
import Navbar from "@/components/Navbar";
import ErrorBoundary from "@/components/ErrorBoundary";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DemoAI - Premium Full-Stack Educational Platform",
  description: "AI-powered doubt clearing doubt system and premium educational courses.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-space-bg text-space-text selection:bg-primary/30 selection:text-white">
        <AuthProvider>
          <ToastProvider>
            
            {/* Futuristic Cyber Space Background Overlays */}
            <div className="fixed inset-0 z-[-2] bg-space-bg" />
            <div className="fixed inset-0 z-[-1] cyber-grid opacity-70" />
            <div className="fixed inset-0 z-[-1] cyber-radial-glow opacity-60" />
            
            <Navbar />
            
            <ErrorBoundary>
              <main className="flex-1 flex flex-col">{children}</main>
            </ErrorBoundary>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
