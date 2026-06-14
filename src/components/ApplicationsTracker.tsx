"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, AlertTriangle, Download, Plus, Minus, Loader2, CheckCircle2, XCircle, Timer } from "lucide-react";
import { toast } from "sonner";
import { generatePDF } from "@/lib/pdf";

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  submitted: { label: "Submitted", color: "text-blue-700", bg: "bg-blue-100 border-blue-200" },
  under_review: { label: "Under Review", color: "text-amber-700", bg: "bg-amber-100 border-amber-200" },
  approved: { label: "Approved", color: "text-green-700", bg: "bg-green-100 border-green-200" },
  rejected: { label: "Rejected", color: "text-red-700", bg: "bg-red-100 border-red-200" },
  escalated: { label: "⚠️ Escalated", color: "text-red-800", bg: "bg-red-200 border-red-300 animate-status-pulse" },
};

export default function ApplicationsTracker() {
  const { profile, trackedApplications, updateTrackedApplication } = useAppStore();
  const [loadingEsc, setLoadingEsc] = useState<string | null>(null);

  if (!trackedApplications.length) {
    return (
      <Card className="border border-slate-200 shadow-sm bg-white bento-card">
        <CardContent className="py-16 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
            <Clock className="h-8 w-8" />
          </div>
          <p className="text-slate-900 font-semibold text-lg">No active applications.</p>
          <p className="text-sm text-slate-500 mt-2">Submit an official application via the Discovered Entitlements tab to begin tracking.</p>
        </CardContent>
      </Card>
    );
  }

  const simulateTime = async (appId: string, days: number) => {
    const app = trackedApplications.find((a) => a.id === appId);
    if (!app) return;

    const newElapsed = Math.max(0, app.elapsedDays + days);
    let newStatus = app.status;

    // Simulate status progression
    if (newElapsed >= 3 && newStatus === "submitted") newStatus = "under_review";

    updateTrackedApplication(appId, {
      elapsedDays: newElapsed,
      status: newStatus,
      lastUpdated: new Date().toISOString(),
    });

    // Check if SLA exceeded
    if (newElapsed > app.slaDays && !app.escalationGenerated && newStatus !== "escalated") {
      toast.warning(`⚠️ SLA exceeded for ${app.schemeName}! Generating escalation...`, { duration: 3000 });
      setLoadingEsc(appId);

      try {
        const res = await fetch("/api/escalation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile, application: { ...app, elapsedDays: newElapsed, status: newStatus } }),
        });
        const result = await res.json();
        if (result.success) {
          updateTrackedApplication(appId, {
            status: "escalated",
            escalationGenerated: true,
            escalationContent: result.data.escalationContent,
            elapsedDays: newElapsed,
          });
          toast.error("🚨 Follow-Up Agent auto-generated an escalation letter!", { duration: 5000 });
        }
      } catch {
        toast.error("Escalation failed. Try again.");
      }
      setLoadingEsc(null);
    } else {
      toast.info(`⏱️ ${days > 0 ? "+" : ""}${days} days simulated. Elapsed: ${newElapsed} days`);
    }
  };

  const downloadEscalation = (app: typeof trackedApplications[0]) => {
    if (app.escalationContent) {
      generatePDF(app.escalationContent, `Escalation Letter — ${app.schemeName}`, `${app.schemeId}-escalation.pdf`);
      toast.success("Escalation letter PDF downloaded!");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Active Applications ({trackedApplications.length})</h2>
        <Badge className="agent-badge agent-badge-escalation shadow-sm">⚠️ Follow-Up Agent</Badge>
      </div>

      {/* Time Simulation Controls */}
      <Card className="border border-indigo-200 bg-indigo-50/50 shadow-inner rounded-2xl overflow-hidden mb-6">
        <div className="bg-indigo-600 px-4 py-2 flex items-center gap-2">
          <Timer className="h-4 w-4 text-indigo-100" />
          <h3 className="font-semibold text-sm text-white uppercase tracking-wider">System Clock Simulation</h3>
        </div>
        <CardContent className="py-5 px-5">
          <p className="text-sm text-indigo-800/80 mb-4">Simulate chronological advancement to test automated SLA escalations. Official grievance generation triggers automatically upon SLA violation.</p>
          <div className="flex flex-wrap gap-3">
            {trackedApplications.map((app) => (
              <div key={app.id} className="flex items-center gap-1.5 bg-white rounded-xl px-3 py-2 border border-indigo-100 shadow-sm">
                <span className="text-xs font-bold text-slate-700 mr-2 max-w-[120px] truncate">{app.schemeName.split(" ").slice(0, 3).join(" ")}</span>
                <Button size="icon" variant="outline" className="h-7 w-7 rounded-full border-slate-200 text-slate-600 hover:bg-slate-100" onClick={() => simulateTime(app.id, -1)}><Minus className="h-3 w-3" /></Button>
                <span className="text-sm font-mono w-[72px] text-center font-semibold text-indigo-700 bg-indigo-50 py-1 rounded">{app.elapsedDays}d / {app.slaDays}d</span>
                <Button size="icon" variant="outline" className="h-7 w-7 rounded-full border-slate-200 text-slate-600 hover:bg-slate-100" onClick={() => simulateTime(app.id, 1)}><Plus className="h-3 w-3" /></Button>
                <div className="w-px h-4 bg-slate-200 mx-1"></div>
                <Button size="sm" variant="outline" className="h-7 text-xs font-medium rounded-full border-indigo-200 hover:bg-indigo-100 text-indigo-700" onClick={() => simulateTime(app.id, 5)}>+5d</Button>
                <Button size="sm" variant="outline" className="h-7 text-xs font-medium rounded-full border-indigo-200 hover:bg-indigo-100 text-indigo-700" onClick={() => simulateTime(app.id, 10)}>+10d</Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Application Cards */}
      {trackedApplications.map((app) => {
        const sc = statusConfig[app.status] || statusConfig.submitted;
        const progress = Math.min(100, (app.elapsedDays / app.slaDays) * 100);
        const isOverdue = app.elapsedDays > app.slaDays;

        return (
          <Card key={app.id} className={`bento-card border transition-all overflow-hidden ${app.status === "escalated" ? "border-red-300 shadow-[0_0_15px_rgba(220,38,38,0.15)] ring-1 ring-red-400" : "border-slate-200"}`}>
            <CardHeader className={`pb-4 border-b ${app.status === "escalated" ? "bg-red-50/30 border-red-100" : "bg-slate-50/50 border-slate-100"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-lg text-slate-900 leading-tight mb-1.5">{app.schemeName}</CardTitle>
                  <p className="text-xs text-slate-500 font-medium">Tracking Ref: <code className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-700 ml-1">{app.referenceNumber}</code></p>
                </div>
                <Badge className={`${sc.bg} ${sc.color} border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm`}>{sc.label}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-5">
              {/* Progress Bar */}
              <div>
                <div className="flex justify-between text-xs mb-2 font-medium">
                  <span className="text-slate-700">{app.elapsedDays} Days Elapsed</span>
                  <span className={isOverdue ? "text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded border border-red-100" : "text-slate-500"}>SLA Limit: {app.slaDays} Days</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${isOverdue ? "bg-red-500" : progress > 70 ? "bg-[#f97316]" : "bg-blue-600"}`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                {isOverdue && (
                  <p className="text-xs text-red-600 font-bold mt-2 flex items-center gap-1.5 bg-red-50 inline-flex px-2 py-1 rounded">
                    <AlertTriangle className="h-3.5 w-3.5" /> SLA VIOLATION: Exceeded by {app.elapsedDays - app.slaDays} days
                  </p>
                )}
              </div>

              {/* Status Timeline */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                <div className="flex items-center gap-3 text-xs font-medium">
                  <div className="flex flex-col items-center gap-1.5 w-1/3">
                    <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center border border-green-200 shadow-sm"><CheckCircle2 className="h-3.5 w-3.5" /></div>
                    <span className="text-slate-700 text-center">Submitted</span>
                  </div>
                  <div className={`h-0.5 flex-1 ${app.elapsedDays >= 3 ? "bg-green-500" : "bg-slate-200"}`} />
                  <div className="flex flex-col items-center gap-1.5 w-1/3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm border ${app.elapsedDays >= 3 ? "bg-green-100 text-green-600 border-green-200" : "bg-white text-slate-300 border-slate-200"}`}>
                      {app.elapsedDays >= 3 ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                    </div>
                    <span className={`text-center ${app.elapsedDays >= 3 ? "text-slate-700" : "text-slate-400"}`}>Processing</span>
                  </div>
                  <div className={`h-0.5 flex-1 ${app.status === "escalated" ? "bg-red-500" : "bg-slate-200"}`} />
                  <div className="flex flex-col items-center gap-1.5 w-1/3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shadow-sm border ${app.status === "escalated" ? "bg-red-100 text-red-600 border-red-200 animate-pulse" : "bg-white text-slate-300 border-slate-200"}`}>
                      {app.status === "escalated" ? <AlertTriangle className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                    </div>
                    <span className={`text-center ${app.status === "escalated" ? "text-red-700 font-bold" : "text-slate-400"}`}>
                      {app.status === "escalated" ? "Escalated" : "Resolved"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Escalation Notice */}
              {app.escalationGenerated && app.escalationContent && (
                <div className="border border-red-200 rounded-xl bg-white shadow-sm overflow-hidden animate-slide-up mt-4">
                  <div className="bg-red-50 px-4 py-3 border-b border-red-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge className="agent-badge agent-badge-escalation shadow-sm">⚠️ Follow-Up Agent</Badge>
                      <span className="text-sm font-bold text-red-900">Official Grievance Registered</span>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="relative">
                      <pre className="text-xs whitespace-pre-wrap font-mono text-slate-800 max-h-48 overflow-y-auto bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4 leading-relaxed">{app.escalationContent}</pre>
                    </div>
                    <Button className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white shadow-md rounded-full px-6 transition-all" onClick={() => downloadEscalation(app)}>
                      <Download className="h-4 w-4 mr-2" /> Download Escalation Notice (PDF)
                    </Button>
                  </div>
                </div>
              )}

              {loadingEsc === app.id && (
                <div className="flex items-center justify-center gap-2 text-red-700 bg-red-50 p-4 rounded-xl border border-red-100 mt-4 font-medium text-sm">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Follow-Up Agent compiling legal escalation notice...
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
