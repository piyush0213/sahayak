"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, XCircle, ChevronDown, ChevronUp, FileText, Download, Star, Search, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { generatePDF } from "@/lib/pdf";
import type { DocumentGap, EligibleScheme } from "@/lib/types";

export default function SchemesList() {
  const { profile, eligibleSchemes, documentGaps, addDocumentGap, addDraftedApplication, draftedApplications, addTrackedApplication, setActiveTab } = useAppStore();
  const [expandedScheme, setExpandedScheme] = useState<string | null>(null);
  const [loadingDoc, setLoadingDoc] = useState<string | null>(null);
  const [loadingDraft, setLoadingDraft] = useState<string | null>(null);

  if (!eligibleSchemes.length) {
    return (
      <Card className="border-0 shadow-sm bg-white bento-card">
        <CardContent className="py-16 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
            <Search className="h-8 w-8" />
          </div>
          <p className="text-slate-900 font-semibold text-lg">No eligible schemes found yet.</p>
          <p className="text-sm text-slate-500 mt-2">Complete the demographic profile to discover entitlements.</p>
        </CardContent>
      </Card>
    );
  }

  const checkDocuments = async (scheme: EligibleScheme) => {
    setLoadingDoc(scheme.scheme.id);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, schemeId: scheme.scheme.id }),
      });
      const result = await res.json();
      if (result.success) {
        addDocumentGap(result.data);
        toast.success("📋 Document Agent checked your documents!");
      }
    } catch {
      toast.error("Could not check documents. Try again.");
    }
    setLoadingDoc(null);
  };

  const draftApplication = async (scheme: EligibleScheme) => {
    setLoadingDraft(scheme.scheme.id);
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, schemeId: scheme.scheme.id }),
      });
      const result = await res.json();
      if (result.success) {
        addDraftedApplication(result.data);
        toast.success("✍️ Application Agent drafted your application!");
      }
    } catch {
      toast.error("Could not draft application. Try again.");
    }
    setLoadingDraft(null);
  };

  const downloadPDF = (schemeId: string) => {
    const draft = draftedApplications.find((d) => d.schemeId === schemeId);
    if (draft) {
      generatePDF(draft.applicationContent, `Application — ${draft.schemeName}`, `${schemeId}-application.pdf`);
      toast.success("PDF downloaded!");
    }
  };

  const markSubmitted = (scheme: EligibleScheme) => {
    const refNum = `SAH-${Date.now().toString(36).toUpperCase()}-${scheme.scheme.id.toUpperCase().slice(0, 6)}`;
    addTrackedApplication({
      id: `app-${Date.now()}`,
      schemeId: scheme.scheme.id,
      schemeName: scheme.scheme.name,
      referenceNumber: refNum,
      status: "submitted",
      submittedAt: new Date().toISOString(),
      elapsedDays: 0,
      slaDays: scheme.scheme.sla_days,
      escalationGenerated: false,
      lastUpdated: new Date().toISOString(),
    });
    toast.success(`Application submitted! Reference: ${refNum}`);
    setActiveTab("applications");
  };

  const getGap = (schemeId: string): DocumentGap | undefined => documentGaps.find((g) => g.schemeId === schemeId);
  const getDraft = (schemeId: string) => draftedApplications.find((d) => d.schemeId === schemeId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Discovered Entitlements ({eligibleSchemes.length})</h2>
        <Badge className="agent-badge agent-badge-discovery shadow-sm">🔍 Discovery Agent</Badge>
      </div>
      {eligibleSchemes.map((es, i) => {
        const gap = getGap(es.scheme.id);
        const draft = getDraft(es.scheme.id);
        const isExpanded = expandedScheme === es.scheme.id;

        return (
          <Card key={es.scheme.id} className="card-enter border border-slate-200 shadow-sm hover:shadow-md transition-all bento-card" style={{ opacity: 0, animationDelay: `${i * 80}ms` }}>
            <CardHeader className="pb-4 cursor-pointer hover:bg-slate-50/50 transition-colors" onClick={() => setExpandedScheme(isExpanded ? null : es.scheme.id)}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Badge variant={es.scheme.level === "central" ? "default" : "secondary"} className={`text-[10px] font-semibold uppercase tracking-wider ${es.scheme.level === "central" ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-700"}`}>
                      {es.scheme.level === "central" ? "🇮🇳 Central" : "🏛️ State"}
                    </Badge>
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 border-slate-200">{es.scheme.category}</Badge>
                  </div>
                  <CardTitle className="text-lg sm:text-xl leading-tight text-slate-900">{es.scheme.name}</CardTitle>
                  <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{es.scheme.benefit}</p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div className="flex items-center gap-0.5 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className={`h-3 w-3 ${j < es.urgencyScore ? "text-[#ea580c] fill-[#ea580c]" : "text-slate-200"}`} />
                    ))}
                  </div>
                  {isExpanded ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
                </div>
              </div>
              <div className="mt-4 flex items-start gap-2 bg-blue-50/50 border border-blue-100/50 px-3.5 py-2.5 rounded-lg">
                <span className="text-blue-600 text-lg leading-none mt-0.5">💡</span>
                <p className="text-sm text-blue-900 font-medium">
                  {es.whyEligible}
                </p>
              </div>
            </CardHeader>

            {isExpanded && (
              <CardContent className="pt-0 pb-5 px-6 space-y-5 animate-slide-up border-t border-slate-100 mt-2">
                <div className="pt-4 space-y-3">
                  <div className="text-sm text-slate-600 leading-relaxed">{es.scheme.description}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <div className="text-sm text-slate-700"><strong className="text-slate-900 font-semibold">Application Process:</strong> {es.scheme.application_process}</div>
                    <div className="text-sm text-slate-700"><strong className="text-slate-900 font-semibold">Authority:</strong> {es.scheme.responsible_authority} <br/><strong className="text-slate-900 font-semibold mt-1 inline-block">SLA:</strong> {es.scheme.sla_days} days</div>
                  </div>
                </div>

                {/* Document Gap Section */}
                <div className="border border-slate-200 rounded-xl p-5 bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-sm flex items-center gap-2 text-slate-900">
                      <Badge className="agent-badge agent-badge-document shadow-sm">📋 Document Agent</Badge>
                      Document Verification
                    </h4>
                    {!gap && (
                      <Button size="sm" variant="outline" onClick={() => checkDocuments(es)} disabled={loadingDoc === es.scheme.id} className="border-slate-300 text-slate-700 hover:bg-slate-100 hover:text-slate-900">
                        {loadingDoc === es.scheme.id ? <><Loader2 className="h-3 w-3 animate-spin mr-1.5" /> Analyzing...</> : "Verify Documentation"}
                      </Button>
                    )}
                  </div>
                  {gap && (
                    <div className="space-y-3">
                      {gap.heldDocuments.map((doc) => (
                        <div key={doc} className="flex items-center gap-2.5 text-sm bg-green-50/50 p-2 rounded-md border border-green-100/50">
                          <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                          <span className="text-green-800 font-medium">{doc}</span>
                        </div>
                      ))}
                      {gap.missingDocuments.map((doc) => (
                        <div key={doc.document} className="border border-red-200 rounded-lg p-4 bg-red-50">
                          <div className="flex items-center gap-2 text-sm font-bold text-red-800 mb-2">
                            <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                            Missing: {doc.document}
                          </div>
                          <div className="text-xs text-slate-700 ml-6 space-y-1">
                            <p><strong className="text-slate-900 font-semibold">Authority:</strong> {doc.issuingAuthority}</p>
                            <p><strong className="text-slate-900 font-semibold">Est. Time:</strong> {doc.processingTime}</p>
                            <p className="mt-2 text-red-900 font-medium bg-red-100/50 inline-block px-2 py-1 rounded">Action: {doc.actionableStep}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Application Actions */}
                <div className="flex flex-wrap gap-3 pt-3">
                  {!draft ? (
                    <Button onClick={() => draftApplication(es)} disabled={loadingDraft === es.scheme.id}
                      className="bg-blue-700 text-white hover:bg-blue-800 shadow-md h-11 px-6 rounded-full transition-all">
                      {loadingDraft === es.scheme.id ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Drafting Application...</> : <><FileText className="h-4 w-4 mr-2" /> Draft Application Form</>}
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" onClick={() => downloadPDF(es.scheme.id)} className="h-11 rounded-full border-slate-300 hover:bg-slate-50 text-slate-700">
                        <Download className="h-4 w-4 mr-2 text-slate-500" /> Download Official PDF
                      </Button>
                      <Button onClick={() => markSubmitted(es)} className="bg-slate-900 hover:bg-slate-800 text-white shadow-md h-11 px-6 rounded-full transition-all">
                        Mark as Submitted
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </>
                  )}
                </div>

                {/* Draft Preview */}
                {draft && (
                  <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 mt-4 shadow-inner">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className="agent-badge agent-badge-application shadow-sm">✍️ Application Agent</Badge>
                      <span className="text-sm font-semibold text-slate-900">Application Preview</span>
                    </div>
                    <div className="relative">
                      <pre className="text-xs whitespace-pre-wrap font-mono text-slate-700 max-h-64 overflow-y-auto bg-white p-4 rounded-lg border border-slate-200 shadow-sm leading-relaxed">{draft.applicationContent}</pre>
                    </div>
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}
