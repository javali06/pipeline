import type {
  SourceCrawlRecord, FilterRule, CertRegistryItem, HilRfp, AnalysisRfp, LogEntry,
} from "../types/pipeline.types";

export const INITIAL_SOURCES: SourceCrawlRecord[] = [
  { id: 1, url: "sam.gov/opportunities",   category: "Federal",   freq: "Daily",  enabled: true,  credential: "••••••••", listings: 142, passed: 89,  discarded: 53, errors: 2, startTime: "08:00", endTime: "08:14" },
  { id: 2, url: "state-procurement.gov",   category: "State",     freq: "Weekly", enabled: true,  credential: "••••••••", listings: 67,  passed: 41,  discarded: 26, errors: 0, startTime: "08:15", endTime: "08:22" },
  { id: 3, url: "city-rfps.municipal.org", category: "Municipal", freq: "Daily",  enabled: false, credential: "",         listings: 38,  passed: 20,  discarded: 18, errors: 1, startTime: "08:23", endTime: "08:27" },
];

export const FILTER_RULES: FilterRule[] = [
  { filter: "Budget > $500K",               input: 247, passed: 198, failed: 49,  time: "0.12s" },
  { filter: "Keywords: cloud/security/IoT", input: 198, passed: 156, failed: 42,  time: "0.08s" },
  { filter: "Deadline > 21 days",           input: 156, passed: 134, failed: 22,  time: "0.04s" },
  { filter: "Agency whitelist match",        input: 134, passed: 112, failed: 22,  time: "0.03s" },
  { filter: "Duplicate detection",           input: 112, passed: 108, failed: 4,   time: "0.15s" },
];

export const CERT_REGISTRY: CertRegistryItem[] = [
  { name: "AWS Solutions Architect", freq: 45, known: true  },
  { name: "CISSP",                   freq: 38, known: true  },
  { name: "PMP",                     freq: 32, known: true  },
  { name: "HIPAA Certification",     freq: 18, known: true  },
  { name: "ISO 27001",               freq: 24, known: true  },
  { name: "NIST-RMF Practitioner",   freq: 12, known: false },
  { name: "FedRAMP Expert",          freq: 9,  known: false },
  { name: "Healthcare IT Cert",      freq: 8,  known: false },
];

export const ANALYSIS_RFPS: AnalysisRfp[] = [
  {
    id: 1, rfpTitle: "Federal Cloud Migration Initiative", confidence: 92,
    tasks: ["Cloud infrastructure setup", "Security compliance", "Data migration", "Staff training", "Performance monitoring"],
    skills: [
      { name: "AWS",                    level: "Expert",       match: 95, effort: "High",   priority: "Critical" },
      { name: "Security & Compliance",  level: "Advanced",     match: 88, effort: "High",   priority: "High"     },
      { name: "DevOps",                 level: "Expert",       match: 92, effort: "Medium", priority: "High"     },
      { name: "Data Migration",         level: "Advanced",     match: 85, effort: "Medium", priority: "Medium"   },
    ],
    certifications: ["AWS Solutions Architect", "CISSP", "ISO 27001"],
    risks: [
      { level: "Low",    description: "Team has required AWS certifications",  type: "success" },
      { level: "Medium", description: "Tight deadline may require overtime",   type: "warning" },
      { level: "Low",    description: "All compliance requirements met",        type: "success" },
    ],
    eligibility: "Eligible", eligibilityNotes: "Strong match across technical skills.",
  },
  {
    id: 2, rfpTitle: "State Healthcare Data Platform", confidence: 45,
    tasks: ["HIPAA-compliant database design", "Patient data integration", "Analytics implementation", "Mobile app development"],
    skills: [
      { name: "HIPAA Compliance", level: "Required",     match: 30, effort: "High",   priority: "Critical" },
      { name: "Healthcare IT",    level: "Required",     match: 40, effort: "High",   priority: "Critical" },
      { name: "Database Design",  level: "Advanced",     match: 75, effort: "Medium", priority: "High"     },
      { name: "Mobile Dev",       level: "Advanced",     match: 65, effort: "Medium", priority: "Medium"   },
    ],
    certifications: ["HIPAA Certification", "Healthcare IT Certification"],
    risks: [
      { level: "High",   description: "Missing HIPAA certification",       type: "danger"  },
      { level: "High",   description: "Limited healthcare IT experience",   type: "danger"  },
      { level: "Medium", description: "No prior healthcare projects",       type: "warning" },
    ],
    eligibility: "At Risk", eligibilityNotes: "Critical skill gaps. Certification required.",
  },
  {
    id: 3, rfpTitle: "Municipal IoT Infrastructure", confidence: 78,
    tasks: ["IoT sensor deployment", "Monitoring platform", "Mobile apps", "Data analytics dashboard", "12-month support"],
    skills: [
      { name: "IoT Development",     level: "Advanced",     match: 82, effort: "High",   priority: "Critical" },
      { name: "Real-time Processing",level: "Advanced",     match: 75, effort: "High",   priority: "High"     },
      { name: "Mobile Development",  level: "Intermediate", match: 68, effort: "Medium", priority: "Medium"   },
      { name: "Data Analytics",      level: "Advanced",     match: 80, effort: "Low",    priority: "Medium"   },
    ],
    certifications: ["IoT Security Certification", "PMP"],
    risks: [
      { level: "Medium", description: "Limited IoT deployment portfolio",    type: "warning" },
      { level: "Low",    description: "Strong data analytics capability",     type: "success" },
      { level: "Medium", description: "Mobile team at capacity through May",  type: "warning" },
    ],
    eligibility: "Conditional", eligibilityNotes: "Viable but requires resource planning.",
  },
];

