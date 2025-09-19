// KPI types and library for reports
import type { LogEntry, OutcomeType } from "./logs";

export type Aggregation = "count" | "sum" | "percent" | "frequency";

export interface KPIQuery {
  // category must match the discriminated union
  category?: LogEntry["category"] | "*";
  // optional payload field/value matchers
  payloadField?: string; // e.g., "eventType", "remarks", "status"
  payloadIn?: string[]; // allowed values for payloadField
  // outcomes constraint
  outcomeType?: OutcomeType;
  // relationships contains string (lowercased match)
  relationshipKey?: keyof NonNullable<LogEntry["relationships"]>;
  relationshipIncludes?: string; // text contains (case-insensitive)
}

export interface KPITarget {
  type: "number" | "amount" | "percent" | "frequency";
  value: number; // for frequency, value is days (e.g., 15)
  notes?: string;
}

export interface KPI {
  id: string;
  pack: string; // Departmental Activities, Alumni, etc.
  name: string;
  aggregation: Aggregation;
  query: KPIQuery;
  target: KPITarget;
  // for percent, we might need a denominator source key
  denominatorSettingKey?: string; // e.g., "intake"
}

export interface Filters {
  dateFrom?: string;
  dateTo?: string;
  category?: LogEntry["category"] | "all";
  outcomeType?: OutcomeType | "all";
  facultyText?: string;
  studentText?: string;
  orgText?: string;
}

export const KPI_PACKS = [
  "Departmental Activities",
  "Alumni Involvement",
  "Faculty Centric",
  "Placement",
  "Research & Development",
  "Industry Interactions",
  "Students Centric",
  "Admission",
  "Higher Studies / Competitive Examination",
] as const;

