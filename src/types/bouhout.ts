export type AppLocale = "ar" | "en" | "fr";
export type ThemeMode = "light" | "dark";
export type ResearchDepth = "standard" | "indepth";
export type CitationStyle = "apa" | "traditional";
export type DocType = "research" | "cv" | "presentation" | "admin";

export interface ResearchSection {
  id: string;
  title: string;
  kind: "intro" | "chapter" | "sub" | "conclusion" | "refs";
  level: 1 | 2;
  content: string;
  targetPages: number;
}

export interface ResearchDocument {
  id: string;
  type: "research";
  title: string;
  field: string;
  language: AppLocale;
  depth: ResearchDepth;
  citationStyle: CitationStyle;
  universityId: string;
  customUniversity: string;
  customLogoDataUrl?: string;
  faculty: string;
  department: string;
  course: string;
  supervisor: string;
  students: string[];
  academicYear: string;
  ministryHeader: boolean;
  status: "outline" | "completed";
  sections: ResearchSection[];
  references: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CVEducation {
  id: string;
  degree: string;
  institution: string;
  period: string;
  details: string;
}

export interface CVExperience {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string[];
}

export interface CVDocument {
  id: string;
  type: "cv";
  title: string;
  language: AppLocale;
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  education: CVEducation[];
  experience: CVExperience[];
  skills: string[];
  languages: { name: string; level: string }[];
  certifications: string[];
  createdAt: string;
  updatedAt: string;
}

export type SlideTheme = "bouhout-navy" | "academic-sand" | "minimal-ink";

export interface SlideItem {
  id: string;
  title: string;
  subtitle?: string;
  bullets: string[];
  notes?: string;
  layout: "title" | "bullets" | "two-col";
}

export interface PresentationDocument {
  id: string;
  type: "presentation";
  title: string;
  language: AppLocale;
  sourceResearchId?: string;
  theme: SlideTheme;
  author: string;
  university: string;
  slides: SlideItem[];
  createdAt: string;
  updatedAt: string;
}

export type AdminTemplateKey =
  | "handwritten-request"
  | "enrollment-certificate"
  | "internship-request"
  | "internship-report-cover"
  | "academic-leave"
  | "motivation-letter";

export interface AdminDocument {
  id: string;
  type: "admin";
  templateKey: AdminTemplateKey;
  title: string;
  language: AppLocale;
  senderName: string;
  senderIdNumber: string;
  senderRole: string;
  recipientTitle: string;
  institution: string;
  city: string;
  dateStr: string;
  subject: string;
  bodyParagraphs: string[];
  attachments: string[];
  createdAt: string;
  updatedAt: string;
}

export type AnyDocument =
  | ResearchDocument
  | CVDocument
  | PresentationDocument
  | AdminDocument;

export interface UserSettings {
  fullName: string;
  email: string;
  defaultUniversityId: string;
  defaultFaculty: string;
  defaultAcademicYear: string;
}
