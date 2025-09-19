import React, { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { toast } from "sonner";
import {
  LOG_CATEGORIES,
  OUTCOME_TYPES,
  OutcomeMetric,
  OutcomeType,
  LogEntry,
} from "../types/logs";
import { addLog, updateLog } from "../utils/storage";

  export function LogEntryForm({ onBack, initialEntry, onSaved }: { onBack?: () => void; initialEntry?: LogEntry; onSaved?: () => void }) {
   const [formData, setFormData] = useState({
     title: "",
     date: "",
     staffName: "",
     studentsInvolved: "",
     category: "",
     description: "",
     duration: "",
     venue: "",
   });

   // New: category-specific payload state (loosely typed for simplicity in UI layer)
   const [payload, setPayload] = useState<Record<string, any>>({});
   // New: shared outcomes
   const [outcomes, setOutcomes] = useState<OutcomeMetric[]>([]);
   // New: relationships
   const [relationships, setRelationships] = useState({
     facultyRefs: "",
     studentRefs: "",
     organizationRefs: "",
     eventRefs: "",
   });

   // Prefill when editing
   useEffect(() => {
     if (initialEntry) {
       setFormData((prev) => ({
         ...prev,
         title: initialEntry.title || "",
         date: initialEntry.date || "",
         category: initialEntry.category,
       }));
       setPayload((initialEntry as any).payload || {});
       setOutcomes(initialEntry.outcomes || []);
       setRelationships({
         facultyRefs: (initialEntry.relationships?.facultyRefs || []).join(", "),
         studentRefs: (initialEntry.relationships?.studentRefs || []).join(", "),
         organizationRefs: (initialEntry.relationships?.organizationRefs || []).join(", "),
         eventRefs: (initialEntry.relationships?.eventRefs || []).join(", "),
       });
     }
   }, [initialEntry]);

   const handleInputChange = (field: string, value: string) => {
     setFormData((prev) => ({ ...prev, [field]: value }));
   };

   const handlePayloadChange = (field: string, value: any) => {
     setPayload((prev) => ({ ...prev, [field]: value }));
   };

   const addOutcome = () => {
     setOutcomes((prev) => [...prev, { type: "impact" as OutcomeType, value: "", notes: "" }]);
   };

   const updateOutcome = (index: number, field: keyof OutcomeMetric, value: any) => {
     setOutcomes((prev) => prev.map((o, i) => (i === index ? { ...o, [field]: value } : o)));
   };

   const removeOutcome = (index: number) => {
     setOutcomes((prev) => prev.filter((_, i) => i !== index));
   };

  // File upload handling: store data URLs in payload.attachments
  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const current = (payload.attachments || []) as Array<{ name: string; size: number; type: string; dataUrl: string }>;
    const readers = Array.from(files).map((file) => {
      return new Promise<{ name: string; size: number; type: string; dataUrl: string }>((resolve, reject) => {
        const fr = new FileReader();
        fr.onload = () => resolve({ name: file.name, size: file.size, type: file.type, dataUrl: String(fr.result) });
        fr.onerror = reject;
        fr.readAsDataURL(file);
      });
    });
    try {
      const results = await Promise.all(readers);
      handlePayloadChange("attachments", [...current, ...results]);
    } catch (e) {
      toast.error("Failed to read file(s)");
    }
  };

   const handleSubmit = (e: FormEvent) => {
     e.preventDefault();
     if (!formData.category) {
       toast.error("Please select a category");
       return;
     }

     const now = new Date().toISOString();
     const entry: LogEntry = {
       id: initialEntry?.id || String(Date.now()),
       category: formData.category as LogEntry["category"],
       title: formData.title || payload?.title,
       date: formData.date,
       createdAt: now,
       updatedAt: now,
       outcomes: outcomes.length ? outcomes : undefined,
       relationships: {
         facultyRefs: relationships.facultyRefs
           ? relationships.facultyRefs.split(",").map((s) => s.trim()).filter(Boolean)
           : undefined,
         studentRefs: relationships.studentRefs
           ? relationships.studentRefs.split(",").map((s) => s.trim()).filter(Boolean)
           : undefined,
         organizationRefs: relationships.organizationRefs
           ? relationships.organizationRefs.split(",").map((s) => s.trim()).filter(Boolean)
           : undefined,
         eventRefs: relationships.eventRefs
           ? relationships.eventRefs.split(",").map((s) => s.trim()).filter(Boolean)
           : undefined,
       },
       // Store all category-specific fields under payload
       payload: payload as any,
     } as LogEntry;

     if (initialEntry) {
       updateLog(entry);
       toast.success("Log entry updated successfully!");
     } else {
       addLog(entry);
       toast.success("Log entry created successfully!");
     }
     // reset
     setFormData({
       title: "",
       date: "",
       staffName: "",
       studentsInvolved: "",
       category: "",
       description: "",
       duration: "",
       venue: "",
     });
     setPayload({});
     setOutcomes([]);
     setRelationships({ facultyRefs: "", studentRefs: "", organizationRefs: "", eventRefs: "" });
     onSaved?.();
   };

   const handleCancel = () => {
     setFormData({
       title: "",
       date: "",
       staffName: "",
       studentsInvolved: "",
       category: "",
       description: "",
       duration: "",
       venue: "",
     });
     setPayload({});
     setOutcomes([]);
     setRelationships({ facultyRefs: "", studentRefs: "", organizationRefs: "", eventRefs: "" });
     toast.info("Form cleared");
   };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="sm" className="text-gray-600 dark:text-gray-400" onClick={() => onBack?.()}>
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{initialEntry ? "Edit Entry" : "Create Entry"}</h1>
        </div>

        <Card className="border border-gray-200 dark:border-gray-700 shadow-sm">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Log Entry Title */}
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Log Entry Title
                </Label>
                <Input
                  id="title"
                  placeholder="Enter descriptive title for this log entry"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  className="border-gray-300 dark:border-gray-600 focus:border-teal-500 focus:ring-teal-500"
                  required
                />
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  0 / 100 characters
                </p>
              </div>

              {/* Form Grid */
              }
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Category
                  </Label>
                  <Select value={formData.category} onValueChange={(value) => { handleInputChange("category", value); setPayload({}); }}>
                    <SelectTrigger className="border-gray-300 dark:border-gray-600 focus:border-teal-500 focus:ring-teal-500">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {LOG_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="staffName" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Staff Member
                  </Label>
                  <Input
                    id="staffName"
                    placeholder="Type staff name"
                    value={formData.staffName}
                    onChange={(e) => handleInputChange("staffName", e.target.value)}
                    className="border-gray-300 dark:border-gray-600 focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Date
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleInputChange("date", e.target.value)}
                    className="border-gray-300 dark:border-gray-600 focus:border-teal-500 focus:ring-teal-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Duration
                  </Label>
                  <Select value={formData.duration} onValueChange={(value) => handleInputChange("duration", value)}>
                    <SelectTrigger className="border-gray-300 dark:border-gray-600 focus:border-teal-500 focus:ring-teal-500">
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30min">30 minutes</SelectItem>
                      <SelectItem value="1hour">1 hour</SelectItem>
                      <SelectItem value="1.5hours">1.5 hours</SelectItem>
                      <SelectItem value="2hours">2 hours</SelectItem>
                      <SelectItem value="3hours">3 hours</SelectItem>
                      <SelectItem value="full-day">Full day</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Attachments */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Upload Supporting Report(s)</Label>
                <Input type="file" multiple onChange={(e)=> handleFiles(e.target.files)} />
                {(payload.attachments?.length ? payload.attachments : []).length > 0 && (
                  <div className="text-xs text-muted-foreground">
                    Attached: {payload.attachments.length} file(s)
                  </div>
                )}
              </div>

              {/* Dynamic Category-Specific Fields */}
              {formData.category && (
                <div className="space-y-6">
                  <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {formData.category} Details
                    </h2>
                  </div>

                  {/* Switch based render */}
                  {formData.category === "Departmental Activities" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Event Type</Label>
                        <Select value={payload.eventType} onValueChange={(v) => handlePayloadChange("eventType", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600">
                            <SelectValue placeholder="Select event type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Guest Lecture">Guest Lecture</SelectItem>
                            <SelectItem value="Workshop">Workshop</SelectItem>
                            <SelectItem value="Seminar">Seminar</SelectItem>
                            <SelectItem value="Webinar">Webinar</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Sponsor</Label>
                        <Input value={payload.sponsor || ""} onChange={(e) => handlePayloadChange("sponsor", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Dates (From)</Label>
                        <Input type="date" value={payload.dateFrom || ""} onChange={(e) => handlePayloadChange("dateFrom", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Dates (To)</Label>
                        <Input type="date" value={payload.dateTo || ""} onChange={(e) => handlePayloadChange("dateTo", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Duration</Label>
                        <Input value={payload.duration || ""} onChange={(e) => handlePayloadChange("duration", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Resource Person</Label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <Input placeholder="Name" value={payload.resourcePerson?.name || ""} onChange={(e) => handlePayloadChange("resourcePerson", { ...(payload.resourcePerson || {}), name: e.target.value })} />
                          <Input placeholder="Designation" value={payload.resourcePerson?.designation || ""} onChange={(e) => handlePayloadChange("resourcePerson", { ...(payload.resourcePerson || {}), designation: e.target.value })} />
                          <Input placeholder="Company" value={payload.resourcePerson?.company || ""} onChange={(e) => handlePayloadChange("resourcePerson", { ...(payload.resourcePerson || {}), company: e.target.value })} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>No. of Faculty Benefitted</Label>
                        <Input type="number" value={payload.facultyBenefitted || ""} onChange={(e) => handlePayloadChange("facultyBenefitted", Number(e.target.value))} />
                      </div>
                      <div className="space-y-2">
                        <Label>No. of Students Benefitted</Label>
                        <Input type="number" value={payload.studentsBenefitted || ""} onChange={(e) => handlePayloadChange("studentsBenefitted", Number(e.target.value))} />
                      </div>
                      <div className="space-y-2">
                        <Label>Mapped Outcome</Label>
                        <Input value={payload.mappedOutcome || ""} onChange={(e) => handlePayloadChange("mappedOutcome", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Revenue Generated</Label>
                        <Input type="number" value={payload.revenueGenerated || ""} onChange={(e) => handlePayloadChange("revenueGenerated", Number(e.target.value))} />
                      </div>
                      {/* Removed salary/band fields here; they belong to Placement section */}
                    </div>
                  )}

                  {formData.category === "Alumni" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Alumni Name</Label>
                        <Input value={payload.alumniName || ""} onChange={(e) => handlePayloadChange("alumniName", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Batch</Label>
                        <Input value={payload.batch || ""} onChange={(e) => handlePayloadChange("batch", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Current organization & designation</Label>
                        <Input value={payload.currentOrgDesignation || ""} onChange={(e) => handlePayloadChange("currentOrgDesignation", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Talk Title</Label>
                        <Input value={payload.talkTitle || ""} onChange={(e) => handlePayloadChange("talkTitle", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={payload.date || ""} onChange={(e) => handlePayloadChange("date", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Mode</Label>
                        <Select value={payload.mode} onValueChange={(v) => handlePayloadChange("mode", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Online">Online</SelectItem>
                            <SelectItem value="Offline">Offline</SelectItem>
                            <SelectItem value="Hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Target Audience</Label>
                        <Input value={payload.targetAudience || ""} onChange={(e) => handlePayloadChange("targetAudience", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>No. of Participants</Label>
                        <Input type="number" value={payload.participants || ""} onChange={(e) => handlePayloadChange("participants", Number(e.target.value))} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Key Points Shared</Label>
                        <Textarea value={payload.keyPoints || ""} onChange={(e) => handlePayloadChange("keyPoints", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Mapping with PO/PSO</Label>
                        <Input value={payload.mappingPOPSO || ""} onChange={(e) => handlePayloadChange("mappingPOPSO", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Program Type</Label>
                        <Select value={payload.programType} onValueChange={(v)=> handlePayloadChange("programType", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="One Student One Alumni">One Student One Alumni</SelectItem>
                            <SelectItem value="Talk">Talk</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Support Type</Label>
                        <Select value={payload.supportType} onValueChange={(v)=> handlePayloadChange("supportType", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Placement">Placement</SelectItem>
                            <SelectItem value="Internship">Internship</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  {formData.category === "Faculty Centric" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Faculty Name</Label>
                        <Input value={payload.facultyName || ""} onChange={(e) => handlePayloadChange("facultyName", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Designation</Label>
                        <Input value={payload.designation || ""} onChange={(e) => handlePayloadChange("designation", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>FDP/Workshop/Training attended</Label>
                        <Select value={payload.activityType} onValueChange={(v) => handlePayloadChange("activityType", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="FDP">FDP</SelectItem>
                            <SelectItem value="Workshop">Workshop</SelectItem>
                            <SelectItem value="Training">Training</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Organizing Institution</Label>
                        <Input value={payload.organizingInstitution || ""} onChange={(e) => handlePayloadChange("organizingInstitution", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Dates (From)</Label>
                        <Input type="date" value={payload.dateFrom || ""} onChange={(e) => handlePayloadChange("dateFrom", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Dates (To)</Label>
                        <Input type="date" value={payload.dateTo || ""} onChange={(e) => handlePayloadChange("dateTo", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Duration</Label>
                        <Input value={payload.duration || ""} onChange={(e) => handlePayloadChange("duration", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Mode</Label>
                        <Select value={payload.mode} onValueChange={(v) => handlePayloadChange("mode", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Online">Online</SelectItem>
                            <SelectItem value="Offline">Offline</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Financial Support</Label>
                        <Input value={payload.financialSupport || ""} onChange={(e) => handlePayloadChange("financialSupport", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Certification (e.g., NPTEL/Swayam)</Label>
                        <Input value={payload.certification || ""} onChange={(e)=> handlePayloadChange("certification", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Presentation (MOOCs/NPTEL)</Label>
                        <Input value={payload.presentation || ""} onChange={(e)=> handlePayloadChange("presentation", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>E-content Development</Label>
                        <Input value={payload.econtent || ""} onChange={(e)=> handlePayloadChange("econtent", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Membership Type</Label>
                        <Select value={payload.membershipType} onValueChange={(v)=> handlePayloadChange("membershipType", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Institutional">Institutional</SelectItem>
                            <SelectItem value="Domain">Domain</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Resource Person Role</Label>
                        <Select value={payload.resourcePersonRole} onValueChange={(v)=> handlePayloadChange("resourcePersonRole", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="FDP">FDP</SelectItem>
                            <SelectItem value="Industry Training">Industry Training</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Awards/Recognition</Label>
                        <Input value={payload.award || ""} onChange={(e)=> handlePayloadChange("award", e.target.value)} />
                      </div>
                    </div>
                  )}

                  {formData.category === "Placement" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Company Visited</Label>
                        <Input value={payload.companyVisited || ""} onChange={(e) => handlePayloadChange("companyVisited", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Faculty Involved</Label>
                        <Input value={payload.facultyInvolved || ""} onChange={(e) => handlePayloadChange("facultyInvolved", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Designation</Label>
                        <Input value={payload.designation || ""} onChange={(e) => handlePayloadChange("designation", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Domain</Label>
                        <Select value={payload.domain} onValueChange={(v) => handlePayloadChange("domain", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="IT">IT</SelectItem>
                            <SelectItem value="Core">Core</SelectItem>
                            <SelectItem value="Analytics">Analytics</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Date of Visit</Label>
                        <Input type="date" value={payload.dateOfVisit || ""} onChange={(e) => handlePayloadChange("dateOfVisit", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Remarks</Label>
                        <Select value={payload.remarks} onValueChange={(v) => handlePayloadChange("remarks", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Internship">Internship</SelectItem>
                            <SelectItem value="PPO">PPO</SelectItem>
                            <SelectItem value="Placement outcome">Placement outcome</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  {formData.category === "Research & Development" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>PI Name</Label>
                        <Input value={payload.piName || ""} onChange={(e) => handlePayloadChange("piName", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Co-investigators</Label>
                        <Input value={payload.coInvestigators || ""} onChange={(e) => handlePayloadChange("coInvestigators", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Project Proposal Title</Label>
                        <Input value={payload.projectTitle || ""} onChange={(e) => handlePayloadChange("projectTitle", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Funding Agency/Scheme</Label>
                        <Input value={payload.fundingAgencyScheme || ""} onChange={(e) => handlePayloadChange("fundingAgencyScheme", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Proposed Amount</Label>
                        <Input type="number" value={payload.proposedAmount || ""} onChange={(e) => handlePayloadChange("proposedAmount", Number(e.target.value))} />
                      </div>
                      <div className="space-y-2">
                        <Label>Date of Submission</Label>
                        <Input type="date" value={payload.dateOfSubmission || ""} onChange={(e) => handlePayloadChange("dateOfSubmission", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select value={payload.status} onValueChange={(v) => handlePayloadChange("status", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Submitted">Submitted</SelectItem>
                            <SelectItem value="Review">Review</SelectItem>
                            <SelectItem value="Sanctioned">Sanctioned</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  {formData.category === "Industry Interaction" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Organization Name</Label>
                        <Input value={payload.organizationName || ""} onChange={(e) => handlePayloadChange("organizationName", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Department(s) Involved</Label>
                        <Input value={payload.departmentsInvolved || ""} onChange={(e) => handlePayloadChange("departmentsInvolved", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Purpose</Label>
                        <Select value={payload.purpose} onValueChange={(v) => handlePayloadChange("purpose", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Internship">Internship</SelectItem>
                            <SelectItem value="Research">Research</SelectItem>
                            <SelectItem value="Training">Training</SelectItem>
                            <SelectItem value="Placement">Placement</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Date of Signing</Label>
                        <Input type="date" value={payload.dateOfSigning || ""} onChange={(e) => handlePayloadChange("dateOfSigning", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Validity</Label>
                        <Input value={payload.validity || ""} onChange={(e) => handlePayloadChange("validity", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Status</Label>
                        <Select value={payload.status} onValueChange={(v) => handlePayloadChange("status", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Inactive">Inactive</SelectItem>
                            <SelectItem value="Renewed">Renewed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Outcome</Label>
                        <Input value={payload.outcome || ""} onChange={(e) => handlePayloadChange("outcome", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>MoU Type</Label>
                        <Select value={payload.mouType} onValueChange={(v)=> handlePayloadChange("mouType", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="National">National</SelectItem>
                            <SelectItem value="International">International</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>MoU Action</Label>
                        <Select value={payload.mouAction} onValueChange={(v)=> handlePayloadChange("mouAction", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Signed">Signed</SelectItem>
                            <SelectItem value="Renewed">Renewed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}

                  {formData.category === "Student Centric" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Student Name</Label>
                        <Input value={payload.studentName || ""} onChange={(e) => handlePayloadChange("studentName", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Year/Semester</Label>
                        <Input value={payload.yearSemester || ""} onChange={(e) => handlePayloadChange("yearSemester", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Event Title</Label>
                        <Input value={payload.eventTitle || ""} onChange={(e) => handlePayloadChange("eventTitle", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Organized By</Label>
                        <Input value={payload.organizedBy || ""} onChange={(e) => handlePayloadChange("organizedBy", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={payload.date || ""} onChange={(e) => handlePayloadChange("date", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Mode</Label>
                        <Input value={payload.mode || ""} onChange={(e) => handlePayloadChange("mode", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Outcome/Benefit</Label>
                        <Input value={payload.outcomeBenefit || ""} onChange={(e) => handlePayloadChange("outcomeBenefit", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Membership Type</Label>
                        <Input placeholder="Domain Specific" value={payload.membershipType || ""} onChange={(e)=> handlePayloadChange("membershipType", e.target.value)} />
                      </div>
                    </div>
                  )}

                  {formData.category === "Admission" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Faculty Name</Label>
                        <Input value={payload.facultyName || ""} onChange={(e) => handlePayloadChange("facultyName", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Designation</Label>
                        <Input value={payload.designation || ""} onChange={(e) => handlePayloadChange("designation", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Contribution Activity</Label>
                        <Input placeholder="Counselling, Outreach, etc." value={payload.contributionActivity || ""} onChange={(e) => handlePayloadChange("contributionActivity", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Target Audience</Label>
                        <Input value={payload.targetAudience || ""} onChange={(e) => handlePayloadChange("targetAudience", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={payload.date || ""} onChange={(e) => handlePayloadChange("date", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Outcome/Impact</Label>
                        <Input placeholder="No. of students admitted or impact" value={payload.outcomeImpact || ""} onChange={(e) => handlePayloadChange("outcomeImpact", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Student Contribution</Label>
                        <Input type="number" value={payload.studentContribution || ""} onChange={(e)=> handlePayloadChange("studentContribution", Number(e.target.value))} />
                      </div>
                      <div className="space-y-2">
                        <Label>PhDs Registered (FT/PT)</Label>
                        <Input type="number" value={payload.phdRegistered || ""} onChange={(e)=> handlePayloadChange("phdRegistered", Number(e.target.value))} />
                      </div>
                    </div>
                  )}

                  {formData.category === "Higher Studies" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label>Event name/type</Label>
                        <Input placeholder="Higher studies / Competitive exam" value={payload.eventNameType || ""} onChange={(e) => handlePayloadChange("eventNameType", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Resource person/organization</Label>
                        <Input value={payload.resourcePersonOrOrg || ""} onChange={(e) => handlePayloadChange("resourcePersonOrOrg", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Target participants</Label>
                        <Input value={payload.targetParticipants || ""} onChange={(e) => handlePayloadChange("targetParticipants", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input type="date" value={payload.date || ""} onChange={(e) => handlePayloadChange("date", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Mode</Label>
                        <Input value={payload.mode || ""} onChange={(e) => handlePayloadChange("mode", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Objective</Label>
                        <Textarea value={payload.objective || ""} onChange={(e) => handlePayloadChange("objective", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>No. of Participants</Label>
                        <Input type="number" value={payload.participants || ""} onChange={(e) => handlePayloadChange("participants", Number(e.target.value))} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Outcome/skills acquired</Label>
                        <Input value={payload.outcomeSkills || ""} onChange={(e) => handlePayloadChange("outcomeSkills", e.target.value)} />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Mapping with PO/PSO</Label>
                        <Input value={payload.mappingPOPSO || ""} onChange={(e) => handlePayloadChange("mappingPOPSO", e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label>Exam Type</Label>
                        <Select value={payload.examType} onValueChange={(v)=> handlePayloadChange("examType", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="GRE">GRE</SelectItem>
                            <SelectItem value="TOEFL">TOEFL</SelectItem>
                            <SelectItem value="IELTS">IELTS</SelectItem>
                            <SelectItem value="GATE">GATE</SelectItem>
                            <SelectItem value="TANCET">TANCET</SelectItem>
                            <SelectItem value="CEETA">CEETA</SelectItem>
                            <SelectItem value="TNPSC">TNPSC</SelectItem>
                            <SelectItem value="UPSC">UPSC</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Exam Cleared</Label>
                        <Select value={payload.examCleared} onValueChange={(v)=> handlePayloadChange("examCleared", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes">Yes</SelectItem>
                            <SelectItem value="No">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>PhD Completed</Label>
                        <Select value={payload.phdCompleted} onValueChange={(v)=> handlePayloadChange("phdCompleted", v)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes">Yes</SelectItem>
                            <SelectItem value="No">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </Label>
                <div className="border border-gray-300 dark:border-gray-600 rounded-lg">
                  {/* Toolbar */}
                  <div className="border-b border-gray-200 dark:border-gray-600 p-2 flex items-center gap-1">
                    <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <span className="font-bold">B</span>
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <span className="italic">I</span>
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <span className="underline">U</span>
                    </Button>
                  </div>
                  <Textarea
                    id="description"
                    placeholder="Provide detailed description of the activity, learning outcomes, and any notable observations..."
                    rows={6}
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    className="border-0 focus:ring-0 resize-none"
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  0 / 500 characters
                </p>
              </div>

              {/* Shared Outcomes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Outcomes (shared across logs)</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addOutcome}>Add Outcome</Button>
                </div>
                {outcomes.length === 0 && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">No outcomes added yet.</p>
                )}
                <div className="space-y-3">
                  {outcomes.map((o, idx) => (
                    <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                      <div className="space-y-1">
                        <Label>Type</Label>
                        <Select value={o.type} onValueChange={(v) => updateOutcome(idx, "type", v as OutcomeType)}>
                          <SelectTrigger className="border-gray-300 dark:border-gray-600"><SelectValue placeholder="Select type" /></SelectTrigger>
                          <SelectContent>
                            {OUTCOME_TYPES.map((t) => (
                              <SelectItem key={t} value={t}>{t}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label>Value</Label>
                        <Input value={(o.value as any) ?? ""} onChange={(e) => updateOutcome(idx, "value", e.target.value)} />
                      </div>
                      <div className="space-y-1 md:col-span-2">
                        <Label>Notes / Mapping with PO/PSO</Label>
                        <Input value={o.notes || ""} onChange={(e) => updateOutcome(idx, "notes", e.target.value)} />
                      </div>
                      <div className="md:col-span-4 text-right">
                        <Button type="button" variant="ghost" className="text-red-600" onClick={() => removeOutcome(idx)}>Remove</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Relationships */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Relationships</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <Label>Faculty links (comma separated)</Label>
                    <Input value={relationships.facultyRefs} onChange={(e) => setRelationships((p) => ({ ...p, facultyRefs: e.target.value }))} />
                  </div>
                  <div className="space-y-1">
                    <Label>Student links (comma separated)</Label>
                    <Input value={relationships.studentRefs} onChange={(e) => setRelationships((p) => ({ ...p, studentRefs: e.target.value }))} />
                  </div>
                  <div className="space-y-1">
                    <Label>Events link (comma separated)</Label>
                    <Input value={relationships.eventRefs} onChange={(e) => setRelationships((p) => ({ ...p, eventRefs: e.target.value }))} />
                  </div>
                  <div className="space-y-1">
                    <Label>Organizations/Companies link (comma separated)</Label>
                    <Input value={relationships.organizationRefs} onChange={(e) => setRelationships((p) => ({ ...p, organizationRefs: e.target.value }))} />
                  </div>
                </div>
              </div>

              {/* Additional Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="studentsInvolved" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Students Involved
                  </Label>
                  <Input
                    id="studentsInvolved"
                    type="number"
                    placeholder="Number of students"
                    value={formData.studentsInvolved}
                    onChange={(e) => handleInputChange("studentsInvolved", e.target.value)}
                    className="border-gray-300 dark:border-gray-600 focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="venue" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Venue
                  </Label>
                  <Input
                    id="venue"
                    placeholder="Location or venue"
                    value={formData.venue}
                    onChange={(e) => handleInputChange("venue", e.target.value)}
                    className="border-gray-300 dark:border-gray-600 focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCancel}
                  className="flex items-center gap-2 px-6"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button 
                  type="submit" 
                  className="bg-teal-600 hover:bg-teal-700 text-white flex items-center gap-2 px-6"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}