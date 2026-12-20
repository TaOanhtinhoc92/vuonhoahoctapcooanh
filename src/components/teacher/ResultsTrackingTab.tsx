import React, { useState } from 'react';
import { QuizSubmission, Student, SchoolClass, WeeklyLesson, TeacherEvaluationTag, FlowerStage, AuditLog } from '../../types';
import { exportResultsCSV } from '../../utils/storage';
import { FlowerPot } from '../FlowerPot';
import { calculateStudentFlowerProgress, STAGE_DESCRIPTIONS } from '../../utils/flowerProgress';
import { Download, Search, RotateCcw, MessageSquare, Check, X, FileText, CheckCircle2, AlertTriangle, Sparkles, AlertCircle } from 'lucide-react';

interface ResultsTrackingTabProps {
  submissions: QuizSubmission[];
  students: Student[];
  classes: SchoolClass[];
  lessons: WeeklyLesson[];
  subjects?: string[];
  onUpdateSubmission: (sub: QuizSubmission) => void;
  onReopenSubmission: (submissionId: string, reason: string) => void;
  onBatchReopenSubmissions?: (submissionIds: string[], reason: string) => void;
  onAddAuditLog: (action: string, details: string) => void;
}

export const ResultsTrackingTab: React.FC<ResultsTrackingTabProps> = ({
  submissions,
  students,
  classes,
  lessons,
  subjects = ['Tin học', 'Công nghệ'],
  onUpdateSubmission,
  onReopenSubmission,
  onBatchReopenSubmissions,
  onAddAuditLog,
}) => {
  // Filters
  const [gradeFilter, setGradeFilter] = useState<number>(0); // 0=all
  const [classFilter, setClassFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [weekFilter, setWeekFilter] = useState<number>(0); // 0=all
  const [statusFilter, setStatusFilter] = useState<string>('all'); // all, passed, failed, excused
  const [searchTerm, setSearchTerm] = useState('');

  // Modals
  const [editingSub, setEditingSub] = useState<QuizSubmission | null>(null);
  const [teacherNoteInput, setTeacherNoteInput] = useState('');
  const [selectedTag, setSelectedTag] = useState<TeacherEvaluationTag | undefined>(undefined);
  const [isExcusedInput, setIsExcusedInput] = useState(false);

  // Student Portfolio modal
  const [portfolioStudent, setPortfolioStudent] = useState<Student | null>(null);

  // Reopen single modal
  const [reopenSub, setReopenSub] = useState<QuizSubmission | null>(null);
  const [reopenReason, setReopenReason] = useState('');

  // Batch selection for Reopen / Retake
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>([]);
  const [showBatchReopenModal, setShowBatchReopenModal] = useState(false);
  const [batchReopenReason, setBatchReopenReason] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const reopenReasonPresets = [
    'Học sinh chưa đạt yêu cầu, cô đồng ý cho làm lại để cải thiện kết quả',
    'Sự cố kết nối mạng / thiết bị trong quá trình làm bài',
    'Giáo viên cho cơ hội làm lại bài để củng cố kiến thức',
    'Học sinh xin phép nộp lại bài do thao tác nhầm lẫn',
  ];

  const handleToggleSelectSub = (subId: string) => {
    setSelectedSubIds(prev =>
      prev.includes(subId) ? prev.filter(id => id !== subId) : [...prev, subId]
    );
  };

  const evaluationTagOptions: TeacherEvaluationTag[] = [
    'Hoàn thành tốt nhiệm vụ',
    'Hoàn thành nhiệm vụ',
    'Chưa hoàn thành nhiệm vụ',
    'Chủ động tham gia học tập',
    'Thực hành đúng thao tác',
    'Có tiến bộ',
    'Cần hỗ trợ thêm',
  ];

  const filteredSubmissions = submissions.filter(sub => {
    if (gradeFilter !== 0 && sub.grade !== gradeFilter) return false;
    if (classFilter !== 'all' && sub.classId !== classFilter) return false;
    if (subjectFilter !== 'all' && sub.subject !== subjectFilter) return false;
    if (weekFilter !== 0 && sub.week !== weekFilter) return false;
    if (statusFilter === 'under5' && (sub.score >= 5 || sub.isExcused)) return false;
    if (statusFilter === 'passed' && (!sub.isPassed || sub.isExcused)) return false;
    if (statusFilter === 'failed' && (sub.isPassed || sub.isExcused)) return false;
    if (statusFilter === 'excused' && !sub.isExcused) return false;
    if (searchTerm.trim() && !sub.studentName.toLowerCase().includes(searchTerm.toLowerCase().trim())) {
      return false;
    }
    return true;
  });

  const handleSelectAllFiltered = () => {
    if (filteredSubmissions.length === 0) return;
    const allFilteredIds = filteredSubmissions.map(s => s.id);
    const areAllSelected = allFilteredIds.every(id => selectedSubIds.includes(id));
    if (areAllSelected) {
      setSelectedSubIds(prev => prev.filter(id => !allFilteredIds.includes(id)));
    } else {
      setSelectedSubIds(prev => Array.from(new Set([...prev, ...allFilteredIds])));
    }
  };

  const handleSelectAllFailed = () => {
    const failedIds = filteredSubmissions
      .filter(s => !s.isPassed && !s.isExcused)
      .map(s => s.id);
    if (failedIds.length === 0) {
      triggerToast('Không có học sinh nào chưa đạt trong danh sách hiện tại');
      return;
    }
    setSelectedSubIds(prev => Array.from(new Set([...prev, ...failedIds])));
    triggerToast(`Đã chọn ${failedIds.length} bài chưa đạt để xác nhận làm lại`);
  };

  const handleOpenEdit = (sub: QuizSubmission) => {
    setEditingSub(sub);
    setTeacherNoteInput(sub.teacherNote || '');
    setSelectedTag(sub.teacherEvaluationTag);
    setIsExcusedInput(!!sub.isExcused);
  };

  const handleSaveEdit = () => {
    if (!editingSub) return;
    const updated: QuizSubmission = {
      ...editingSub,
      teacherNote: teacherNoteInput.trim(),
      teacherEvaluationTag: selectedTag,
      isExcused: isExcusedInput,
    };
    onUpdateSubmission(updated);
    onAddAuditLog(
      'Cập nhật nhận xét bài làm',
      `Giáo viên cập nhật đánh giá bài tuần ${updated.week} cho học sinh ${updated.studentName}`
    );
    setEditingSub(null);
  };

  const handleConfirmReopen = () => {
    if (!reopenSub) return;
    const reason = reopenReason.trim() || 'Giáo viên đồng ý xác nhận cho học sinh làm lại bài.';
    onReopenSubmission(reopenSub.id, reason);
    triggerToast(`Đã đồng ý xác nhận cho học sinh ${reopenSub.studentName} làm lại bài Tuần ${reopenSub.week}!`);
    setReopenSub(null);
    setReopenReason('');
  };

  const handleConfirmBatchReopen = () => {
    if (selectedSubIds.length === 0) return;
    const reason = batchReopenReason.trim() || 'Giáo viên đồng ý xác nhận cho học sinh làm lại bài đồng loạt.';
    if (onBatchReopenSubmissions) {
      onBatchReopenSubmissions(selectedSubIds, reason);
    } else {
      selectedSubIds.forEach(id => onReopenSubmission(id, reason));
    }
    triggerToast(`Đã đồng ý xác nhận cho ${selectedSubIds.length} học sinh làm lại bài thành công!`);
    setSelectedSubIds([]);
    setShowBatchReopenModal(false);
  };

  const stageLabels: Record<FlowerStage, string> = {
    1: 'GĐ 1: Hạt trong đất',
    2: 'GĐ 2: Mầm non nhú',
    3: 'GĐ 3: 2 lá mầm',
    4: 'GĐ 4: Cây con 4 lá',
    5: 'GĐ 5: Cây xanh tốt',
    6: 'GĐ 6: Tán lá sum suê',
    7: 'GĐ 7: Nhú búp hoa',
    8: 'GĐ 8: Búp đón nắng',
    9: 'GĐ 9: Nụ căng tròn',
    10: 'GĐ 10: Cánh hé mở',
    11: 'GĐ 11: Hoa nở dần',
    12: 'GĐ 12: Hoa nở rộ',
    13: 'GĐ 13: Bướm ghé thăm',
    14: 'GĐ 14: Rộn ràng ong bướm',
    15: 'GĐ 15: Hoa & quả ngọt',
  };

  const failedFilteredCount = filteredSubmissions.filter(s => !s.isPassed && !s.isExcused).length;
  const isAllFilteredSelected = filteredSubmissions.length > 0 && filteredSubmissions.every(s => selectedSubIds.includes(s.id));

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Khối:</span>
            <select
              value={gradeFilter}
              onChange={e => {
                setGradeFilter(parseInt(e.target.value, 10));
                setClassFilter('all');
              }}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold"
            >
              <option value={0}>Tất cả khối</option>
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
              value={classFilter}
              onChange={e => setClassFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold"
            >
              <option value="all">Tất cả lớp</option>
              {classes
                .filter(c => gradeFilter === 0 || c.grade === gradeFilter)
                .map(c => (
                  <option key={c.id} value={c.id}>
                    Lớp {c.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Tuần:</span>
            <select
              value={weekFilter}
              onChange={e => setWeekFilter(parseInt(e.target.value, 10))}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold"
            >
              <option value={0}>Tất cả 35 tuần</option>
              {Array.from({ length: 35 }, (_, i) => i + 1).map(w => (
                <option key={w} value={w}>
                  Tuần {w}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Môn:</span>
            <select
              value={subjectFilter}
              onChange={e => setSubjectFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold"
            >
              <option value="all">Tất cả môn</option>
              {subjects.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-600">
            <span className="font-semibold">Kết quả:</span>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="under5">Dưới 5đ (Bắt buộc làm lại)</option>
              <option value="passed">Đạt yêu cầu (≥ 7đ)</option>
              <option value="failed">Chưa đạt (&lt; 7đ)</option>
              <option value="excused">Miễn bài / Vắng có phép</option>
            </select>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Tìm tên học sinh..."
              className="pl-8 pr-3 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <button
          onClick={() => exportResultsCSV(filteredSubmissions)}
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Xuất kết quả CSV (Excel)
        </button>
      </div>

      {/* Batch Action Toolbar when items are selected */}
      {selectedSubIds.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm animate-in fade-in duration-150">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-amber-900 flex items-center gap-2">
                <span>
                  Đã chọn <strong className="font-mono text-sm text-amber-800 bg-white px-2 py-0.5 rounded-md border border-amber-200">{selectedSubIds.length}</strong> bài làm của học sinh
                </span>
              </div>
              <div className="text-[11px] text-amber-700">
                Xác nhận đồng ý cho các em làm lại bài trắc nghiệm để cải thiện kết quả
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setBatchReopenReason('Giáo viên đồng ý xác nhận cho học sinh làm lại bài để nâng cao kết quả học tập.');
                setShowBatchReopenModal(true);
              }}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              title="Xác nhận đồng ý cho học sinh làm bài lại"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đồng ý xác nhận làm bài lại ({selectedSubIds.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedSubIds([])}
              className="px-3 py-2 text-xs font-bold text-slate-600 hover:bg-amber-100/70 rounded-xl transition-all cursor-pointer"
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {/* Main Table: STT | Họ tên | Lớp | Tuần | Môn học | Tên bài | Điểm | Kết quả | Ngày nộp | Trạng thái hoa | Nhận xét */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">
              Bảng kết quả làm bài trắc nghiệm ({filteredSubmissions.length} lượt bài nộp)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick button to select all failed students */}
            {failedFilteredCount > 0 && (
              <button
                type="button"
                onClick={handleSelectAllFailed}
                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                title="Chọn nhanh tất cả học sinh chưa đạt để đồng ý cho làm lại"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>Chọn {failedFilteredCount} bài Chưa đạt</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSelectAllFiltered}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-all cursor-pointer"
            >
              {isAllFilteredSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả hiển thị'}
            </button>

            <span className="text-slate-300">|</span>

            <div className="text-slate-400">
              Đạt: <strong className="text-emerald-600 font-mono">{filteredSubmissions.filter(s => s.isPassed && !s.isExcused).length}</strong> | Chưa đạt: <strong className="text-amber-600 font-mono">{failedFilteredCount}</strong>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-3 text-center w-8">
                  <input
                    type="checkbox"
                    checked={isAllFilteredSelected}
                    onChange={handleSelectAllFiltered}
                    className="w-4 h-4 rounded text-amber-600 cursor-pointer"
                    title="Chọn tất cả hiển thị"
                  />
                </th>
                <th className="py-2.5 px-3 text-center w-10">STT</th>
                <th className="py-2.5 px-3">Họ và tên</th>
                <th className="py-2.5 px-3">Lớp</th>
                <th className="py-2.5 px-3 text-center">Tuần</th>
                <th className="py-2.5 px-3">Môn học</th>
                <th className="py-2.5 px-3">Tên bài học</th>
                <th className="py-2.5 px-3 text-center">Điểm</th>
                <th className="py-2.5 px-3 text-center">Kết quả</th>
                <th className="py-2.5 px-3 text-center">Ngày nộp</th>
                <th className="py-2.5 px-3 text-center">Trạng thái hoa</th>
                <th className="py-2.5 px-3">Nhận xét của giáo viên</th>
                <th className="py-2.5 px-3 text-right min-w-[140px]">Thao tác xác nhận</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-8 text-center text-slate-400">
                    Chưa có bài nộp nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub, index) => {
                  const st = students.find(s => s.id === sub.studentId);
                  const isSelected = selectedSubIds.includes(sub.id);

                  return (
                    <tr
                      key={sub.id}
                      className={`transition-colors ${
                        isSelected
                          ? 'bg-amber-50/60 hover:bg-amber-100/50'
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectSub(sub.id)}
                          className="w-4 h-4 rounded text-amber-600 cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono text-slate-400">{index + 1}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-800">
                        <button
                          onClick={() => st && setPortfolioStudent(st)}
                          className="hover:text-emerald-700 hover:underline text-left cursor-pointer"
                          title="Xem hồ sơ quá trình 35 tuần của học sinh này"
                        >
                          {sub.studentName}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-emerald-700">{sub.className}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold">Tuần {sub.week}</td>
                      <td className="py-2.5 px-3 text-slate-600">{sub.subject}</td>
                      <td className="py-2.5 px-3 text-slate-700 max-w-[180px] truncate" title={sub.lessonTitle}>
                        {sub.lessonTitle}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-sm">
                        <span className={
                          sub.score >= 7
                            ? 'text-emerald-600'
                            : sub.score >= 5
                            ? 'text-amber-600'
                            : 'text-rose-600 font-extrabold bg-rose-50 px-1.5 py-0.5 rounded'
                        }>
                          {sub.score.toFixed(1)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {sub.isExcused ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                            Miễn bài
                          </span>
                        ) : sub.score < 5 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
                            Cần làm lại (&lt;5đ)
                          </span>
                        ) : sub.isPassed ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Đạt
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            Chưa đạt (&lt;7đ)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        {sub.submittedAt.slice(0, 10)}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1 ${
                            sub.isWilted
                              ? 'text-amber-800 bg-amber-100 border border-amber-300'
                              : 'text-slate-700 bg-slate-100'
                          }`}
                        >
                          {stageLabels[sub.flowerStageResult] || `GĐ ${sub.flowerStageResult}/15`}
                          {sub.isWilted && <AlertCircle className="w-3 h-3 text-amber-600 inline" />}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 max-w-[200px]">
                        {sub.teacherEvaluationTag && (
                          <span className="font-semibold text-emerald-800 block text-[11px]">
                            [{sub.teacherEvaluationTag}]
                          </span>
                        )}
                        <span className="text-[11px] truncate block" title={sub.teacherNote}>
                          {sub.teacherNote || '—'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(sub)}
                          className="p-1.5 text-slate-400 hover:text-emerald-700 rounded-lg hover:bg-emerald-50 transition-colors inline-flex items-center gap-1 cursor-pointer"
                          title="Đánh giá & Ghi nhận xét"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setReopenSub(sub);
                            setReopenReason(
                              !sub.isPassed
                                ? 'Học sinh chưa đạt yêu cầu, cô đồng ý cho làm lại bài để cải thiện kết quả.'
                                : 'Giáo viên đồng ý xác nhận mở lại lượt làm bài cho học sinh.'
                            );
                          }}
                          className={`px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 transition-all cursor-pointer ${
                            !sub.isPassed && !sub.isExcused
                              ? 'bg-amber-500 hover:bg-amber-600 active:scale-95 text-white shadow-xs'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                          title="Xác nhận đồng ý cho học sinh làm bài lại"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Đồng ý làm lại</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Teacher Comment & Qualitative Feedback Modal */}
      {editingSub && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Nhận xét đánh giá: {editingSub.studentName}
                </h3>
                <p className="text-xs text-slate-500">
                  Tuần {editingSub.week}: {editingSub.lessonTitle} ({editingSub.score} điểm)
                </p>
              </div>
              <button onClick={() => setEditingSub(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Quick Qualitative Feedback Suggestions */}
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1.5">
                  Gợi ý mức độ đánh giá thường xuyên:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {evaluationTagOptions.map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag === selectedTag ? undefined : tag)}
                      className={`px-2.5 py-1 rounded-xl text-xs transition-all ${
                        selectedTag === tag
                          ? 'bg-emerald-600 text-white font-bold shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Free-form Teacher Remark */}
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-1">
                  Nhận xét cụ thể của giáo viên:
                </label>
                <textarea
                  rows={3}
                  value={teacherNoteInput}
                  onChange={e => setTeacherNoteInput(e.target.value)}
                  placeholder="Ghi nhận xét về sự tiến bộ, thái độ, hoặc kỹ năng thao tác của học sinh..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              {/* Excused toggle */}
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-2 border-t border-slate-100">
                <input
                  type="checkbox"
                  checked={isExcusedInput}
                  onChange={e => setIsExcusedInput(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600"
                />
                <span>Học sinh được miễn bài hoặc vắng có lý do (không tính vào điểm đánh giá)</span>
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingSub(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Lưu nhận xét
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reopen / Unlock Submission Modal (Single - with Audit logging) */}
      {reopenSub && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Xác nhận đồng ý cho học sinh làm bài lại
                </h3>
                <p className="text-xs text-slate-500">
                  Phần 4: Theo dõi kết quả và đánh giá
                </p>
              </div>
            </div>

            {/* Student Info Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 mb-4 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-sm">{reopenSub.studentName}</span>
                <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {reopenSub.className}
                </span>
              </div>
              <div className="text-slate-600">
                <strong>Tuần {reopenSub.week}:</strong> {reopenSub.lessonTitle} ({reopenSub.subject})
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Kết quả hiện tại:</span>
                <span className="flex items-center gap-2">
                  <strong className="font-mono text-sm">{reopenSub.score.toFixed(1)} điểm</strong>
                  {reopenSub.isPassed ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Đạt</span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">Chưa đạt</span>
                  )}
                </span>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3 mb-4 text-xs text-amber-900 leading-relaxed">
              <p>
                💡 <strong>Lưu ý:</strong> Khi giáo viên xác nhận đồng ý, kết quả cũ sẽ được làm mới trong hệ thống. Học sinh <strong>{reopenSub.studentName}</strong> có thể lập tức đăng nhập lại để làm lại bài trắc nghiệm này nhằm cải thiện kết quả học tập.
              </p>
            </div>

            {/* Reason presets */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Chọn nhanh lý do đồng ý cho làm lại:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {reopenReasonPresets.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReopenReason(preset)}
                      className={`text-[11px] px-2.5 py-1 rounded-xl transition-all text-left cursor-pointer ${
                        reopenReason === preset
                          ? 'bg-amber-600 text-white font-bold shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Nội dung lý do (ghi nhận vào nhật ký hệ thống):
                </label>
                <input
                  type="text"
                  value={reopenReason}
                  onChange={e => setReopenReason(e.target.value)}
                  placeholder="Ghi lý do cho học sinh làm lại..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReopenSub(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmReopen}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Xác nhận đồng ý làm lại</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BATCH REOPEN / RETAKE CONFIRMATION */}
      {showBatchReopenModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <RotateCcw className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  Xác nhận đồng ý cho {selectedSubIds.length} học sinh làm lại bài
                </h3>
                <p className="text-xs text-slate-500">
                  Thao tác xác nhận đồng loạt cho các học sinh đã chọn
                </p>
              </div>
            </div>

            {/* List of selected submissions */}
            <div className="mb-4">
              <div className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center justify-between">
                <span>Danh sách học sinh được chọn ({selectedSubIds.length}):</span>
                <span className="text-[11px] text-slate-400">
                  Chưa đạt: {submissions.filter(s => selectedSubIds.includes(s.id) && !s.isPassed && !s.isExcused).length} em
                </span>
              </div>
              <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 bg-slate-50 border border-slate-200 rounded-2xl">
                {submissions
                  .filter(s => selectedSubIds.includes(s.id))
                  .map(sub => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between p-2 bg-white rounded-xl border border-slate-100 text-xs"
                    >
                      <div>
                        <strong className="text-slate-800">{sub.studentName}</strong>
                        <span className="text-slate-500 ml-1.5">({sub.className} • Tuần {sub.week})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs">{sub.score.toFixed(1)}đ</span>
                        {sub.isPassed ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">Đạt</span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">Chưa đạt</span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-3 mb-4 text-xs text-amber-900 leading-relaxed">
              <p>
                💡 Sau khi xác nhận đồng ý, lượt làm bài của {selectedSubIds.length} học sinh trên sẽ được làm mới để các em có thể làm lại bài trắc nghiệm.
              </p>
            </div>

            {/* Reason presets */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Chọn nhanh lý do:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {reopenReasonPresets.map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBatchReopenReason(preset)}
                      className={`text-[11px] px-2.5 py-1 rounded-xl transition-all text-left cursor-pointer ${
                        batchReopenReason === preset
                          ? 'bg-amber-600 text-white font-bold shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Nội dung lý do xác nhận:
                </label>
                <input
                  type="text"
                  value={batchReopenReason}
                  onChange={e => setBatchReopenReason(e.target.value)}
                  placeholder="Ghi lý do cho phép làm lại đồng loạt..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowBatchReopenModal(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleConfirmBatchReopen}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Xác nhận đồng ý làm lại ({selectedSubIds.length})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Individual Student 35-Week Portfolio Modal */}
      {portfolioStudent && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-3xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  {portfolioStudent.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Hồ sơ học tập 35 tuần: {portfolioStudent.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Khối {portfolioStudent.grade} • {classes.find(c => c.id === portfolioStudent.classId)?.name}
                  </p>
                </div>
              </div>
              <button onClick={() => setPortfolioStudent(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Growth Overview banner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="md:col-span-1 bg-amber-50/40 p-3 rounded-2xl border border-amber-100 flex flex-col items-center">
                {(() => {
                  const stSubs = submissions.filter(s => s.studentId === portfolioStudent.id);
                  const latestSub = [...stSubs].sort((a, b) => b.week - a.week)[0];
                  const stage = latestSub?.flowerStageResult || 1;
                  return (
                    <FlowerPot
                      stage={stage}
                      studentName={portfolioStudent.name}
                      className={classes.find(c => c.id === portfolioStudent.classId)?.name || ''}
                      flowerColor={portfolioStudent.flowerColor}
                      completedWeeksCount={stSubs.length}
                      size="sm"
                      interactiveWatering={false}
                    />
                  );
                })()}
              </div>

              <div className="md:col-span-2 space-y-3 flex flex-col justify-center">
                {(() => {
                  const stSubs = submissions.filter(s => s.studentId === portfolioStudent.id);
                  const passedCount = stSubs.filter(s => s.isPassed && !s.isExcused).length;
                  const avgScore = stSubs.length > 0
                    ? (stSubs.reduce((acc, s) => acc + s.score, 0) / stSubs.length).toFixed(1)
                    : '0';

                  return (
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <div className="text-slate-400">Đã hoàn thành</div>
                        <div className="text-lg font-bold text-emerald-700 font-mono">{stSubs.length}/35</div>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <div className="text-slate-400">Số tuần Đạt</div>
                        <div className="text-lg font-bold text-emerald-600 font-mono">{passedCount}</div>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <div className="text-slate-400">Điểm trung bình</div>
                        <div className="text-lg font-bold text-slate-800 font-mono">{avgScore}</div>
                      </div>
                    </div>
                  );
                })()}
                <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  Dữ liệu được lưu trữ liên tục qua 35 tuần học. Giáo viên có thể theo dõi sự phát triển qua từng giai đoạn và hỗ trợ học sinh kịp thời.
                </p>
              </div>
            </div>

            {/* Weekly Timeline List */}
            <h4 className="text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
              Lịch sử các tuần đã làm bài:
            </h4>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {(() => {
                const stSubs = submissions
                  .filter(s => s.studentId === portfolioStudent.id)
                  .sort((a, b) => a.week - b.week);

                if (stSubs.length === 0) {
                  return (
                    <div className="text-center py-6 text-slate-400 text-xs">
                      Học sinh này chưa nộp bài tuần nào.
                    </div>
                  );
                }

                return stSubs.map(sub => (
                  <div
                    key={sub.id}
                    className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-emerald-800">Tuần {sub.week}</span>
                        <span className="text-slate-500">· {sub.subject}</span>
                        <span className="text-slate-700 font-medium">· {sub.lessonTitle}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Ngày nộp: {sub.submittedAt}
                        {sub.teacherNote && <span className="ml-2 italic text-emerald-700">"{sub.teacherNote}"</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-mono font-bold text-sm ${sub.isPassed ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {sub.score.toFixed(1)} đ
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {sub.isPassed ? 'Đạt' : 'Chưa đạt'}
                      </div>
                    </div>
                  </div>
                ));
              })()}
            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setPortfolioStudent(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                Đóng hồ sơ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
