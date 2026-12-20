import { WeeklyLesson, WeekAccessConfig, QuizSubmission } from '../types';

export const DEFAULT_SUBJECTS: string[] = ['Tin học', 'Công nghệ'];

export const PRESET_SUBJECT_SUGGESTIONS: string[] = [
  'Toán',
  'Tiếng Việt',
  'Tiếng Anh',
  'Khoa học',
  'Lịch sử & Địa lý',
  'Đạo đức',
  'Âm nhạc',
  'Mĩ thuật',
  'Giáo dục thể chất',
  'Hoạt động trải nghiệm',
];

export const DEFAULT_WEEK_ACCESS_CONFIG: WeekAccessConfig = {
  mode: 'all', // 'all' | 'current_only' | 'up_to_current' | 'custom'
  currentActiveWeek: 1,
  currentActiveWeekStartDate: '2026-11-01', // Mặc định mở đầu tuần (đã qua 3 ngày để kiểm tra thông báo nhắc nhở)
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

export interface WeekAccessStatus {
  isOpen: boolean;
  isCurrentActive: boolean;
  reason?: string;
  isPrerequisiteBlocked?: boolean;
  prerequisiteWeek?: number;
  prerequisiteScore?: number;
}

/**
 * Checks whether a given weekly lesson is currently unlocked for students to take quiz.
 * Enforces rule:
 * 1. General schedule lock (mode: current_only, up_to_current, custom, or isQuizLocked)
 * 2. Sequential mastery lock: If student has a submission in a prior week in the same subject/semester
 *    with score < 5, they MUST retake and score >= 5 before moving on to the next week!
 */
export function isLessonOpenForStudent(
  lesson: WeeklyLesson,
  config?: WeekAccessConfig,
  studentContext?: {
    studentId?: string;
    submissions?: QuizSubmission[];
    activeSemester?: 1 | 2;
  }
): WeekAccessStatus {
  // If lesson explicitly marked locked by teacher
  if (lesson.isQuizLocked) {
    return {
      isOpen: false,
      isCurrentActive: false,
      reason: 'Bài học tuần này đang được cô giáo tạm khóa.',
    };
  }

  // Check general schedule config first
  let scheduleOpen = true;
  let scheduleReason: string | undefined = undefined;
  const isCurrent = config?.currentActiveWeek === lesson.week;

  if (config && config.mode !== 'all') {
    if (config.mode === 'current_only') {
      scheduleOpen = lesson.week === config.currentActiveWeek;
      if (!scheduleOpen) {
        scheduleReason = `Cô giáo chỉ đang mở bài tập Tuần ${config.currentActiveWeek}. Bài tập Tuần ${lesson.week} chưa đến lượt làm nhé!`;
      }
    } else if (config.mode === 'up_to_current') {
      scheduleOpen = lesson.week <= config.currentActiveWeek;
      if (!scheduleOpen) {
        scheduleReason = `Lịch học hiện tại mới mở đến Tuần ${config.currentActiveWeek}. Bài tập Tuần ${lesson.week} chưa mở.`;
      }
    } else if (config.mode === 'custom') {
      const gradeAllowed = config.allowedWeeksByGrade?.[lesson.grade] ?? config.customAllowedWeeks ?? [];
      scheduleOpen = gradeAllowed.includes(lesson.week);
      if (!scheduleOpen) {
        scheduleReason = config.lockMessage || `Cô giáo chưa mở bài tập Tuần ${lesson.week} cho khối lớp của em.`;
      }
    }
  }

  if (!scheduleOpen) {
    return {
      isOpen: false,
      isCurrentActive: isCurrent,
      reason: scheduleReason,
    };
  }

  // Check Prerequisite Sequential Lock:
  // If student is attempting a lesson for Week > startWeekOfSemester:
  // Must check if any previous week in this semester has a failed score (< 5).
  // If so, student cannot do this week until they retake and achieve >= 5!
  if (studentContext && studentContext.studentId && studentContext.submissions) {
    const studentSubs = studentContext.submissions.filter(
      s => s.studentId === studentContext.studentId
    );

    const isHK2 = lesson.week >= 19;
    const startWeekOfSemester = isHK2 ? 19 : 1;

    // Check all previous weeks from startWeekOfSemester up to lesson.week - 1
    for (let prevW = startWeekOfSemester; prevW < lesson.week; prevW++) {
      const prevSub = studentSubs.find(
        s => s.week === prevW && s.subject === lesson.subject
      ) || studentSubs.find(s => s.week === prevW);

      if (prevSub) {
        // If student submitted the previous week and got under 5 (< 5)
        if (typeof prevSub.score === 'number' && prevSub.score < 5) {
          return {
            isOpen: false,
            isCurrentActive: isCurrent,
            isPrerequisiteBlocked: true,
            prerequisiteWeek: prevW,
            prerequisiteScore: prevSub.score,
            reason: `Em cần làm lại bài tập Tuần ${prevW} đạt từ 5 điểm trở lên mới được làm tiếp bài Tuần ${lesson.week}. Bài Tuần ${prevW} em đang đạt ${prevSub.score} điểm (dưới 5 điểm). Hãy ôn lại và làm lại bài Tuần ${prevW} nhé!`,
          };
        }
      }
    }
  }

  return {
    isOpen: true,
    isCurrentActive: isCurrent,
  };
}
