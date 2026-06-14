"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft, UserCircle2, Settings, ShieldCheck, LogOut } from "lucide-react";
import SchemesList from "@/components/SchemesList";
import ApplicationsTracker from "@/components/ApplicationsTracker";
import ChatPanel from "@/components/ChatPanel";

export default function DashboardPage() {
  const router = useRouter();
  const { profile, activeTab, setActiveTab } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return null;

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="text-center space-y-4 max-w-sm bento-card p-8">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-500 mb-2">
            <UserCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Session Expired</h2>
          <p className="text-slate-500 text-sm">Please establish a new session to continue.</p>
          <Button onClick={() => router.push("/onboarding")} className="w-full bg-slate-900 hover:bg-slate-800 mt-4 h-12 rounded-full">
            <ArrowLeft className="mr-2 h-4 w-4" /> Return to Portal
          </Button>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    useAppStore.getState().reset();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-nav border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center text-white font-bold shadow-sm">
              स
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg leading-none tracking-tight text-slate-900">SAHAYAK <span className="text-slate-500 font-medium text-sm">SWARM</span></span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-green-500" /> Secure Session
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 bg-slate-100 rounded-full border border-slate-200">
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-700">
                <UserCircle2 className="h-4 w-4" />
              </div>
              <div className="flex flex-col pr-2">
                <span className="text-xs font-bold text-slate-700 leading-none">{profile.name}</span>
                <span className="text-[10px] text-slate-500 mt-0.5">{profile.state}</span>
              </div>
            </div>
            
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 hidden sm:flex">
              <Settings className="h-5 w-5" />
            </Button>
            
            <Button variant="outline" size="sm" onClick={handleLogout} className="border-slate-300 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200">
              <LogOut className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">End Session</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Citizen Dashboard</h1>
              <p className="text-slate-500 mt-1">Manage your official entitlements and applications.</p>
            </div>
            
            <TabsList className="bg-slate-200/50 p-1 rounded-xl h-auto">
              <TabsTrigger value="schemes" className="rounded-lg px-4 py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm data-[state=active]:font-semibold transition-all">
                🔍 Eligible Schemes
              </TabsTrigger>
              <TabsTrigger value="applications" className="rounded-lg px-4 py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm data-[state=active]:font-semibold transition-all">
                📋 Active Applications
              </TabsTrigger>
              <TabsTrigger value="chat" className="rounded-lg px-4 py-2.5 text-sm data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm data-[state=active]:font-semibold transition-all">
                💬 SAHAYAK Chat
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="mt-6">
            <TabsContent value="schemes" className="m-0 focus-visible:ring-0 focus-visible:outline-none animate-fade-in"><SchemesList /></TabsContent>
            <TabsContent value="applications" className="m-0 focus-visible:ring-0 focus-visible:outline-none animate-fade-in"><ApplicationsTracker /></TabsContent>
            <TabsContent value="chat" className="m-0 focus-visible:ring-0 focus-visible:outline-none animate-fade-in"><ChatPanel /></TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
