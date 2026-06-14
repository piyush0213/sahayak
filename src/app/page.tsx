"use client";

import Link from "next/link";
import {
  Search,
  FileText,
  ClipboardCheck,
  AlertTriangle,
  MessageCircle,
  ArrowRight,
  Shield,
  Users,
  Zap,
  Building,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              स
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              SAHAYAK <span className="text-slate-500 font-medium">SWARM</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 mr-4">
              <a href="#how-it-works" className="hover:text-slate-900 transition-colors">How it Works</a>
              <a href="#agents" className="hover:text-slate-900 transition-colors">Our AI Agents</a>
            </div>
            <Link href="/onboarding">
              <Button
                className="bg-blue-700 hover:bg-blue-800 text-white shadow-sm transition-all rounded-full px-6"
              >
                Access Portal
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-400 via-transparent to-green-500 blur-3xl rounded-full opacity-20 transform -translate-y-1/2"></div>
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-8">
            <Shield className="h-3.5 w-3.5" />
            Empowering Citizens with AI
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 text-balance leading-[1.1] text-slate-900">
            Intelligent Discovery of{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-indigo-700">
              Government Entitlements
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            SAHAYAK SWARM utilizes a secure, multi-agent AI architecture to seamlessly discover your eligible welfare schemes, audit documentation, and automate official applications.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/onboarding">
              <Button
                size="lg"
                className="bg-slate-900 hover:bg-slate-800 text-white text-base px-8 h-14 rounded-full shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
              >
                Start Eligibility Check
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto border-t border-slate-200 pt-8">
            {[
              { label: "Central & State Schemes", value: "18+", icon: Building },
              { label: "Coordinated AI Agents", value: "5", icon: Users },
              { label: "Automated Applications", value: "100%", icon: Zap },
              { label: "Secure Processing", value: "End-to-End", icon: Shield },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-slate-400" />
                <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                <div className="text-xs text-slate-500 font-medium uppercase tracking-wide mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bento Grid — How It Works */}
      <section id="how-it-works" className="py-24 px-4 bg-white relative">
        <div className="max-w-6xl mx-auto">
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">A Streamlined Civic Experience</h2>
            <p className="text-slate-600 text-lg max-w-2xl">
              Our autonomous system handles the bureaucratic complexity behind the scenes, providing you with a single, clear path to your entitlements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bento Item 1 - Large */}
            <div className="md:col-span-2 bento-card p-8 bg-gradient-to-br from-slate-50 to-slate-100">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 mb-6">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-slate-900">1. Precision Discovery</h3>
              <p className="text-slate-600 mb-6 max-w-md">
                Provide basic demographic and economic information. Our Eligibility Agent instantly cross-references your profile against complex government criteria to find exactly what you qualify for.
              </p>
              <div className="flex gap-2 flex-wrap">
                <span className="px-3 py-1 bg-white border rounded-full text-xs font-medium text-slate-700 shadow-sm flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-green-500"/> PM-Kisan</span>
                <span className="px-3 py-1 bg-white border rounded-full text-xs font-medium text-slate-700 shadow-sm flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-green-500"/> Ayushman Bharat</span>
                <span className="px-3 py-1 bg-white border rounded-full text-xs font-medium text-slate-700 shadow-sm flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-green-500"/> PM Awas Yojana</span>
              </div>
            </div>

            {/* Bento Item 2 */}
            <div className="bento-card p-8 bg-slate-900 text-white">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white mb-6 border border-slate-700">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-bold mb-3">2. Document Audit</h3>
              <p className="text-slate-400">
                The Document Agent analyzes your existing paperwork, identifies precise gaps, and provides step-by-step instructions on acquiring missing certificates.
              </p>
            </div>

            {/* Bento Item 3 */}
            <div className="bento-card p-8 border-l-4 border-l-blue-600">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-700 mb-6">
                <ClipboardCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">3. Auto-Drafting</h3>
              <p className="text-slate-600 text-sm">
                Applications are automatically generated and formatted perfectly into official PDFs, ready for immediate submission to the respective authorities.
              </p>
            </div>

            {/* Bento Item 4 */}
            <div className="md:col-span-2 bento-card p-8 bg-red-50/50 border-red-100">
              <div className="flex items-start justify-between flex-col sm:flex-row gap-6">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-700 mb-6">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-slate-900">4. SLA Tracking & Escalation</h3>
                  <p className="text-slate-600 text-sm max-w-sm">
                    We track your application timelines against official Service Level Agreements. If authorities delay, we automatically draft legal grievance letters for escalation.
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border shadow-sm w-full sm:w-auto shrink-0">
                  <div className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">System Alert</div>
                  <div className="font-mono text-sm text-slate-900 mb-1">SLA_EXCEEDED: 12 DAYS</div>
                  <div className="text-xs text-slate-500 mb-3">Generating formal grievance...</div>
                  <div className="h-2 bg-red-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 w-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Agents Architecture Section */}
      <section id="agents" className="py-24 px-4 bg-slate-50 border-t">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Powered by Specialized AI</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Behind the conversational interface lies a swarm of specialized agents, each trained on specific bureaucratic domains to ensure flawless execution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { icon: MessageCircle, name: "Orchestrator", role: "Interface", desc: "Routes queries and manages flow", color: "text-slate-700", bg: "bg-slate-100" },
              { icon: Search, name: "Discovery", role: "Analysis", desc: "Cross-references 100+ criteria", color: "text-indigo-700", bg: "bg-indigo-50" },
              { icon: FileText, name: "Document", role: "Compliance", desc: "Audits paperwork gaps", color: "text-cyan-700", bg: "bg-cyan-50" },
              { icon: ClipboardCheck, name: "Application", role: "Drafting", desc: "Formats official paperwork", color: "text-emerald-700", bg: "bg-emerald-50" },
              { icon: AlertTriangle, name: "Follow-Up", role: "Escalation", desc: "Monitors SLA deadlines", color: "text-rose-700", bg: "bg-rose-50" },
            ].map((agent, i) => (
              <div key={i} className="bento-card p-5 hover:-translate-y-1 transition-transform">
                <div className={`w-10 h-10 rounded-lg ${agent.bg} ${agent.color} flex items-center justify-center mb-4`}>
                  <agent.icon className="h-5 w-5" />
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">{agent.role} Agent</div>
                <h3 className="font-semibold text-slate-900 mb-2">{agent.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{agent.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-slate-900 py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Claim What Is Rightfully Yours
          </h2>
          <p className="text-slate-400 mb-10 text-lg">
            A secure, automated pathway to government entitlements.
          </p>
          <Link href="/onboarding">
            <Button
              size="lg"
              className="bg-white hover:bg-slate-100 text-slate-900 text-base px-10 h-14 rounded-full"
            >
              Access Portal
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="bg-slate-950 py-8 px-4 border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center text-white font-bold text-xs">
              स
            </div>
            <span className="text-sm text-slate-500 font-medium">
              SAHAYAK SWARM 
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Secure Government AI Assistant Interface
          </p>
        </div>
      </footer>
    </div>
  );
}
