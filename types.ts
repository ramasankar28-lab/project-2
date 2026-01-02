
import { LucideIcon } from 'lucide-react';

export type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
  children?: NavItem[];
};

export type User = {
  name: string;
  role: string;
  avatar: string;
  department?: string;
};

export interface DashboardMetric {
  label: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: LucideIcon;
  color: string;
  meta?: string;
}

export interface QuestionPaperRow {
  id: string;
  code: string;
  program: string;
  branch: string;
  course: string;
  examType: 'Mid-Term' | 'End-Semester' | 'Surprise Test' | 'Assignment';
  date: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  createdBy: { name: string; avatar: string };
}

export type ProgramType = 'B.Tech' | 'M.Tech' | 'MBA' | 'MCA' | 'B.Sc' | 'M.Sc' | 'Ph.D';

export interface CourseFormData {
  code: string;
  name: string;
  credits: number;
  type: string;
  electiveType: 'Core' | 'Professional Elective' | 'Open Elective' | '';
  program: ProgramType | '';
  branch: string;
  regulation: string;
  year: string;
  semester: 'Odd' | 'Even' | '';
  isActive: boolean;
}

export type FormErrors = Partial<Record<keyof CourseFormData, string>>;

// Question Paper Wizard & Management Types
export type BloomLevel = 'Remember' | 'Understand' | 'Apply' | 'Analyze' | 'Evaluate' | 'Create';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type QuestionStatus = 'Active' | 'Draft' | 'Archived' | 'Review';

export interface Question {
  id: string;
  text: string;
  co: string;
  bloomLevel: BloomLevel;
  difficulty: DifficultyLevel;
  marks: number;
  unit: number;
  status: QuestionStatus;
  type: string;
  tags: string[];
  createdAt: string;
  author: string;
  subParts?: { text: string; marks: number }[];
}

export interface PaperSection {
  id: string;
  name: string;
  instruction: string;
  questions: Question[];
  marksPerQuestion: number;
}

export interface ExamConfig {
  program: ProgramType | '';
  branch: string;
  course: string;
  assessmentType: string;
  date: string;
  timeSlot: 'Forenoon' | 'Afternoon' | 'Evening' | '';
  difficultyProfile: 'Balanced' | 'Challenging' | 'Introductory';
  generateAnswerKey: boolean;
  multipleVariants: boolean;
}

// Allocation Types
export type AllocationStatus = 'Active' | 'Pending' | 'Conflict' | 'Approved' | 'Review';

export interface FacultyAllocation {
  id: string;
  faculty: {
    id: string;
    name: string;
    avatar: string;
    dept: string;
    employeeId: string;
  };
  course: {
    id: string;
    code: string;
    name: string;
    type: string;
    credits: string;
    electiveType: string;
  };
  academic: {
    year: string;
    semester: string;
    academicYear: string;
  };
  workload: {
    current: number;
    max: number;
  };
  status: AllocationStatus;
  conflicts: string[];
}

// Bulk Import Types
export type ImportEntity = 'Faculty' | 'Courses' | 'Questions' | 'Students' | 'Mappings';

export interface ValidationIssue {
  row: number;
  field: string;
  severity: 'error' | 'warning';
  message: string;
  suggestedValue?: string;
}

export interface ImportPreviewRow {
  row: number;
  status: 'valid' | 'warning' | 'error';
  data: Record<string, any>;
  issues: ValidationIssue[];
}

export interface ColumnMapping {
  fileColumn: string;
  systemField: string;
  confidence: number;
}