export const HIL_RFPS: HilRfp[] = [
  {
    id: 1, title: "Federal Cloud Migration Initiative", agency: "Department of Defense",
    deadline: "2026-05-15", budget: "$2.5M – $3.2M", confidence: 92, timeline: "6 months",
    description: "Comprehensive cloud infrastructure migration for defense systems.",
    requirements: ["Active Secret clearance", "AWS Solutions Architect", "5+ yrs cloud migration", "NIST 800-53 compliance", "24/7 support"],
    deliverables: ["Migrated cloud infra", "Security compliance docs", "Training materials", "90-day post-migration support", "Monitoring dashboard"],
    tasks: ["Cloud infra setup", "Security compliance", "Data migration", "Staff training", "Performance monitoring"],
    skills: [{ name: "AWS", match: 95 }, { name: "Security", match: 88 }, { name: "DevOps", match: 92 }, { name: "Data Migration", match: 85 }],
    certifications: ["AWS Solutions Architect", "CISSP", "ISO 27001"],
    risks: [
      { level: "Low",    desc: "Team holds required AWS certifications", type: "success" },
      { level: "Medium", desc: "Tight deadline may require overtime",    type: "warning" },
    ],
    eligibilityNotes: "Strong match. Minor resource concern.",
    matchScore: { technical: 95, experience: 90, certifications: 88, resources: 85 },
  },
  {
    id: 2, title: "Municipal IoT Infrastructure", agency: "City Public Works",
    deadline: "2026-05-10", budget: "$800K – $1.1M", confidence: 78, timeline: "8 months",
    description: "Design and deploy IoT sensor network for city-wide infrastructure monitoring.",
    requirements: ["IoT platform experience", "Smart city portfolio", "Real-time processing", "Mobile dev capability", "Local presence preferred"],
    deliverables: ["IoT sensor network", "Central monitoring platform", "Mobile apps", "Analytics dashboard", "12-month warranty"],
    tasks: ["IoT sensor deployment", "Monitoring platform", "Mobile apps", "Analytics dashboard", "12-month support"],
    skills: [{ name: "IoT Development", match: 82 }, { name: "Real-time Processing", match: 75 }, { name: "Mobile Dev", match: 68 }, { name: "Data Analytics", match: 80 }],
    certifications: ["IoT Security Certification", "PMP"],
    risks: [
      { level: "Medium", desc: "Limited IoT deployment portfolio",   type: "warning" },
      { level: "Low",    desc: "Strong data analytics capability",   type: "success" },
    ],
    eligibilityNotes: "Viable but requires resource planning.",
    matchScore: { technical: 82, experience: 75, certifications: 70, resources: 85 },
  },
];

export const AUDIT_LOG_ENTRIES: LogEntry[] = [
  { time: "08:14", event: "Crawl completed",        detail: "247 listings from 3 sources",         type: "success" },
  { time: "08:22", event: "Rule engine executed",    detail: "108 RFPs passed all 5 filters",       type: "success" },
  { time: "08:35", event: "Documents downloaded",    detail: "108 documents indexed",               type: "success" },
  { time: "09:10", event: "AI extraction complete",  detail: "Tasks, skills, certifications mapped", type: "success" },
  { time: "09:15", event: "Certifications mapped",   detail: "3 unknown certs flagged",             type: "warning" },
  { time: "09:20", event: "Risk assessment done",    detail: "2 high-risk items flagged",            type: "warning" },
  { time: "09:30", event: "JSON export ready",       detail: "108 records serialized",               type: "success" },
  { time: "10:30", event: "HIL review complete",     detail: "3 approved, 2 rejected",               type: "success" },
  { time: "10:40", event: "Results forwarded",       detail: "3 opportunities forwarded to CRM",     type: "success" },
  { time: "10:45", event: "Pipeline logged",         detail: "91% accuracy confirmed",               type: "success" },
];

export const KPI_DATA = [
  { label: "Total RFPs",        value: "1,248", change: "+14%", spark: [45,52,48,61,58,67,73], color: "#5929d0" },
  { label: "Passed Rule Engine",value: "874",   change: "+8%",  spark: [30,35,38,42,45,48,52], color: "#16A34A" },
  { label: "Avg Confidence",    value: "82%",   change: "+3%",  spark: [75,78,79,81,82,83,84], color: "#A855F7" },
  { label: "HIL Reviews",       value: "302",   change: "84% closure", spark: [26,37,41,58,66,74,80], color: "#E4902E" },
];

export const ACCURACY_TREND = [
  { w: "W1", acc: 76 }, { w: "W2", acc: 79 }, { w: "W3", acc: 82 },
  { w: "W4", acc: 85 }, { w: "W5", acc: 84 }, { w: "W6", acc: 88 }, { w: "W7", acc: 91 },
];

export const PASS_FAIL_DATA = [
  { name: "Passed", value: 874, color: "#16A34A" },
  { name: "Failed", value: 374, color: "#DC2626" },
];

export const CONF_DIST = [
  { range: "0-40%",   count: 17  },
  { range: "41-60%",  count: 28  },
  { range: "61-80%",  count: 89  },
  { range: "81-100%", count: 113 },
];