// Minimal starter KPI library mapping from your specification. Extend freely.
export const KPI_LIBRARY: KPI[] = [
  {
    id: "dept_guest_lectures",
    pack: "Departmental Activities",
    name: "Guest Lectures Conducted",
    aggregation: "count",
    query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Guest Lecture"] },
    target: { type: "number", value: 3 },
  },
  // Departmental Activities - extended
  { id: "dept_conferences", pack: "Departmental Activities", name: "Conferences Conducted", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Conference", "National Conference", "International Conference"] }, target: { type: "number", value: 1 } },
  { id: "dept_hackathons", pack: "Departmental Activities", name: "Hackathons/Ideathons", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Hackathon", "Ideathon"] }, target: { type: "number", value: 1 } },
  { id: "dept_skilling", pack: "Departmental Activities", name: "Skilling Programme (Credit)", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Skilling Programme", "Credit Course"] }, target: { type: "number", value: 2 } },
  { id: "dept_vac", pack: "Departmental Activities", name: "Value Added Courses", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Value Added Course"] }, target: { type: "number", value: 2 } },
  { id: "dept_value_based", pack: "Departmental Activities", name: "Value Based Education (Life Skills)", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Life Skill Programme", "Value Based Education"] }, target: { type: "number", value: 2 } },
  { id: "dept_technical_contest", pack: "Departmental Activities", name: "Technical Contests", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Technical Contest", "Symposium", "Project Contest"] }, target: { type: "number", value: 2 } },
  { id: "dept_outreach_training", pack: "Departmental Activities", name: "Outreach/Training for Schools/Teachers", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Outreach", "Training Programme"] }, target: { type: "number", value: 2 } },
  { id: "dept_sdg", pack: "Departmental Activities", name: "SDG-related Events", aggregation: "count", query: { category: "Departmental Activities", payloadField: "mappedOutcome" }, target: { type: "number", value: 3 } },
  { id: "dept_anti_drug_freq", pack: "Departmental Activities", name: "Anti-drug Awareness (<=15 days gap)", aggregation: "frequency", query: { category: "Departmental Activities", payloadField: "title" }, target: { type: "frequency", value: 15, notes: "One every 15 days" } },
  { id: "dept_extension", pack: "Departmental Activities", name: "Extension Activities (NSS/NCC/SM/YRC/RRC)", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Extension Activity"] }, target: { type: "number", value: 2 } },
  { id: "dept_intl_days", pack: "Departmental Activities", name: "International Days Celebrated", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["International Day"] }, target: { type: "number", value: 3, notes: "Parametrize by circular" } },
  { id: "dept_iks", pack: "Departmental Activities", name: "Indian Knowledge System Programs", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["IKS Programme"] }, target: { type: "number", value: 1 } },
  { id: "dept_prof_society", pack: "Departmental Activities", name: "Professional Society Activities", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Professional Society Activity"] }, target: { type: "number", value: 2 } },
  { id: "dept_domain_club", pack: "Departmental Activities", name: "Domain Specific Club Activities", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Domain Club Activity"] }, target: { type: "number", value: 2 } },
  { id: "dept_iic_programs", pack: "Departmental Activities", name: "IIC Programs", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["IIC Programme"] }, target: { type: "number", value: 2 } },
  { id: "dept_parents_meet", pack: "Departmental Activities", name: "Parents Meetings", aggregation: "count", query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Parents Meeting"] }, target: { type: "number", value: 1 } },
  {
    id: "dept_workshops",
    pack: "Departmental Activities",
    name: "Workshops Conducted",
    aggregation: "count",
    query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Workshop"] },
    target: { type: "number", value: 2 },
  },
  {
    id: "dept_seminars_webinars",
    pack: "Departmental Activities",
    name: "Seminars/Webinars Conducted",
    aggregation: "count",
    query: { category: "Departmental Activities", payloadField: "eventType", payloadIn: ["Seminar", "Webinar"] },
    target: { type: "number", value: 3 },
  },
  {
    id: "dept_revenue",
    pack: "Departmental Activities",
    name: "Revenue Through Events (Rs.)",
    aggregation: "sum",
    query: { category: "Departmental Activities", outcomeType: "revenue" },
    target: { type: "amount", value: 50000 },
  },
  {
    id: "alumni_talks",
    pack: "Alumni Involvement",
    name: "Alumni Talks (Knowledge Transfer)",
    aggregation: "count",
    query: { category: "Alumni", payloadField: "talkTitle" },
    target: { type: "number", value: 4 },
  },
  {
    id: "faculty_fdps",
    pack: "Faculty Centric",
    name: "FDPs Attended (>=5 days)",
    aggregation: "count",
    query: { category: "Faculty Centric", payloadField: "activityType", payloadIn: ["FDP"] },
    target: { type: "number", value: 2 },
  },
  {
    id: "placement_companies",
    pack: "Placement",
    name: "Companies Visited",
    aggregation: "count",
    query: { category: "Placement" },
    target: { type: "number", value: 5 },
  },
  {
    id: "rnd_proposals",
    pack: "Research & Development",
    name: "Project Proposals Submitted",
    aggregation: "count",
    query: { category: "Research & Development" },
    target: { type: "number", value: 5 },
  },
  {
    id: "industry_active_mou",
    pack: "Industry Interactions",
    name: "Active MoUs",
    aggregation: "count",
    query: { category: "Industry Interaction", payloadField: "status", payloadIn: ["Active"] },
    target: { type: "number", value: 5 },
  },
  {
    id: "student_state_interactions",
    pack: "Students Centric",
    name: "Interactions within State",
    aggregation: "percent",
    query: { category: "Student Centric" },
    target: { type: "percent", value: 80 },
    denominatorSettingKey: "studentsEligible", // placeholder
  },
  {
    id: "admission_faculty_contrib",
    pack: "Admission",
    name: "Faculty Contribution (count)",
    aggregation: "count",
    query: { category: "Admission", payloadField: "contributionActivity" },
    target: { type: "number", value: 10 },
  },
  {
    id: "higher_gre_appeared",
    pack: "Higher Studies / Competitive Examination",
    name: "GRE/TOEFL/IELTS Appeared (%)",
    aggregation: "percent",
    query: { category: "Higher Studies" },
    target: { type: "percent", value: 10 },
    denominatorSettingKey: "intake", // placeholder
  },
  {
    id: "dept_anti_drug_freq",
    pack: "Departmental Activities",
    name: "Anti-drug Awareness (<=15 days gap)",
    aggregation: "frequency",
    query: { category: "Departmental Activities", payloadField: "title" }, // simple title match expected
    target: { type: "frequency", value: 15, notes: "At least one every 15 days" },
  },
  // Students Centric (examples using percent; refine denominator per program)
  { id: "students_within_state_pct", pack: "Students Centric", name: "Interactions within State (%)", aggregation: "percent", query: { category: "Student Centric" }, target: { type: "percent", value: 80 }, denominatorSettingKey: "studentsEligible" },
  { id: "students_outside_state_pct", pack: "Students Centric", name: "Interactions outside State (%)", aggregation: "percent", query: { category: "Student Centric" }, target: { type: "percent", value: 20 }, denominatorSettingKey: "studentsEligible" },
  { id: "students_prize_lt10k_pct", pack: "Students Centric", name: "Students Prize <10K (%)", aggregation: "percent", query: { category: "Student Centric", payloadField: "outcomeBenefit" }, target: { type: "percent", value: 50 }, denominatorSettingKey: "studentsEligible" },
  { id: "students_prize_ge10k_pct", pack: "Students Centric", name: "Achievements Prize ≥10K (%)", aggregation: "percent", query: { category: "Student Centric", payloadField: "outcomeBenefit" }, target: { type: "percent", value: 20 }, denominatorSettingKey: "studentsEligible" },
  { id: "students_awards_pct", pack: "Students Centric", name: "Students Recognition (Awards) (%)", aggregation: "percent", query: { category: "Student Centric", payloadField: "outcomeBenefit" }, target: { type: "percent", value: 10 }, denominatorSettingKey: "studentsEligible" },
  { id: "students_international_cert_pct", pack: "Students Centric", name: "Students International Certifications (%)", aggregation: "percent", query: { category: "Student Centric", payloadField: "outcomeBenefit" }, target: { type: "percent", value: 10 }, denominatorSettingKey: "studentsEligible" },
  { id: "students_certifications_pct", pack: "Students Centric", name: "Students Certifications (NPTEL/Swayam/etc.) (%)", aggregation: "percent", query: { category: "Student Centric", payloadField: "outcomeBenefit" }, target: { type: "percent", value: 100 }, denominatorSettingKey: "studentsEligible" },
  { id: "students_prof_membership", pack: "Students Centric", name: "Professional Body Membership (per student)", aggregation: "count", query: { category: "Student Centric", payloadField: "membershipType", payloadIn: ["Domain Specific"] }, target: { type: "number", value: 20 } },

  // Admission
  { id: "admission_faculty_contrib_count", pack: "Admission", name: "Faculty Contribution (count)", aggregation: "count", query: { category: "Admission", payloadField: "contributionActivity" }, target: { type: "number", value: 10 } },
  { id: "admission_student_contrib", pack: "Admission", name: "Student Contribution (count)", aggregation: "count", query: { category: "Admission", payloadField: "studentContribution" }, target: { type: "number", value: 25 } },
  { id: "admission_phd_registered", pack: "Admission", name: "PhDs Registered (FT/PT)", aggregation: "count", query: { category: "Admission", payloadField: "phdRegistered" }, target: { type: "number", value: 2 } },

  // Higher Studies / Competitive Exams
  { id: "higher_events", pack: "Higher Studies / Competitive Examination", name: "Events Organized", aggregation: "count", query: { category: "Higher Studies" }, target: { type: "number", value: 5 } },
  { id: "higher_training", pack: "Higher Studies / Competitive Examination", name: "Trainings Organized", aggregation: "count", query: { category: "Higher Studies", payloadField: "eventNameType", payloadIn: ["Training"] }, target: { type: "number", value: 5 } },
  { id: "higher_foreign_language", pack: "Higher Studies / Competitive Examination", name: "Foreign Language Classes", aggregation: "count", query: { category: "Higher Studies", payloadField: "eventNameType", payloadIn: ["Foreign Language Training"] }, target: { type: "number", value: 2 } },
  { id: "higher_gre_appeared_pct", pack: "Higher Studies / Competitive Examination", name: "GRE/TOEFL/IELTS Appeared (%)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examType", payloadIn: ["GRE", "TOEFL", "IELTS"] }, target: { type: "percent", value: 10 }, denominatorSettingKey: "intake" },
  { id: "higher_gre_cleared_ratio", pack: "Higher Studies / Competitive Examination", name: "GRE/TOEFL/IELTS Cleared (per intake)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examCleared", payloadIn: ["Yes"] }, target: { type: "percent", value: 5 }, denominatorSettingKey: "intake" },
  { id: "higher_gate_appeared_pct", pack: "Higher Studies / Competitive Examination", name: "GATE Appeared (%)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examType", payloadIn: ["GATE"] }, target: { type: "percent", value: 10 }, denominatorSettingKey: "intake" },
  { id: "higher_gate_cleared_ratio", pack: "Higher Studies / Competitive Examination", name: "GATE Cleared (per 60 intake)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examType", payloadIn: ["GATE"] }, target: { type: "percent", value: 5 }, denominatorSettingKey: "intake" },
  { id: "higher_state_exam_appeared_pct", pack: "Higher Studies / Competitive Examination", name: "TANCET/CEETA Appeared (%)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examType", payloadIn: ["TANCET", "CEETA"] }, target: { type: "percent", value: 10 }, denominatorSettingKey: "intake" },
  { id: "higher_state_exam_cleared_ratio", pack: "Higher Studies / Competitive Examination", name: "TANCET/CEETA Cleared (per 60 intake)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examCleared", payloadIn: ["Yes"] }, target: { type: "percent", value: 5 }, denominatorSettingKey: "intake" },
  { id: "higher_civil_appeared_pct", pack: "Higher Studies / Competitive Examination", name: "TNPSC/UPSC Appeared (%)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examType", payloadIn: ["TNPSC", "UPSC"] }, target: { type: "percent", value: 10 }, denominatorSettingKey: "intake" },
  { id: "higher_civil_cleared_ratio", pack: "Higher Studies / Competitive Examination", name: "TNPSC/UPSC Cleared (per 60 intake)", aggregation: "percent", query: { category: "Higher Studies", payloadField: "examCleared", payloadIn: ["Yes"] }, target: { type: "percent", value: 5 }, denominatorSettingKey: "intake" },

  // Results
  { id: "results_phd_completed", pack: "Students Centric", name: "PhDs Completed", aggregation: "count", query: { category: "Higher Studies", payloadField: "phdCompleted", payloadIn: ["Yes"] }, target: { type: "number", value: 1 } },
];
