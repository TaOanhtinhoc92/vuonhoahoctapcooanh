import { AppState, QuizSubmission, Student } from '../types';
import { getInitialAppState } from './sampleData';

const STORAGE_KEY = 'vuon_hoa_chi_lang_data_v1';

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialAppState();
      saveAppState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    // Ensure all top-level keys exist in case of version changes
    if (!parsed.classes || !parsed.students || !parsed.lessons) {
      const initial = getInitialAppState();
      saveAppState(initial);
      return initial;
    }
    if (!parsed.academicYears || !Array.isArray(parsed.academicYears)) {
      parsed.academicYears = ['2024-2025', '2025-2026', '2026-2027', '2027-2028'];
      if (!parsed.academicYear) parsed.academicYear = '2025-2026';
    }
    if (!parsed.subjects || !Array.isArray(parsed.subjects) || parsed.subjects.length === 0) {
      parsed.subjects = ['Tin học', 'Công nghệ'];
    }
    if (!parsed.weekAccessConfig) {
      parsed.weekAccessConfig = {
        mode: 'all',
        currentActiveWeek: 1,
        allowedWeeksByGrade: {
          1: Array.from({ length: 35 }, (_, i) => i + 1),
          2: Array.from({ length: 35 }, (_, i) => i + 1),
          3: Array.from({ length: 35 }, (_, i) => i + 1),
          4: Array.from({ length: 35 }, (_, i) => i + 1),
          5: Array.from({ length: 35 }, (_, i) => i + 1),
        },
        customAllowedWeeks: Array.from({ length: 35 }, (_, i) => i + 1),
        lockMessage: 'Cô giáo chưa mở bài kiểm tra cho tuần này. Em hãy làm đúng bài tuần cô đã dặn nhé!',
      };
    }
    return parsed as AppState;
  } catch (err) {
    console.error('Error loading app state from localStorage:', err);
    return getInitialAppState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Error saving app state to localStorage:', err);
  }
}

// In-progress quiz storage
export function saveQuizProgress(studentId: string, lessonId: string, answers: Record<string, number>): void {
  try {
    localStorage.setItem(`quiz_prog_${studentId}_${lessonId}`, JSON.stringify(answers));
  } catch {
    // ignore
  }
}

export function loadQuizProgress(studentId: string, lessonId: string): Record<string, number> | null {
  try {
    const raw = localStorage.getItem(`quiz_prog_${studentId}_${lessonId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearQuizProgress(studentId: string, lessonId: string): void {
  try {
    localStorage.removeItem(`quiz_prog_${studentId}_${lessonId}`);
  } catch {
    // ignore
  }
}

// Backup JSON file export
export function exportBackupJSON(state: AppState): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
  const downloadAnchor = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `SaoLuu_VuonHoaHocTap_${dateStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

// Export results to Excel-compatible CSV with UTF-8 BOM
export function exportResultsCSV(submissions: QuizSubmission[]): void {
  const headers = [
    'STT',
    'Họ và tên',
    'Lớp',
    'Khối',
    'Tuần',
    'Môn học',
    'Tên bài học',
    'Điểm số',
    'Kết quả',
    'Trạng thái hoa',
    'Ngày nộp bài',
    'Nhận xét của giáo viên',
    'Ghi chú đánh giá',
  ];

  const stageNames: Record<number, string> = {
    1: 'Hạt giống',
    2: 'Mầm non',
    3: 'Cây con',
    4: 'Cây lớn dần',
    5: 'Có nụ',
    6: 'Hoa nở',
    7: 'Hoa nở rực rỡ',
    8: 'Cần chăm sóc (Héo)',
  };

  const rows = submissions.map((sub, idx) => [
    (idx + 1).toString(),
    `"${sub.studentName.replace(/"/g, '""')}"`,
    `"${sub.className}"`,
    `Khối ${sub.grade}`,
    `Tuần ${sub.week}`,
    `"${sub.subject}"`,
    `"${sub.lessonTitle.replace(/"/g, '""')}"`,
    sub.score.toFixed(1),
    sub.isExcused ? 'Miễn bài' : sub.isPassed ? 'Đạt' : 'Chưa đạt',
    stageNames[sub.flowerStageResult] || 'Bình thường',
    `"${sub.submittedAt}"`,
    `"${(sub.teacherNote || '').replace(/"/g, '""')}"`,
    `"${(sub.teacherEvaluationTag || '').replace(/"/g, '""')}"`,
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `KetQua_VuonHoaHocTap_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// Parse imported CSV of students: "Họ và tên", "Lớp", "Khối"
export function parseStudentsCSV(csvText: string): Partial<Student>[] {
  const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];

  const students: Partial<Student>[] = [];
  // Skip header line
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
    if (cols.length >= 2) {
      const name = cols[0];
      const className = cols[1];
      const gradeStr = cols[2] ? cols[2].replace(/\D/g, '') : '';
      let grade = parseInt(gradeStr, 10);
      if (isNaN(grade) || grade < 1 || grade > 5) {
        // Infer from class name e.g. "3A1" -> grade 3
        const match = className.match(/^([1-5])/);
        grade = match ? parseInt(match[1], 10) : 3;
      }
      if (name) {
        students.push({
          name,
          classId: className, // will map to actual class ID
          grade: grade as 1 | 2 | 3 | 4 | 5,
        });
      }
    }
  }
  return students;
}
