import React, { useState } from 'react';
import { SchoolClass, Student, WeeklyLesson, QuizSubmission, PeriodicEvaluation, Grade, Subject } from '../../types';
import {
  Download,
  Save,
  CheckCircle2,
  Award,
  Trash2,
  Sparkles,
  Wand2,
  Check,
  ChevronDown,
  AlertTriangle,
  FileSpreadsheet,
  X,
  HelpCircle,
  Zap,
} from 'lucide-react';

interface PeriodicEvaluationTabProps {
  classes: SchoolClass[];
  students: Student[];
  lessons: WeeklyLesson[];
  submissions: QuizSubmission[];
  periodicEvaluations: PeriodicEvaluation[];
  academicYears: string[];
  currentAcademicYear: string;
  subjects?: string[];
  onSavePeriodicEvaluation: (record: PeriodicEvaluation) => void;
  onDeletePeriodicEvaluation?: (evalId: string, studentName?: string) => void;
  onBatchSavePeriodicEvaluations?: (records: PeriodicEvaluation[]) => void;
  onBatchDeletePeriodicEvaluations?: (evalIds: string[]) => void;
  onAddAcademicYear: (year: string) => void;
}

// =========================================================================
// STANDARD PRIMARY SCHOOL COMMENTS (THÔNG TƯ 27/2020/TT-BGDĐT)
// =========================================================================
const SAMPLE_COMMENTS: Record<Subject, Record<'T' | 'H' | 'C', string[]>> = {
  'Tin học': {
    T: [
      'Em chăm chỉ, thao tác máy tính nhanh nhẹn, hoàn thành tốt các bài tập và biết vận dụng kiến thức tin học.',
      'Nắm vững kiến thức, sử dụng chuột và bàn phím thành thạo, hào hứng tham gia các hoạt động học tập.',
      'Em tiếp thu bài nhanh, thao tác trên máy tính khéo léo, tự giác hoàn thành tốt mọi nhiệm vụ học tập.',
      'Thao tác máy tính tốt, trả lời chính xác các bài trắc nghiệm và thực hành, có tinh thần tương trợ bạn bè.',
      'Tư duy nhanh nhẹn, sử dụng thành thạo phần mềm học tập, đạt kết quả cao trong các tuần kiểm tra.',
    ],
    H: [
      'Em hoàn thành tốt các nội dung học tập môn Tin học, cần rèn luyện thêm kỹ năng gõ bàn phím nhanh hơn.',
      'Em nắm được bài, biết thao tác cơ bản trên máy tính, cần tự tin hơn khi thực hành và làm bài tập.',
      'Hoàn thành đủ các bài kiểm tra theo kế hoạch, cần chú ý luyện tập thao tác chuột chuẩn xác hơn.',
      'Em chăm chỉ, có tiến bộ trong học tập, cần tích cực phát biểu và thường xuyên ôn luyện các bài tập.',
      'Hiểu bài và hoàn thành bài tập, cần rèn luyện thêm thói quen cẩn thận khi chọn phương án trả lời.',
    ],
    C: [
      'Em cần cố gắng hơn, chú ý lắng nghe cô hướng dẫn và luyện tập thêm thao tác máy tính cơ bản.',
      'Em cần tích cực hoàn thành các bài học còn thiếu, cần sự hỗ trợ thêm của cô và bạn để thao tác tốt hơn.',
      'Em cần rèn luyện thêm kỹ năng sử dụng chuột và bàn phím, cố gắng làm đủ các bài tập định kì.',
      'Cần tập trung hơn trong giờ học, tích cực ôn tập kiến thức các tuần trước để bắt kịp các bạn.',
    ],
  },
  'Công nghệ': {
    T: [
      'Em hiểu bài nhanh, nhận biết tốt các sản phẩm công nghệ trong đời sống và hoàn thành xuất sắc bài tập.',
      'Em tích cực tham gia xây dựng bài, có ý thức giữ gìn an toàn khi sử dụng đồ dùng công nghệ trong gia đình.',
      'Hoàn thành tốt các nhiệm vụ học tập, biết liên hệ kiến thức công nghệ vào thực tế hàng ngày.',
      'Em chăm chỉ, sáng tạo và có thói quen sử dụng thiết bị công nghệ tiết kiệm, an toàn.',
    ],
    H: [
      'Em hoàn thành nội dung môn học, biết liên hệ kiến thức công nghệ vào thực tế, cần tích cực phát biểu hơn.',
      'Em nắm được các kiến thức cơ bản về sản phẩm công nghệ, cần chú ý ôn tập đều đặn các tuần.',
      'Em có tiến bộ trong học tập, hoàn thành đủ bài làm, cần rèn luyện tính cẩn thận hơn khi làm bài.',
      'Nắm được nội dung bài học, cần tự tin chia sẻ ý kiến với các bạn trong lớp.',
    ],
    C: [
      'Em cần chú ý lắng nghe giảng và hoàn thành đầy đủ các bài tập môn Công nghệ được giao.',
      'Em cần ôn tập lại kiến thức các tuần trước, cần cố gắng hơn trong các tiết học tiếp theo.',
      'Cần tích cực hơn trong giờ học, cố gắng hoàn thành các nhiệm vụ học tập theo kế hoạch.',
    ],
  },
};

