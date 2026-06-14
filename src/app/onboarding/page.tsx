"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  User,
  FileCheck,
  Sparkles,
  Loader2,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppStore } from "@/lib/store";
import { DEMO_PROFILE } from "@/lib/fallback";
import { toast } from "sonner";

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim",
  "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal", "Delhi", "Jammu & Kashmir", "Ladakh",
];

const OCCUPATIONS = [
  { value: "farmer", label: "Farmer" },
  { value: "daily_wage", label: "Daily Wage Laborer" },
  { value: "student", label: "Student" },
  { value: "senior_citizen", label: "Senior Citizen" },
  { value: "self_employed", label: "Self Employed" },
  { value: "unemployed", label: "Unemployed" },
];

const DOCUMENTS = [
  "Aadhaar",
  "PAN",
  "Bank account linked to Aadhaar",
  "Income certificate",
  "Caste certificate",
  "Ration card",
  "BPL card",
  "Disability certificate",
  "Land records",
  "Driving license",
];

export default function OnboardingPage() {
  const router = useRouter();
  const { setProfile, setLoading: setStoreLoading } = useAppStore();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "male" as "male" | "female" | "other",
    state: "",
    district: "",
    occupation: "",
    annualIncome: "",
    familySize: "",
    category: "General" as "General" | "SC" | "ST" | "OBC",
    landOwnership: false,
    landAcres: "",
    documents: [] as string[],
  });

  const updateForm = (field: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleDocument = (doc: string) => {
    setForm((prev) => ({
      ...prev,
      documents: prev.documents.includes(doc)
        ? prev.documents.filter((d) => d !== doc)
        : [...prev.documents, doc],
    }));
  };

  const loadDemoProfile = () => {
    setForm({
      name: DEMO_PROFILE.name,
      age: String(DEMO_PROFILE.age),
      gender: DEMO_PROFILE.gender as "male" | "female" | "other",
      state: DEMO_PROFILE.state,
      district: DEMO_PROFILE.district,
      occupation: DEMO_PROFILE.occupation,
      annualIncome: String(DEMO_PROFILE.annualIncome),
      familySize: String(DEMO_PROFILE.familySize),
      category: DEMO_PROFILE.category,
      landOwnership: DEMO_PROFILE.landOwnership,
      landAcres: String(DEMO_PROFILE.landAcres),
      documents: [...DEMO_PROFILE.documents],
    });
    toast.success("Demo profile loaded securely.");
  };

  const handleSubmit = async () => {
    if (!form.name || !form.age || !form.state || !form.occupation) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setStoreLoading(true);

    const profile = {
      id: `citizen-${Date.now()}`,
      name: form.name,
      age: parseInt(form.age),
      gender: form.gender,
      state: form.state,
      district: form.district,
      occupation: form.occupation,
      annualIncome: parseInt(form.annualIncome) || 0,
      familySize: parseInt(form.familySize) || 1,
      category: form.category,
      landOwnership: form.landOwnership,
      landAcres: parseFloat(form.landAcres) || 0,
      documents: form.documents,
      createdAt: new Date().toISOString(),
    };

    setProfile(profile);

    // Call Agent 1: Eligibility Discovery
    try {
      const response = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile }),
      });

      const result = await response.json();
      if (result.success) {
        useAppStore.getState().setEligibleSchemes(result.data);
        toast.success(
          `Discovery Agent successfully cross-referenced ${result.data.length} schemes.`
        );
      }
    } catch (error) {
      console.error("Discovery error:", error);
      toast.error("System connection error. Utilizing cached secure results.");
    }

    setStoreLoading(false);
    setIsSubmitting(false);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded bg-slate-900 flex items-center justify-center text-white font-bold shadow-sm">
              स
            </div>
            <span className="text-xl font-bold">SAHAYAK SWARM</span>
          </div>
          <h1 className="text-3xl font-bold mb-3 text-slate-900 tracking-tight">
            Citizen Information Portal
          </h1>
          <p className="text-slate-500 max-w-md mx-auto text-sm">
            Please provide accurate information. Our AI Discovery Agent will securely process this data to identify your eligible government entitlements.
          </p>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center justify-center mb-8 max-w-xs mx-auto">
          <div className="flex flex-col items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step >= 1 ? "bg-blue-700 text-white shadow-md" : "bg-slate-200 text-slate-500"
            }`}>1</div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Identity</span>
          </div>
          <div className={`h-0.5 flex-1 mx-2 -mt-5 ${step >= 2 ? "bg-blue-700" : "bg-slate-200"}`}></div>
          <div className="flex flex-col items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step >= 2 ? "bg-blue-700 text-white shadow-md" : "bg-slate-200 text-slate-500"
            }`}>2</div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Documents</span>
          </div>
        </div>

        {/* Form Container */}
        <div className="relative">
          {/* Demo Profile Injector */}
          <div className="absolute -top-12 right-0">
            <Button
              variant="outline"
              size="sm"
              onClick={loadDemoProfile}
              className="border-slate-300 text-slate-600 hover:bg-slate-100 text-xs h-8"
            >
              <Sparkles className="h-3 w-3 mr-1.5 text-blue-600" />
              Auto-fill Demo Data
            </Button>
          </div>

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <Card className="animate-slide-up shadow-sm border-slate-200 overflow-hidden">
              <div className="h-1 bg-blue-700 w-full"></div>
              <CardHeader className="bg-white pb-4 border-b border-slate-100">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <User className="h-5 w-5 text-blue-700" />
                  Demographic Details
                </CardTitle>
                <CardDescription>
                  This information is required to establish exact scheme eligibility criteria.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6 bg-slate-50/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-slate-700">Full Legal Name <span className="text-red-500">*</span></Label>
                    <Input
                      id="name"
                      placeholder="As per official ID"
                      value={form.name}
                      onChange={(e) => updateForm("name", e.target.value)}
                      className="bg-white border-slate-300 focus-visible:ring-blue-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age" className="text-slate-700">Age <span className="text-red-500">*</span></Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="Years"
                      value={form.age}
                      onChange={(e) => updateForm("age", e.target.value)}
                      className="bg-white border-slate-300 focus-visible:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Gender <span className="text-red-500">*</span></Label>
                    <select
                      value={form.gender}
                      onChange={(e) => updateForm("gender", e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Social Category <span className="text-red-500">*</span></Label>
                    <select
                      value={form.category}
                      onChange={(e) => updateForm("category", e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    >
                      <option value="General">General</option>
                      <option value="SC">Scheduled Caste (SC)</option>
                      <option value="ST">Scheduled Tribe (ST)</option>
                      <option value="OBC">Other Backward Classes (OBC)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label className="text-slate-700">State / UT <span className="text-red-500">*</span></Label>
                    <select
                      value={form.state}
                      onChange={(e) => updateForm("state", e.target.value)}
                      className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    >
                      <option value="">Select Region</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="district" className="text-slate-700">District</Label>
                    <Input
                      id="district"
                      placeholder="District Name"
                      value={form.district}
                      onChange={(e) => updateForm("district", e.target.value)}
                      className="bg-white border-slate-300 focus-visible:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-100 rounded-lg border border-slate-200">
                  <h4 className="text-sm font-semibold text-slate-800 mb-4">Economic Status</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
                    <div className="space-y-2">
                      <Label className="text-slate-700">Primary Occupation <span className="text-red-500">*</span></Label>
                      <select
                        value={form.occupation}
                        onChange={(e) => updateForm("occupation", e.target.value)}
                        className="w-full h-10 px-3 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                      >
                        <option value="">Select Occupation</option>
                        {OCCUPATIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="income" className="text-slate-700">Annual Household Income (₹)</Label>
                      <Input
                        id="income"
                        type="number"
                        placeholder="e.g., 120000"
                        value={form.annualIncome}
                        onChange={(e) => updateForm("annualIncome", e.target.value)}
                        className="bg-white border-slate-300 focus-visible:ring-blue-600"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="family" className="text-slate-700">Family Size</Label>
                      <Input
                        id="family"
                        type="number"
                        placeholder="Members"
                        value={form.familySize}
                        onChange={(e) => updateForm("familySize", e.target.value)}
                        className="bg-white border-slate-300 focus-visible:ring-blue-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-700">Land Owner?</Label>
                      <div className="flex items-center gap-4 h-10 bg-white border border-slate-300 rounded-md px-3">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={form.landOwnership}
                            onChange={() => updateForm("landOwnership", true)}
                            className="accent-blue-700 w-4 h-4"
                          />
                          <span className="text-sm">Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={!form.landOwnership}
                            onChange={() => updateForm("landOwnership", false)}
                            className="accent-blue-700 w-4 h-4"
                          />
                          <span className="text-sm">No</span>
                        </label>
                      </div>
                    </div>
                    {form.landOwnership && (
                      <div className="space-y-2 animate-fade-in">
                        <Label htmlFor="acres" className="text-slate-700">Land (Acres)</Label>
                        <Input
                          id="acres"
                          type="number"
                          step="0.5"
                          placeholder="e.g., 2.5"
                          value={form.landAcres}
                          onChange={(e) => updateForm("landAcres", e.target.value)}
                          className="bg-white border-slate-300 focus-visible:ring-blue-600"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    onClick={() => setStep(2)}
                    className="bg-slate-900 hover:bg-slate-800 text-white rounded-full px-8 h-12"
                  >
                    Proceed to Documents
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Documents */}
          {step === 2 && (
            <Card className="animate-slide-up shadow-sm border-slate-200 overflow-hidden">
              <div className="h-1 bg-cyan-600 w-full"></div>
              <CardHeader className="bg-white pb-4 border-b border-slate-100">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileCheck className="h-5 w-5 text-cyan-600" />
                  Documentation Audit
                </CardTitle>
                <CardDescription>
                  Select the official documents you currently possess. The Document Agent will analyze gaps later.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 bg-slate-50/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                  {DOCUMENTS.map((doc) => {
                    const isChecked = form.documents.includes(doc);
                    return (
                      <label
                        key={doc}
                        className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          isChecked
                            ? "border-cyan-600 bg-cyan-50/50 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="mt-0.5">
                          <Checkbox
                            checked={isChecked}
                            onCheckedChange={() => toggleDocument(doc)}
                            className="data-[state=checked]:bg-cyan-600 data-[state=checked]:border-cyan-600 border-slate-300 h-5 w-5 rounded"
                          />
                        </div>
                        <span className={`text-sm font-medium ${isChecked ? "text-cyan-900" : "text-slate-700"}`}>
                          {doc}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-800 leading-relaxed">
                    By submitting, you authorize the SAHAYAK SWARM AI system to analyze your data strictly for government scheme discovery. All processing happens securely and is not permanently stored without consent.
                  </p>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <Button
                    variant="ghost"
                    onClick={() => setStep(1)}
                    className="text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="bg-blue-700 hover:bg-blue-800 text-white rounded-full px-8 h-12 shadow-md transition-all min-w-[200px]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Initializing Agents...
                      </>
                    ) : (
                      <>
                        <Search className="mr-2 h-5 w-5" />
                        Run Eligibility Analysis
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
