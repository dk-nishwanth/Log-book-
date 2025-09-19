// Centralized types for Staff Logbook Web App
// Shared outcome metrics across all logs

export type OutcomeType =
  | "impact"
  | "skills"
  | "revenue"
  | "admissions"
  | "placements";

export interface OutcomeMetric {
  type: OutcomeType;
  // A numeric or textual value depending on type (e.g., revenue amount, count, descriptive skills)
  value?: number | string;
  notes?: string;
  // Mapping with PO/PSO when applicable
  mappingPOPSO?: string;
}

// Basic relationship references (MVP as strings; can be replaced by IDs later)
export interface Relationships {
  facultyRefs?: string[]; // names/emails/IDs
  studentRefs?: string[]; // names/roll nos/IDs
  organizationRefs?: string[]; // org/company names/IDs
  eventRefs?: string[]; // event titles/IDs
}

// Base log entry shared fields
export interface BaseLog {
  id: string;
  category:
    | "Departmental Activities"
    | "Alumni"
    | "Faculty Centric"
    | "Placement"
    | "Research & Development"
    | "Industry Interaction"
    | "Student Centric"
    | "Admission"
    | "Higher Studies";
  title?: string; // generic title where applicable
  date?: string; // ISO date or YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
  outcomes?: OutcomeMetric[];
  relationships?: Relationships;
}

// Category-specific payloads
export interface DepartmentalActivitiesPayload {
  eventType: "Guest Lecture" | "Workshop" | "Seminar" | "Webinar";
  title: string;
  sponsor?: string;
  dateFrom?: string;
  dateTo?: string;
  duration?: string; // human readable
  resourcePerson?: {
    name: string;
    designation?: string;
    company?: string;
  };
  facultyBenefitted?: number;
  studentsBenefitted?: number;
  mappedOutcome?: string;
  revenueGenerated?: number; // numeric
}

export interface AlumniLogPayload {
  alumniName: string;
  batch?: string;
  currentOrgDesignation?: string; // combined field as requested
  talkTitle?: string;
  date?: string;
  mode?: "Online" | "Offline" | "Hybrid";
  targetAudience?: string;
  participants?: number;
  keyPoints?: string;
  mappingPOPSO?: string;
}

export interface FacultyCentricPayload {
  facultyName: string;
  designation?: string;
  activityType: "FDP" | "Workshop" | "Training";
  organizingInstitution?: string;
  dateFrom?: string;
  dateTo?: string;
  duration?: string;
  mode?: "Online" | "Offline";
  financialSupport?: string;
}

export interface PlacementLogPayload {
  companyVisited: string;
  facultyInvolved?: string;
  designation?: string;
  domain?: "IT" | "Core" | "Analytics";
  dateOfVisit?: string;
  remarks?: "Internship" | "PPO" | "Placement outcome" | string;
}

export interface ResearchDevelopmentPayload {
  piName: string;
  coInvestigators?: string;
  projectTitle: string;
  fundingAgencyScheme?: string;
  proposedAmount?: number;
  dateOfSubmission?: string;
  status?: "Submitted" | "Review" | "Sanctioned" | "Completed";
}

export interface IndustryInteractionPayload {
  organizationName: string;
  departmentsInvolved?: string;
  purpose: "Internship" | "Research" | "Training" | "Placement";
  dateOfSigning?: string;
  validity?: string;
  status?: "Active" | "Inactive" | "Renewed";
  outcome?: string;
}

export interface StudentCentricPayload {
  studentName: string;
  yearSemester?: string;
  eventTitle: string;
  organizedBy?: string;
  date?: string;
  mode?: string;
  outcomeBenefit?: string; // Prize, Paper, Certification, etc.
}

export interface AdmissionLogPayload {
  facultyName: string;
  designation?: string;
  contributionActivity?: string; // Counselling, Outreach, etc.
  targetAudience?: string;
  date?: string;
  outcomeImpact?: string; // No. of students admitted or impact text
}

export interface HigherStudiesPayload {
  eventNameType: "Higher studies" | "Competitive exam" | string;
  resourcePersonOrOrg?: string;
  targetParticipants?: string;
  date?: string;
  mode?: string;
  objective?: string;
  participants?: number;
  outcomeSkills?: string;
  mappingPOPSO?: string;
}

// Discriminated union of all logs
export type LogEntry =
  | (BaseLog & { category: "Departmental Activities"; payload: DepartmentalActivitiesPayload })
  | (BaseLog & { category: "Alumni"; payload: AlumniLogPayload })
  | (BaseLog & { category: "Faculty Centric"; payload: FacultyCentricPayload })
  | (BaseLog & { category: "Placement"; payload: PlacementLogPayload })
  | (BaseLog & { category: "Research & Development"; payload: ResearchDevelopmentPayload })
  | (BaseLog & { category: "Industry Interaction"; payload: IndustryInteractionPayload })
  | (BaseLog & { category: "Student Centric"; payload: StudentCentricPayload })
  | (BaseLog & { category: "Admission"; payload: AdmissionLogPayload })
  | (BaseLog & { category: "Higher Studies"; payload: HigherStudiesPayload });

export const LOG_CATEGORIES: LogEntry["category"][] = [
  "Departmental Activities",
  "Alumni",
  "Faculty Centric",
  "Placement",
  "Research & Development",
  "Industry Interaction",
  "Student Centric",
  "Admission",
  "Higher Studies",
];

export const OUTCOME_TYPES: OutcomeType[] = [
  "impact",
  "skills",
  "revenue",
  "admissions",
  "placements",
];

export const STORAGE_KEYS = {
  logs: "staff-logbook-logs",
};