/**
 * Automatically determine periodic evaluation rating (T / H / C) from average score:
 * - Điểm TB >= 8.0 -> T (Hoàn thành tốt)
 * - Điểm TB từ 5.0 đến 7.9 -> H (Hoàn thành)
 * - Điểm TB < 5.0 -> C (Chưa hoàn thành)
 */
export function calculateAutoRating(avgScore: number | string): 'T' | 'H' | 'C' {
  const score = typeof avgScore === 'string' ? parseFloat(avgScore) : avgScore;
  if (isNaN(score)) return 'C';
  if (score >= 8.0) return 'T';
  if (score >= 5.0) return 'H';
  return 'C';
}

/**
 * Generates an automatic, personalized comment based on student performance
 */
function generateSmartComment(
  studentName: string,
  stats: { completedCount: number; missingCount: number; avgScore: string; passedCount: number },
  rating: 'T' | 'H' | 'C',
  subject: Subject
): string {
  const avg = parseFloat(stats.avgScore);
  const options = (SAMPLE_COMMENTS[subject] || SAMPLE_COMMENTS['Tin học'])[rating];

  // Specific high performer
  if (rating === 'T') {
    if (avg >= 9.5 && stats.missingCount === 0) {
      return `${studentName} hoàn thành xuất sắc mọi bài kiểm tra (ĐTB: ${stats.avgScore}), thao tác máy tính thành thạo và rất tích cực.`;
    }
    if (stats.missingCount === 0) {
      return `${studentName} hoàn thành tốt 100% bài học môn ${subject}, nắm vững kiến thức và chăm chỉ rèn luyện.`;
    }
    return options[Math.floor(Math.random() * options.length)];
  }

  // Completer
  if (rating === 'H') {
    if (stats.missingCount > 0) {
      return `${studentName} nắm được kiến thức cơ bản, cần chú ý hoàn thành nốt các bài tập còn thiếu để tiến bộ hơn.`;
    }
    if (avg < 7.0) {
      return `${studentName} đạt yêu cầu môn học, cần rèn luyện thêm kỹ năng và đọc kĩ đề bài khi làm bài tập.`;
    }
    return options[Math.floor(Math.random() * options.length)];
  }

  // Needs support
  if (stats.missingCount > 2) {
    return `${studentName} chưa hoàn thành đủ số bài học (${stats.missingCount} bài chưa làm), cần sự hỗ trợ của cô và gia đình để bù bài.`;
  }
  return options[Math.floor(Math.random() * options.length)];
}

