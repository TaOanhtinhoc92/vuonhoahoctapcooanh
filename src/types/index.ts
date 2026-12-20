export type Grade = 1 | 2 | 3 | 4 | 5;

export type Subject = string; // 'Tin học' | 'Công nghệ' | 'Toán' | 'Tiếng Việt' | 'Tiếng Anh' | etc.

export type FlowerStage = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;

export interface WeekAccessConfig {
  mode: 'all' | 'current_only' | 'up_to_current' | 'custom';
  currentActiveWeek: number; // Tuần trọng tâm học sinh làm bài (VD: Tuần 1, Tuần 4...)
  allowedWeeksByGrade?: Record<number, number[]>; // Khối -> danh sách các tuần được làm bài
  customAllowedWeeks?: number[]; // Danh sách các tuần được làm bài chung
  lockMessage?: string; // Lời nhắn gửi học sinh khi bài tuần chưa mở
  currentActiveWeekStartDate?: string; // Ngày bắt đầu mở tuần mới (YYYY-MM-DD)
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: Grade;
  academicYear: string;
}

export interface Student {
  id: string;
  name: string;
  classId: string;
  grade: Grade;
  password?: string; // Default '123'
  notes?: string;
  flowerColor?: 'sunflower' | 'lotus' | 'rose' | 'sky' | 'orchid';
  semester2Reset?: boolean; // Giáo viên đã load lại chậu hoa ban đầu cho Học kì 2
  semester2ResetDate?: string; // Ngày kích hoạt chậu hoa HK2
  semester2StartWeek?: number; // Tuần bắt đầu tính cho HK2 (mặc định 19)
  activeSemester?: 1 | 2; // Học kì đang chăm sóc (1: HK1, 2: HK2)
}

export interface Question {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number; // 0: A, 1: B, 2: C, 3: D
  explanation: string;
  imagePromptIcon?: string;
}

export interface WeeklyLesson {
  id: string;
  week: number; // 1 to 35
  grade: Grade;
  subject: Subject;
  title: string;
  description: string;
  isTaught: boolean;
  hasQuiz: boolean;
  isQuizLocked?: boolean; // Giáo viên khóa không cho học sinh làm bài tuần này
  targetClassIds: string[]; // empty means all classes in that grade
  quizConfig: {
    timeLimitMinutes: number; // 0 means unlimited
    passingScore: number; // usually 7 out of 10
    totalQuestions: number;
    openDate: string;
    dueDate: string;
  };
  questions: Question[];
}

export interface QuizSubmission {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  lessonId: string;
  week: number;
  grade: Grade;
  subject: Subject;
  lessonTitle: string;
  answers: Record<string, number>; // questionId -> selectedIndex
  score: number; // 0 to 10
  maxScore: number;
  isPassed: boolean;
  submittedAt: string;
  flowerStageResult: FlowerStage;
  isWilted?: boolean;
  teacherNote?: string;
  teacherEvaluationTag?: TeacherEvaluationTag;
  isExcused?: boolean; // Vắng có phép / Miễn bài
  reopenedByTeacher?: boolean;
}

export type TeacherEvaluationTag =
  | 'Hoàn thành tốt nhiệm vụ'
  | 'Hoàn thành nhiệm vụ'
  | 'Chưa hoàn thành nhiệm vụ'
  | 'Chủ động tham gia học tập'
  | 'Thực hành đúng thao tác'
  | 'Có tiến bộ'
  | 'Cần hỗ trợ thêm';

export interface PeriodicEvaluation {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  grade: Grade;
  academicYear: string;
  subject: Subject;
  period: 'giua_hk1' | 'cuoi_hk1' | 'giua_hk2' | 'cuoi_hk2';
  rating: 'T' | 'H' | 'C'; // T: Hoàn thành tốt, H: Hoàn thành, C: Chưa hoàn thành
  teacherComment: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  details: string;
}

export interface AppState {
  schoolName: string;
  academicYear: string;
  academicYears: string[]; // List of available academic years, e.g. ['2024-2025', '2025-2026', '2026-2027', '2027-2028']
  subjects?: string[]; // Danh sách môn học (VD: ['Tin học', 'Công nghệ', 'Toán', 'Tiếng Việt', ...])
  weekAccessConfig?: WeekAccessConfig; // Cài đặt học sinh được làm bài tuần nào
  teacherPasswordHash: string; // Default password 'cooanh2026'
  classes: SchoolClass[];
  students: Student[];
  lessons: WeeklyLesson[];
  submissions: QuizSubmission[];
  periodicEvaluations: PeriodicEvaluation[];
  auditLogs: AuditLog[];
  settings: {
    isClassGardenPublic: boolean;
    soundEnabled: boolean;
    passingScoreDefault: number;
    weekAccessConfig?: WeekAccessConfig;
  };
}