export const PeriodicEvaluationTab: React.FC<PeriodicEvaluationTabProps> = ({
  classes,
  students,
  lessons,
  submissions,
  periodicEvaluations,
  academicYears,
  currentAcademicYear,
  subjects = ['Tin học', 'Công nghệ'],
  onSavePeriodicEvaluation,
  onDeletePeriodicEvaluation,
  onBatchSavePeriodicEvaluations,
  onBatchDeletePeriodicEvaluations,
  onAddAcademicYear,
}) => {
  const [selectedYear, setSelectedYear] = useState(currentAcademicYear || '2025-2026');
  const [showAddYearModal, setShowAddYearModal] = useState(false);
  const [newYearInput, setNewYearInput] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<Grade>(3);
  const [selectedClassId, setSelectedClassId] = useState<string>(
    classes.find(c => c.grade === 3)?.id || classes[0]?.id || ''
  );
  const [selectedSubject, setSelectedSubject] = useState<Subject>(subjects[0] || 'Tin học');
  const [selectedPeriod, setSelectedPeriod] = useState<'giua_hk1' | 'cuoi_hk1' | 'giua_hk2' | 'cuoi_hk2'>('giua_hk1');

  // Editing state for table rows: studentId -> { rating, comment }
  const [ratingsState, setRatingsState] = useState<Record<string, { rating: 'T' | 'H' | 'C'; comment: string }>>({});

  // Active quick suggestion popup
  const [activeSuggestionStudentId, setActiveSuggestionStudentId] = useState<string | null>(null);

  // Delete confirm modal
  const [deleteTarget, setDeleteTarget] = useState<{ evalId: string; studentName: string } | null>(null);
  const [showClearClassModal, setShowClearClassModal] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Weeks range corresponding to period
  const periodWeekRanges: Record<string, { start: number; end: number; name: string }> = {
    giua_hk1: { start: 1, end: 9, name: 'Giữa Học kì I (Tuần 1 - 9)' },
    cuoi_hk1: { start: 1, end: 18, name: 'Cuối Học kì I (Tuần 1 - 18)' },
    giua_hk2: { start: 19, end: 27, name: 'Giữa Học kì II (Tuần 19 - 27)' },
    cuoi_hk2: { start: 28, end: 35, name: 'Cuối Học kì II (Tuần 28 - 35)' },
  };

  const currentRange = periodWeekRanges[selectedPeriod];
  const targetClass = classes.find(c => c.id === selectedClassId);
  const classStudents = students.filter(s => s.classId === selectedClassId);

  // Lessons within the selected period range
  const periodLessons = lessons.filter(
    l => l.grade === selectedGrade && l.subject === selectedSubject && l.week >= currentRange.start && l.week <= currentRange.end
  );

  const getStudentStats = (studentId: string) => {
    const studentSubs = submissions.filter(
      s => s.studentId === studentId && s.subject === selectedSubject && s.week >= currentRange.start && s.week <= currentRange.end
    );

    const completedCount = studentSubs.length;
    const missingCount = Math.max(0, periodLessons.length - completedCount);
    const passedCount = studentSubs.filter(s => s.isPassed && !s.isExcused).length;
    const failedCount = studentSubs.filter(s => !s.isPassed && !s.isExcused).length;
    const avgScore = completedCount > 0
      ? (studentSubs.reduce((sum, s) => sum + s.score, 0) / completedCount).toFixed(1)
      : '0.0';
    const autoRating = calculateAutoRating(avgScore);

    // Existing saved evaluation if any
    const existing = periodicEvaluations.find(
      pe => pe.studentId === studentId && pe.period === selectedPeriod && pe.subject === selectedSubject && pe.academicYear === selectedYear
    );

    return {
      completedCount,
      missingCount,
      passedCount,
      failedCount,
      avgScore,
      autoRating,
      existingId: existing?.id,
      existingRating: existing?.rating || autoRating,
      existingComment: existing?.teacherComment || '',
      isSaved: !!existing,
    };
  };

  const handleUpdateRating = (studentId: string, rating: 'T' | 'H' | 'C') => {
    const stats = getStudentStats(studentId);
    const prev = ratingsState[studentId] || { rating: stats.existingRating, comment: stats.existingComment };
    setRatingsState({
      ...ratingsState,
      [studentId]: { ...prev, rating },
    });
  };

  const handleUpdateComment = (studentId: string, comment: string) => {
    const stats = getStudentStats(studentId);
    const prev = ratingsState[studentId] || { rating: stats.existingRating, comment: stats.existingComment };
    setRatingsState({
      ...ratingsState,
      [studentId]: { ...prev, comment },
    });
  };

  // 1. Single Save
  const handleSaveStudentEval = (st: Student) => {
    const stats = getStudentStats(st.id);
    const current = ratingsState[st.id] || {
      rating: stats.existingRating,
      comment: stats.existingComment,
    };

    const record: PeriodicEvaluation = {
      id: stats.existingId || `pe_${st.id}_${selectedPeriod}_${selectedSubject}_${Date.now()}`,
      studentId: st.id,
      studentName: st.name,
      classId: st.classId,
      className: targetClass?.name || '',
      grade: st.grade,
      academicYear: selectedYear,
      subject: selectedSubject,
      period: selectedPeriod,
      rating: current.rating,
      teacherComment: current.comment.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    onSavePeriodicEvaluation(record);
    triggerToast(`Đã lưu đánh giá học sinh ${st.name}`);
  };

  // 2. Single Delete
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;

    if (onDeletePeriodicEvaluation) {
      onDeletePeriodicEvaluation(deleteTarget.evalId, deleteTarget.studentName);
    }

    // Reset local editing state for that student
    setRatingsState(prev => {
      const copy = { ...prev };
      delete copy[deleteTarget.evalId];
      return copy;
    });

    triggerToast(`Đã xóa đánh giá của ${deleteTarget.studentName}`);
    setDeleteTarget(null);
  };

  // 3. Clear/Reset row locally if not saved yet
  const handleClearDraft = (studentId: string, studentName: string) => {
    setRatingsState(prev => ({
      ...prev,
      [studentId]: { rating: 'H', comment: '' },
    }));
    triggerToast(`Đã xóa nhận xét của ${studentName}`);
  };

  // 4. Auto-generate comments and ratings for the entire class according to score thresholds
  const handleAutoGenerateClassComments = () => {
    const newRatings: Record<string, { rating: 'T' | 'H' | 'C'; comment: string }> = { ...ratingsState };

    classStudents.forEach(st => {
      const stats = getStudentStats(st.id);
      // Auto rating according to rule: >= 8.0: T, 5.0 - 7.9: H, < 5.0: C
      const autoRating = stats.autoRating;
      const comment = generateSmartComment(st.name, stats, autoRating, selectedSubject);

      newRatings[st.id] = {
        rating: autoRating,
        comment,
      };
    });

    setRatingsState(newRatings);
    triggerToast(`Đã tự động đánh giá T/H/C và tạo nhận xét cho ${classStudents.length} học sinh (≥8.0: T, 5.0-7.9: H, <5.0: C)`);
  };

  // 4b. Auto-apply only ratings (T/H/C) based on average score without overwriting existing manual comments
  const handleAutoApplyRatingsOnly = () => {
    const newRatings: Record<string, { rating: 'T' | 'H' | 'C'; comment: string }> = { ...ratingsState };

    classStudents.forEach(st => {
      const stats = getStudentStats(st.id);
      const autoRating = stats.autoRating;
      const prevComment = newRatings[st.id]?.comment ?? stats.existingComment ?? '';

      newRatings[st.id] = {
        rating: autoRating,
        comment: prevComment || generateSmartComment(st.name, stats, autoRating, selectedSubject),
      };
    });

    setRatingsState(newRatings);
    triggerToast(`Đã tự động xếp loại T/H/C cho ${classStudents.length} học sinh: ĐTB ≥ 8.0 (T), 5.0 - 7.9 (H), < 5.0 (C)`);
  };

  // 5. Save all evaluations for the whole class
  const handleSaveAllClassEvaluations = () => {
    const records: PeriodicEvaluation[] = classStudents.map(st => {
      const stats = getStudentStats(st.id);
      const current = ratingsState[st.id] || {
        rating: stats.existingRating,
        comment: stats.existingComment,
      };

      return {
        id: stats.existingId || `pe_${st.id}_${selectedPeriod}_${selectedSubject}_${Date.now()}`,
        studentId: st.id,
        studentName: st.name,
        classId: st.classId,
        className: targetClass?.name || '',
        grade: st.grade,
        academicYear: selectedYear,
        subject: selectedSubject,
        period: selectedPeriod,
        rating: current.rating,
        teacherComment: (current.comment || '').trim(),
        updatedAt: new Date().toISOString().slice(0, 10),
      };
    });

    if (onBatchSavePeriodicEvaluations) {
      onBatchSavePeriodicEvaluations(records);
    } else {
      records.forEach(r => onSavePeriodicEvaluation(r));
    }

    triggerToast(`Đã lưu toàn bộ đánh giá của lớp ${targetClass?.name}!`);
  };

  // 6. Delete all evaluations for the whole class in this period
  const handleConfirmClearClass = () => {
    const existingIds = classStudents
      .map(st => getStudentStats(st.id).existingId)
      .filter((id): id is string => Boolean(id));

    if (existingIds.length > 0 && onBatchDeletePeriodicEvaluations) {
      onBatchDeletePeriodicEvaluations(existingIds);
    }

    setRatingsState({});
    setShowClearClassModal(false);
    triggerToast(`Đã xóa toàn bộ ${existingIds.length} bản ghi đánh giá của lớp`);
  };

  // 7. CSV Export
  const handleExportPeriodicCSV = () => {
    const headers = [
      'STT',
      'Họ và tên',
      'Lớp',
      'Khối',
      'Môn học',
      'Kỳ đánh giá',
      'Số bài giao',
      'Số bài hoàn thành',
      'Số bài chưa làm',
      'Số tuần đạt',
      'Số tuần chưa đạt',
      'Điểm TB trắc nghiệm',
      'Mức đánh giá định kì (T/H/C)',
      'Nhận xét của giáo viên',
    ];

    const rows = classStudents.map((st, idx) => {
      const stats = getStudentStats(st.id);
      const evalState = ratingsState[st.id] || { rating: stats.existingRating, comment: stats.existingComment };

      return [
        (idx + 1).toString(),
        `"${st.name.replace(/"/g, '""')}"`,
        `"${targetClass?.name || ''}"`,
        `Khối ${st.grade}`,
        `"${selectedSubject}"`,
        `"${currentRange.name}"`,
        periodLessons.length.toString(),
        stats.completedCount.toString(),
        stats.missingCount.toString(),
        stats.passedCount.toString(),
        stats.failedCount.toString(),
        stats.avgScore,
        evalState.rating,
        `"${evalState.comment.replace(/"/g, '""')}"`,
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TongHopDanhGia_${targetClass?.name}_${selectedPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-6 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-18 right-6 z-50 bg-emerald-700 text-white px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-4 duration-200">
          <Check className="w-4 h-4 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Selection Control Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="font-semibold">Năm học:</span>
            <select
              value={selectedYear}
              onChange={e => setSelectedYear(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold cursor-pointer"
            >
              {academicYears.map(yr => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const last = academicYears[academicYears.length - 1];
                const parts = last?.match(/(\d{4})-(\d{4})/);
                if (parts) {
                  const y1 = parseInt(parts[1], 10) + 1;
                  const y2 = parseInt(parts[2], 10) + 1;
                  setNewYearInput(`${y1}-${y2}`);
                } else {
                  setNewYearInput('2026-2027');
                }
                setShowAddYearModal(true);
              }}
              className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold border border-emerald-200 cursor-pointer"
              title="Thêm năm học tiếp theo"
            >
              + Thêm năm học
            </button>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Khối:</span>
            <select
              value={selectedGrade}
              onChange={e => {
                const g = parseInt(e.target.value, 10) as Grade;
                setSelectedGrade(g);
                const first = classes.find(c => c.grade === g);
                if (first) setSelectedClassId(first.id);
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold cursor-pointer"
            >
              <option value={1}>Khối 1</option>
              <option value={2}>Khối 2</option>
              <option value={3}>Khối 3</option>
              <option value={4}>Khối 4</option>
              <option value={5}>Khối 5</option>
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Lớp:</span>
            <select
              value={selectedClassId}
              onChange={e => setSelectedClassId(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold cursor-pointer"
            >
              {classes
                .filter(c => c.grade === selectedGrade)
                .map(c => (
                  <option key={c.id} value={c.id}>
                    Lớp {c.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Môn học:</span>
            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value as Subject)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold cursor-pointer"
            >
              {subjects.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Kỳ đánh giá:</span>
            <select
              value={selectedPeriod}
              onChange={e => setSelectedPeriod(e.target.value as 'giua_hk1' | 'cuoi_hk1' | 'giua_hk2' | 'cuoi_hk2')}
              className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl px-2.5 py-1 text-xs font-bold cursor-pointer"
            >
              <option value="giua_hk1">Giữa Học kì I (Tuần 1 - 9)</option>
              <option value="cuoi_hk1">Cuối Học kì I (Tuần 1 - 18)</option>
              <option value="giua_hk2">Giữa Học kì II (Tuần 19 - 27)</option>
              <option value="cuoi_hk2">Cuối Học kì II (Tuần 28 - 35)</option>
            </select>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Auto Rate T/H/C based on score */}
          <button
            onClick={handleAutoApplyRatingsOnly}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 active:scale-98 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer hover:scale-102"
            title="Tự động xếp loại mức T (ĐTB ≥ 8.0), H (5.0 - 7.9), C (< 5.0) cho cả lớp"
          >
            <Zap className="w-3.5 h-3.5 fill-yellow-200 text-yellow-100" />
            <span>⚡ Tự động xếp loại T/H/C</span>
          </button>

          {/* Smart Auto Comment for Class */}
          <button
            onClick={handleAutoGenerateClassComments}
            className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer hover:scale-102 active:scale-98"
            title="Tự động tạo nhận xét sư phạm Thông tư 27 cho toàn bộ học sinh trong lớp"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>✨ Tự động nhận xét cả lớp</span>
          </button>

          {/* Save All */}
          <button
            onClick={handleSaveAllClassEvaluations}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer hover:scale-102 active:scale-98"
            title="Lưu toàn bộ đánh giá của lớp lên hệ thống và đám mây"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Lưu tất cả</span>
          </button>

          {/* Delete All for this period */}
          <button
            onClick={() => setShowClearClassModal(true)}
            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Xóa toàn bộ đánh giá của lớp trong kỳ này để làm lại"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span className="hidden sm:inline">Xóa đợt này</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportPeriodicCSV}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Xuất bảng đánh giá ra file Excel / CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Xuất CSV</span>
          </button>
        </div>
      </div>

      {/* Regulation Guidance Card */}
      <div className="bg-amber-50/60 p-3.5 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
        <Award className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div className="leading-relaxed flex-1">
          <strong>Quy tắc tự động xếp loại định kì (Thông tư 27/2020/TT-BGDĐT) theo Điểm trung bình: </strong>
          <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md ml-1">
            ĐTB ≥ 8.0: Mức T (Hoàn thành tốt)
          </span>
          <span className="inline-flex items-center gap-1 bg-sky-100 text-sky-800 font-bold px-2 py-0.5 rounded-md ml-1">
            ĐTB 5.0 - 7.9: Mức H (Hoàn thành)
          </span>
          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-md ml-1">
            ĐTB &lt; 5.0: Mức C (Chưa hoàn thành)
          </span>
          <div className="mt-1 text-slate-600">
            Hệ thống tự động áp dụng quy tắc này tại tất cả các mốc (Giữa HK1, Cuối HK1, Giữa HK2, Cuối HK2). Cô giáo có thể nhấn <strong>"⚡ Tự động xếp loại T/H/C"</strong> để xếp loại tức thì hoặc <strong>"✨ Tự động nhận xét cả lớp"</strong> để điền cả mức và lời nhận xét sư phạm.
          </div>
        </div>
      </div>

      {/* Main Aggregation Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-slate-800 text-sm">
              Bảng tổng hợp đánh giá Lớp {targetClass?.name} • {currentRange.name} • Môn {selectedSubject}
            </h3>
          </div>
          <span className="text-slate-400 font-mono text-[11px]">
            Số bài đã giao trong kì: <strong className="text-slate-700">{periodLessons.length} bài</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3 text-center w-10">STT</th>
                <th className="py-2.5 px-3 min-w-[130px]">Họ và tên</th>
                <th className="py-2.5 px-2 text-center" title="Số bài hoàn thành">Đã làm</th>
                <th className="py-2.5 px-2 text-center" title="Số bài chưa làm">Chưa làm</th>
                <th className="py-2.5 px-2 text-center" title="Số bài đạt chuẩn">Đạt</th>
                <th className="py-2.5 px-2 text-center" title="Số bài chưa đạt">Chưa đạt</th>
                <th className="py-2.5 px-2 text-center font-bold">Điểm TB</th>
                <th className="py-2.5 px-3 text-center w-40">
                  <div>Mức đánh giá (T / H / C)</div>
                  <div className="text-[10px] font-normal text-emerald-800">≥8: T | 5-7.9: H | &lt;5: C</div>
                </th>
                <th className="py-2.5 px-3 min-w-[280px]">Nhận xét định tính sư phạm (Thông tư 27)</th>
                <th className="py-2.5 px-3 text-center w-20">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {classStudents.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    Chưa có học sinh nào trong lớp {targetClass?.name}.
                  </td>
                </tr>
              ) : (
                classStudents.map((st, index) => {
                  const stats = getStudentStats(st.id);
                  const current = ratingsState[st.id] || {
                    rating: stats.existingRating,
                    comment: stats.existingComment,
                  };
                  const hasSaved = stats.isSaved;
                  const isSuggestionOpen = activeSuggestionStudentId === st.id;

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3 text-center font-mono text-slate-400">{index + 1}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <span>{st.name}</span>
                          {hasSaved && (
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                              title="Đã lưu đánh giá trên hệ thống"
                            />
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono font-bold text-emerald-600">
                        {stats.completedCount}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-slate-400">
                        {stats.missingCount}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-emerald-700">
                        {stats.passedCount}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-amber-700">
                        {stats.failedCount}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-800">
                        {stats.avgScore}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <div className="inline-flex gap-1 p-0.5 bg-slate-100 rounded-lg">
                          {(['T', 'H', 'C'] as const).map(rate => (
                            <button
                              key={rate}
                              onClick={() => handleUpdateRating(st.id, rate)}
                              className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                                current.rating === rate
                                  ? rate === 'T'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : rate === 'H'
                                    ? 'bg-sky-600 text-white shadow-xs'
                                    : 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                              title={
                                rate === 'T'
                                  ? 'Hoàn thành tốt (ĐTB ≥ 8.0)'
                                  : rate === 'H'
                                  ? 'Hoàn thành (ĐTB 5.0 - 7.9)'
                                  : 'Chưa hoàn thành (ĐTB < 5.0)'
                              }
                            >
                              {rate}
                            </button>
                          ))}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-1 font-medium">
                          Tự động: <span className={`font-black ${
                            stats.autoRating === 'T' ? 'text-emerald-700' : stats.autoRating === 'H' ? 'text-sky-700' : 'text-rose-600'
                          }`}>{stats.autoRating}</span>
                        </div>
                      </td>

                      {/* Comment Input with Quick Suggestions */}
                      <td className="py-2.5 px-3 relative">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={current.comment}
                            onChange={e => handleUpdateComment(st.id, e.target.value)}
                            placeholder="Ghi nhận xét hoặc bấm nút gợi ý bên cạnh..."
                            className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500 focus:bg-white"
                          />

                          {/* Quick Suggestion Trigger Button */}
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveSuggestionStudentId(isSuggestionOpen ? null : st.id)
                              }
                              className={`p-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                                isSuggestionOpen
                                  ? 'bg-purple-100 text-purple-800 border-purple-300'
                                  : 'bg-slate-100 hover:bg-purple-50 text-slate-600 hover:text-purple-700 border-slate-200'
                              }`}
                              title="Chọn nhận xét mẫu theo Thông tư 27"
                            >
                              <Wand2 className="w-3.5 h-3.5 text-purple-600" />
                              <span className="text-[11px] font-bold hidden md:inline">Gợi ý</span>
                            </button>

                            {/* Suggestion Popover */}
                            {isSuggestionOpen && (
                              <div className="absolute right-0 top-full mt-1.5 z-40 bg-white rounded-2xl shadow-xl border border-purple-100 p-3 w-80 max-h-64 overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
                                <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                                  <span className="text-[11px] font-bold text-purple-900 flex items-center gap-1">
                                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                                    Mẫu nhận xét mức [{current.rating}] - {selectedSubject}
                                  </span>
                                  <button
                                    onClick={() => setActiveSuggestionStudentId(null)}
                                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="space-y-1.5">
                                  {SAMPLE_COMMENTS[selectedSubject][current.rating].map((sample, sIdx) => (
                                    <button
                                      key={sIdx}
                                      type="button"
                                      onClick={() => {
                                        handleUpdateComment(st.id, sample);
                                        setActiveSuggestionStudentId(null);
                                      }}
                                      className="w-full text-left p-2 rounded-xl text-[11px] text-slate-700 hover:bg-purple-50 hover:text-purple-900 transition-colors leading-relaxed block border border-transparent hover:border-purple-200 cursor-pointer"
                                    >
                                      • {sample}
                                    </button>
                                  ))}

                                  {/* Smart auto personalized comment for this specific student */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const smart = generateSmartComment(st.name, stats, current.rating, selectedSubject);
                                      handleUpdateComment(st.id, smart);
                                      setActiveSuggestionStudentId(null);
                                    }}
                                    className="w-full text-left p-2 rounded-xl text-[11px] text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 font-semibold transition-colors leading-relaxed block border border-indigo-200 cursor-pointer"
                                  >
                                    ✨ Tự động theo điểm ({st.name}: {stats.avgScore}đ, làm {stats.completedCount} bài)
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Action buttons: Save & Delete */}
                      <td className="py-2.5 px-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {/* Save Button */}
                          <button
                            onClick={() => handleSaveStudentEval(st)}
                            className="p-1.5 text-emerald-700 hover:text-emerald-900 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="Lưu đánh giá cho học sinh này"
                          >
                            <Save className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete Button */}
                          {hasSaved && stats.existingId ? (
                            <button
                              onClick={() =>
                                setDeleteTarget({
                                  evalId: stats.existingId!,
                                  studentName: st.name,
                                })
                              }
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="Xóa đánh giá này khỏi hệ thống"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleClearDraft(st.id, st.name)}
                              disabled={!current.comment}
                              className={`p-1.5 rounded-lg transition-colors ${
                                current.comment
                                  ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                                  : 'text-slate-200 cursor-not-allowed'
                              }`}
                              title="Xóa nội dung nháp"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================================================================= */}
      {/* CONFIRM SINGLE DELETE MODAL                                       */}
      {/* ================================================================= */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Xóa Đánh Giá Định Kì</h3>
                <p className="text-xs text-slate-500">Học sinh: {deleteTarget.studentName}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Cô có chắc chắn muốn xóa bản ghi đánh giá định kì kỳ <strong>{currentRange.name}</strong> môn{' '}
              <strong>{selectedSubject}</strong> của học sinh <strong>{deleteTarget.studentName}</strong> không? Bản ghi trên đám mây sẽ được xóa bỏ.
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* CONFIRM CLEAR CLASS MODAL                                         */}
      {/* ================================================================= */}
      {showClearClassModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Xóa Toàn Bộ Đánh Giá Của Lớp</h3>
                <p className="text-xs text-slate-500">
                  Lớp {targetClass?.name} • {currentRange.name}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              Thao tác này sẽ xóa toàn bộ các đánh giá định kì đã lưu của lớp <strong>{targetClass?.name}</strong> cho kỳ{' '}
              <strong>{currentRange.name}</strong> môn <strong>{selectedSubject}</strong>. Cô giáo có chắc muốn thực hiện không?
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowClearClassModal(false)}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmClearClass}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Xóa tất cả đợt này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADD ACADEMIC YEAR MODAL                                           */}
      {/* ================================================================= */}
      {showAddYearModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-slate-800 mb-2">Thêm Năm Học Mới</h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              Nhập năm học mới để phục vụ theo dõi đánh giá học sinh cho các niên khóa tiếp theo.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Năm học (VD: 2026-2027, 2027-2028):
                </label>
                <input
                  type="text"
                  value={newYearInput}
                  onChange={e => setNewYearInput(e.target.value)}
                  placeholder="2026-2027"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500"
                  autoFocus
                />
              </div>

              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Gợi ý năm tiếp theo:</span>
                <div className="flex flex-wrap gap-1">
                  {['2026-2027', '2027-2028', '2028-2029', '2029-2030'].map(yr => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setNewYearInput(yr)}
                      className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-[11px] font-semibold text-slate-600 cursor-pointer"
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddYearModal(false)}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  const trimmed = newYearInput.trim();
                  if (!trimmed) return;
                  onAddAcademicYear(trimmed);
                  setSelectedYear(trimmed);
                  setShowAddYearModal(false);
                }}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Lưu năm học
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
